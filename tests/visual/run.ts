/**
 * 视觉比对：Figma 组件集截图（baseline/*.png） vs 文档站 /visual/[slug] 渲染结果。
 *
 * 用法：先启动文档站（pnpm --filter @domoai/docs build && pnpm --filter @domoai/docs start），然后
 *   pnpm test:visual                 # 全部组件
 *   pnpm test:visual -- button       # 指定组件
 * 环境变量：VISUAL_BASE_URL（默认 http://localhost:3100）、VISUAL_THRESHOLD（单格允许的差异像素比例，默认 0.02）、
 *   VISUAL_REPORT_DIR（报告目录，默认 tests/visual/report；同时跑多组时各用各的，避免互相覆盖）
 * 输出：tests/visual/output/<slug>/*.png、tests/visual/report/index.html、tests/visual/report/summary.json
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import pixelmatch from "pixelmatch";
import { chromium, type Page } from "playwright";
import { PNG } from "pngjs";
import { fixtures, type Fixture } from "./fixtures.ts";

const here = dirname(fileURLToPath(import.meta.url));
const BASE = process.env.VISUAL_BASE_URL ?? "http://localhost:3100";
const THRESHOLD = Number(process.env.VISUAL_THRESHOLD ?? 0.02);
const only = process.argv.slice(2).filter((a) => !a.startsWith("-"));
const FIGMA = "https://www.figma.com/design/72yiL7SnlbcIzmFnkSQw2v/DomoAI-Design-System-V3.0?node-id=";

interface Result {
  slug: string;
  index: number;
  label: string;
  nodeId: string;
  ratio: number;
  pass: boolean;
  /** 已知差异的原因（不计入失败） */
  known?: string;
  /** 放宽阈值后通过的原因 */
  tolerated?: string;
  files: { expected: string; actual: string; diff: string };
}

/** 把带透明度的 PNG 合成到黑色背景上（文档站背景为黑色 #000） */
function flattenOnBlack(png: PNG) {
  const { data } = png;
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3]! / 255;
    data[i] = Math.round(data[i]! * a);
    data[i + 1] = Math.round(data[i + 1]! * a);
    data[i + 2] = Math.round(data[i + 2]! * a);
    data[i + 3] = 255;
  }
  return png;
}

function crop(src: PNG, x: number, y: number, w: number, h: number) {
  const out = new PNG({ width: w, height: h });
  PNG.bitblt(src, out, x, y, w, h, 0, 0);
  return out;
}

async function applyState(page: Page, cellIndex: number, state: string) {
  const cell = page.locator(`[data-cell="${cellIndex}"]`);
  if (state === "hover") {
    const explicit = cell.locator("[data-visual-target]");
    const target = (await explicit.count())
      ? explicit.first()
      : cell.locator("button, a, input, label, [role='menuitem'], [role='menuitemradio'], [role='menuitemcheckbox'], [role='radio'], [role='checkbox'], [role='switch'], [role='tab'], [role='slider']").first();
    await target.hover({ force: true });
  } else if (state === "focus") {
    const explicit = cell.locator("[data-visual-target]");
    if (await explicit.count()) await explicit.first().focus();
    else await cell.locator("input, textarea, button, [tabindex]").first().focus();
  }
  await page.waitForTimeout(200); // 等待 transition 结束
}

async function runFixture(page: Page, fixture: Fixture): Promise<Result[]> {
  const outDir = join(here, "output", fixture.slug);
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });

  const baseline = flattenOnBlack(PNG.sync.read(readFileSync(join(here, "baseline", fixture.baseline))));
  await page.setViewportSize({ width: Math.max(fixture.width + 40, 800), height: Math.max(fixture.height + 40, 600) });
  await page.goto(`${BASE}/visual/${fixture.slug}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: "*{caret-color:transparent!important;transition:none!important;animation:none!important}" });

  const root = await page.locator("[data-visual-root]").boundingBox();
  if (!root) throw new Error(`visual root not found for ${fixture.slug}`);

  const results: Result[] = [];
  for (const [i, cell] of fixture.cells.entries()) {
    await page.mouse.move(0, 0);
    await page.locator("body").focus().catch(() => {});
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await applyState(page, i, cell.state);

    let shot: Buffer;
    if (cell.selector) {
      shot = await page.locator(cell.selector).first().screenshot({ animations: "disabled", caret: "hide" });
    } else {
      shot = await page.screenshot({ clip: { x: root.x + cell.x, y: root.y + cell.y, width: cell.w, height: cell.h }, animations: "disabled", caret: "hide" });
    }
    let actual: PNG = PNG.sync.read(shot);
    const expected = crop(baseline, cell.x, cell.y, cell.w, cell.h);
    if (actual.width !== cell.w || actual.height !== cell.h) {
      // 尺寸不一致：放到与期望同尺寸的画布上（左上对齐），差异会如实反映在结果里
      const canvas = new PNG({ width: cell.w, height: cell.h, fill: true });
      PNG.bitblt(actual, canvas, 0, 0, Math.min(actual.width, cell.w), Math.min(actual.height, cell.h), 0, 0);
      actual = flattenOnBlack(canvas);
    }
    const diff = new PNG({ width: cell.w, height: cell.h });
    const mismatched = pixelmatch(expected.data, actual.data, diff.data, cell.w, cell.h, { threshold: 0.1, includeAA: false });
    const ratio = mismatched / (cell.w * cell.h);
    const files = { expected: `${i}-expected.png`, actual: `${i}-actual.png`, diff: `${i}-diff.png` };
    writeFileSync(join(outDir, files.expected), PNG.sync.write(expected));
    writeFileSync(join(outDir, files.actual), PNG.sync.write(actual));
    writeFileSync(join(outDir, files.diff), PNG.sync.write(diff));
    const tolerated = ratio > THRESHOLD && fixture.tolerance && ratio <= fixture.tolerance.threshold ? `≤${(fixture.tolerance.threshold * 100).toFixed(0)}%：${fixture.tolerance.reason}` : undefined;
    results.push({ slug: fixture.slug, index: i, label: cell.label, nodeId: cell.nodeId, ratio, pass: ratio <= THRESHOLD || !!(cell.knownDifference ?? fixture.knownDifference) || !!tolerated, known: ratio > THRESHOLD ? (cell.knownDifference ?? fixture.knownDifference) : undefined, tolerated: cell.knownDifference ? undefined : tolerated, files });
  }
  return results;
}

// Linux 无头 Chromium 默认对字形宽度做整数 hinting（Figma / macOS 为小数宽度），关闭以对齐 Figma 排版
const browser = await chromium.launch({ args: ["--font-render-hinting=none", "--disable-lcd-text"] });
// reducedMotion：Motion（JS 动画）直接跳到终态，与关闭 CSS transition 的效果一致
const page = await browser.newPage({ deviceScaleFactor: 1, colorScheme: "dark", reducedMotion: "reduce" });
const all: Result[] = [];
for (const fixture of fixtures.filter((f) => only.length === 0 || only.includes(f.slug))) {
  const r = await runFixture(page, fixture);
  const failed = r.filter((x) => !x.pass).length;
  const worst = Math.max(...r.map((x) => x.ratio));
  const known = r.filter((x) => x.known).length;
  const tol = r.filter((x) => x.tolerated).length;
  console.log(`${fixture.slug.padEnd(14)} ${r.length - failed}/${r.length} passed  (worst ${(worst * 100).toFixed(2)}%)${tol ? `  [放宽通过 ${tol}：${fixture.tolerance?.reason}]` : ""}${known ? `  [已知差异 ${known}：${[...new Set(r.filter((x) => x.known).map((x) => x.known))].join("；")}]` : ""}`);
  all.push(...r);
}
await browser.close();

// ── report ───────────────────────────────────────────────────────────────────
const reportDir = process.env.VISUAL_REPORT_DIR ?? join(here, "report");
mkdirSync(reportDir, { recursive: true });
const outRel = relative(reportDir, join(here, "output"));
writeFileSync(join(reportDir, "summary.json"), JSON.stringify({ threshold: THRESHOLD, total: all.length, failed: all.filter((r) => !r.pass).length, results: all }, null, 2));
const rows = [...all]
  .sort((a, b) => b.ratio - a.ratio)
  .map(
    (r) => `<tr class="${r.known || r.tolerated ? "known" : r.pass ? "pass" : "fail"}"><td>${r.slug}</td><td>${r.label}${r.known ? `<br><small>已知差异：${r.known}</small>` : ""}${r.tolerated ? `<br><small>放宽通过（${r.tolerated}）</small>` : ""}<br><a href="${FIGMA}${r.nodeId.replace(":", "-")}">Figma ${r.nodeId}</a></td><td>${(r.ratio * 100).toFixed(2)}%</td>
<td><img src="${outRel}/${r.slug}/${r.files.expected}"></td><td><img src="${outRel}/${r.slug}/${r.files.actual}"></td><td><img src="${outRel}/${r.slug}/${r.files.diff}"></td></tr>`,
  )
  .join("\n");
writeFileSync(
  join(reportDir, "index.html"),
  `<!doctype html><meta charset="utf-8"><title>Visual diff</title>
<style>body{font:13px system-ui;background:#111;color:#eee;padding:16px}table{border-collapse:collapse}td{border:1px solid #333;padding:6px;vertical-align:top}tr.fail td:nth-child(3){color:#fc5659;font-weight:700}tr.pass td:nth-child(3){color:#32ec9e}tr.known td:nth-child(3){color:#ffc800}img{image-rendering:pixelated;max-width:380px}a{color:#6ea4f6}</style>
<h1>Figma vs Code — ${all.length - all.filter((r) => !r.pass).length}/${all.length} passed (threshold ${(THRESHOLD * 100).toFixed(1)}%)</h1>
<table><tr><th>component</th><th>variant</th><th>diff</th><th>Figma</th><th>Code</th><th>Diff</th></tr>${rows}</table>`,
);
const failed = all.filter((r) => !r.pass).length;
console.log(`\n${all.length - failed}/${all.length} passed. Report: ${join(reportDir, "index.html")}`);
process.exitCode = failed ? 1 : 0;
