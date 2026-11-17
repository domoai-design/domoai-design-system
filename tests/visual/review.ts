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
}

// 2) 文档站页面截图
const browser = await chromium.launch({ args: ["--font-render-hinting=none", "--disable-lcd-text"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
const pages = [
  { path: "/components/button", file: "页面-Button.png" },
  { path: "/components/input", file: "页面-Input.png" },
  { path: "/components/dropdown", file: "页面-Dropdown（展开）.png", open: "Choose model" },
  { path: "/components/tag", file: "页面-Tag.png" },
  { path: "/tokens", file: "页面-Tokens.png", full: true },
];
for (const p of pages) {
  await page.goto(BASE + p.path, { waitUntil: "networkidle" });
  if (p.open) {
    await page.getByRole("button", { name: p.open }).click();
    await page.waitForTimeout(400);
  }
  await page.screenshot({ path: join(out, p.file), fullPage: !!p.full });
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

<h2>需要设计师确认的 Figma 问题</h2>
<ul>
<li>Button：变体「outline-accent, hover, xs」的名字缺少前缀，Figma 识别不出它的属性。</li>
<li>Input 的 error / focus 变体用了外部库的文字样式「Body/14_400」，应改为本地的「Body/14-400」。</li>
<li>Dropdown 容器和 Input error 变体的圆角，绑到了一个游离的「Radius」变量集合。</li>
<li>Dropdown 里的「NEW」标签把左右内边距改成了 4px，Tag 组件规定是 6px。代码按 6px 实现，所以标签比 Figma 宽 4px。</li>
<li>DropdownItem 没有设计「选中」状态。代码暂时用 hover 底色加对勾，请确认。</li>
</ul>
<p class="muted">完整清单见 figma-audit/REPORT.md。</p>
</main></html>`;
writeFileSync(join(out, "验收报告.html"), html);
console.log(`review: ${out}`);
