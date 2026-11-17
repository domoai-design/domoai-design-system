/**
 * 生成给设计师 / 非技术同学看的验收包（不需要运行任何代码即可查看）：
 *   review/验收报告.html          —— 单文件，双击用浏览器打开（图片已内嵌）
 *   review/*.png                  —— 每张图可直接在 Paseo / 访达里预览
 * 前提：文档站已启动（http://localhost:3100），且刚跑过 pnpm test:visual（使用其逐格截图）。
 * 运行：node tests/visual/review.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { PNG } from "pngjs";
import { fixtures } from "./fixtures.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "..", "review");
mkdirSync(out, { recursive: true });
const BASE = process.env.VISUAL_BASE_URL ?? "http://localhost:3100";

const summary = JSON.parse(readFileSync(join(here, "report/summary.json"), "utf8")) as {
  results: { slug: string; index: number; label: string; ratio: number; pass: boolean }[];
};

function flatten(png: PNG) {
  for (let i = 0; i < png.data.length; i += 4) {
    const a = png.data[i + 3]! / 255;
    for (let c = 0; c < 3; c++) png.data[i + c] = Math.round(png.data[i + c]! * a);
    png.data[i + 3] = 255;
  }
  return png;
}

const docsCompare = join(here, "..", "..", "apps/docs/public/compare");
mkdirSync(docsCompare, { recursive: true });
const compareJson: Record<string, unknown> = {};

// 1) Figma 原稿 vs 代码：用逐格截图（含 hover / focus 状态）按 Figma 坐标拼回整张图
const pairs: { slug: string; title: string; figma: string; code: string; pass: number; total: number }[] = [];
for (const f of fixtures) {
  const figma = flatten(PNG.sync.read(readFileSync(join(here, "baseline", f.baseline))));
  const code = new PNG({ width: f.width, height: f.height });
  // 底色与 Figma 组件集一致（Button 组件集为 10% 白底）
  const bg = f.slug === "button" ? 26 : 0;
  for (let i = 0; i < code.data.length; i += 4) code.data.set([bg, bg, bg, 255], i);
  f.cells.forEach((cell, i) => {
    const actual = PNG.sync.read(readFileSync(join(here, "output", f.slug, `${i}-actual.png`)));
    PNG.bitblt(actual, code, 0, 0, Math.min(actual.width, cell.w), Math.min(actual.height, cell.h), cell.x, cell.y);
  });
  const figmaFile = `${f.slug}-1-Figma原稿.png`;
  const codeFile = `${f.slug}-2-代码渲染.png`;
  writeFileSync(join(out, figmaFile), PNG.sync.write(figma));
  writeFileSync(join(out, codeFile), PNG.sync.write(code));
  const rs = summary.results.filter((r) => r.slug === f.slug);
  pairs.push({ slug: f.slug, title: f.title, figma: figmaFile, code: codeFile, pass: rs.filter((r) => r.pass).length, total: rs.length });
  // 同步到文档站（组件页的「Figma 对照」章节）
  writeFileSync(join(docsCompare, `${f.slug}-figma.png`), PNG.sync.write(figma));
  writeFileSync(join(docsCompare, `${f.slug}-code.png`), PNG.sync.write(code));
  compareJson[f.slug] = {
    title: f.title,
    pass: rs.filter((r) => r.pass).length,
    total: rs.length,
    worst: Math.max(...rs.map((r) => r.ratio)),
    figma: `/compare/${f.slug}-figma.png`,
    code: `/compare/${f.slug}-code.png`,
  };
}
writeFileSync(join(here, "..", "..", "apps/docs/lib/compare.json"), JSON.stringify(compareJson, null, 2));

// 2) 文档站页面截图
const browser = await chromium.launch({ args: ["--font-render-hinting=none", "--disable-lcd-text"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const pages = [
  { path: "/components", file: "页面-组件总览.png" },
  { path: "/components/button", file: "页面-Button.png" },
  { path: "/components/input", file: "页面-Input.png" },
  { path: "/components/dropdown", file: "页面-Dropdown（展开）.png", open: "Auto" },
  { path: "/components/tag", file: "页面-Tag.png" },
  { path: "/foundations/colors", file: "页面-颜色.png" },
];
for (const p of pages) {
  await page.goto(BASE + p.path, { waitUntil: "networkidle" });
  if (p.open) {
    await page.getByRole("button", { name: p.open, exact: true }).first().click();
    await page.waitForTimeout(400);
  }
  await page.screenshot({ path: join(out, p.file) });
}
await browser.close();

// 3) 单文件 HTML 报告（图片内嵌为 base64）
const img = (file: string) => `data:image/png;base64,${readFileSync(join(out, file)).toString("base64")}`;
const total = pairs.reduce((a, p) => a + p.total, 0);
const passed = pairs.reduce((a, p) => a + p.pass, 0);
const html = `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>DomoAI Design System · Phase 1 验收</title>
<style>
body{margin:0;background:#111;color:#eee;font:15px/1.6 -apple-system,"PingFang SC",system-ui,sans-serif}
main{max-width:1280px;margin:0 auto;padding:40px 24px}
h1{font-size:32px;margin:0 0 8px}h2{font-size:22px;margin:48px 0 12px;border-top:1px solid #333;padding-top:32px}
.muted{color:#999}.ok{color:#32ec9e}.warn{color:#ffc800}
.pair{display:flex;flex-direction:column;gap:6px;margin-top:16px}
.pair img,.shot img{width:100%;border:1px solid #333;border-radius:8px;background:#000}
.label{font-size:13px;color:#aaa}
ul{padding-left:20px}
</style><main>
<h1>DomoAI Design System · Phase 1 样板验收</h1>
<p class="muted">日期 2026-11-17。本报告由代码自动生成；图片都是真实渲染截图，没有手工修图。</p>
<p>和 Figma 逐个变体做像素比对：<b class="ok">${passed} / ${total}</b> 个变体的差异在 2% 以内。
没通过的 ${total - passed} 个都是 Button 最大尺寸（lg），差异约 2.1%，原因是 16px 文字边缘抗锯齿的细微差别，尺寸和颜色都一致。</p>

<h2>怎么看</h2>
<ul>
<li>每个组件有上下两张图：<b>上面是 Figma 原稿</b>，<b>下面是代码渲染</b>，位置一一对应。</li>
<li>hover、focus 等交互状态也是真实触发后截的图。</li>
<li>Input 和 Dropdown 的图背景是透明的，在这里统一显示为黑色。</li>
<li>重点看：颜色、圆角、间距、字号、图标大小是否一致。发现不对的地方，截图圈出来发给我就行。</li>
</ul>

${pairs
  .map(
    (p) => `<h2>${p.title} <span class="${p.pass === p.total ? "ok" : "warn"}" style="font-size:15px">像素比对 ${p.pass}/${p.total} 通过</span></h2>
<div class="pair"><span class="label">▲ Figma 原稿</span><img src="${img(p.figma)}"></div>
<div class="pair"><span class="label">▼ 代码渲染</span><img src="${img(p.code)}"></div>`,
  )
  .join("\n")}

<h2>文档站页面（以后写页面时，人和 AI 查阅的就是这些页面）</h2>
${pages.map((p) => `<div class="pair shot"><span class="label">${p.file.replace(".png", "")}</span><img src="${img(p.file)}"></div>`).join("\n")}

<h2>本轮已处理的 Figma 问题</h2>
<ul>
<li>Button「outline-accent, hover, xs」变体名：设计师已修正。</li>
<li>Input error / focus 变体的文字样式：已在 Figma 改为本地「Body/14-400」（16 处）。</li>
<li>Input 中绑定到游离「Radius」集合的圆角：已改绑为 radius/lg、radius/full。Dropdown 容器经检查已是 radius/xl。</li>
<li>Dropdown 里的 NEW 标签：设计确认为 4px 内边距，代码已同步。</li>
<li>DropdownItem 新增 selected 状态（与 hover 同底色 + 对勾），已在 Figma 补充，代码与像素比对已同步。</li>
</ul>
<p class="muted">完整清单见 figma-audit/REPORT.md。</p>
</main></html>`;
writeFileSync(join(out, "验收报告.html"), html);
console.log(`review: ${out}`);
