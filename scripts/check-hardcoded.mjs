#!/usr/bin/env node
/**
 * 设计规范守卫：扫描业务代码（apps/**），禁止绕过设计系统的写法。
 * 运行：pnpm lint（或 node scripts/check-hardcoded.mjs [目录...]）
 * 规则说明见 AGENTS.md「硬性规则」。
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const targets = process.argv.slice(2).length ? process.argv.slice(2) : ["apps"];
const IGNORE_DIRS = new Set(["node_modules", ".next", ".next-visual", ".next-export", ".next-snapshot", "dist", ".turbo", "public"]);
const EXT = /\.(tsx?|jsx?|css|mdx)$/;
// 视觉比对用的测试页面需要还原 Figma 示例，允许例外
const IGNORE_FILES = [/apps\/docs\/app\/visual\//, /apps\/docs\/lib\/releases\.ts$/ /* 更新日志正文 */];

const PALETTE = "red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone";
const rules = [
  { id: "hex-color", re: /(?<![\w&-])#[0-9a-fA-F]{3,8}\b(?![\w-])/g, msg: "写死的颜色值，请用语义颜色类（bg-surface、text-foreground-secondary…）" },
  { id: "rgb-hsl", re: /\b(?:rgba?|hsla?|oklch)\(/g, msg: "写死的颜色函数，请用语义颜色" },
  { id: "tw-palette", re: new RegExp(`\\b(?:bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|divide|placeholder|caret|accent|shadow)-(?:${PALETTE})-\\d{2,3}\\b`, "g"), msg: "Tailwind 默认色板已移除，请用语义颜色" },
  { id: "arbitrary-color", re: /-\[(?:#|rgb|hsl|oklch)/g, msg: "任意值颜色，请用语义颜色" },
  { id: "primitive-token", re: /--primitive-/g, msg: "原子 Token 只供语义层使用，页面请用语义 Token" },
  { id: "breakpoint", re: /(?<![\w-])(?:sm|lg|2xl):(?=[a-z[!-])/g, msg: "只允许 md:（≥768）与 xl:（≥1280）两个断点" },
  { id: "heroui-import", re: /from\s+["']@heroui\/react["']/g, msg: "页面不要直接引用 HeroUI，请从 @domoai/ui 引用" },
  { id: "motion-class", re: /(?<![\w-])(?:duration-(?:\d+|\[)|ease-(?:\[|(?:in|out|in-out)(?![\w-])))/g, msg: "动效只用预设：duration-instant/fast/normal/slow、ease-standard/enter/exit、ease-spring-* + duration-spring-*" },
  { id: "motion-curve", re: /\b(?:cubic-bezier|steps)\(/g, msg: "曲线只用预设：var(--ease-standard / enter / exit / spring-*)" },
  { id: "raw-duration", ext: /\.css$/, re: /(?<![\w.-])(?!0s\b)\d*\.?\d+m?s\b/g, msg: "时长只用预设：var(--duration-instant / fast / normal / slow)；循环动画行尾加 design-lint-ignore" },
  { id: "raw-typography", re: /(?<![\w-])(?:text-(?:2xs|xs|sm|base|lg|xl|[2-9]xl)|font-(?:thin|light|normal|medium|semibold|bold|black))(?![\w-])/g, msg: "文字样式请用 typo-* 组合类" },
];

const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    if (IGNORE_DIRS.has(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p);
    else if (EXT.test(name) && !IGNORE_FILES.some((r) => r.test(p))) files.push(p);
  }
};
for (const t of targets) walk(join(root, t));

let count = 0;
for (const file of files) {
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    if (/design-lint-ignore/.test(line) || /design-lint-ignore-next-line/.test(lines[i - 1] ?? "")) return;
    for (const rule of rules) {
      if (rule.ext && !rule.ext.test(file)) continue;
      for (const m of line.matchAll(rule.re)) {
        count++;
        console.log(`${relative(root, file)}:${i + 1}:${(m.index ?? 0) + 1}  [${rule.id}] ${m[0]} — ${rule.msg}`);
      }
    }
  });
}
if (count) {
  console.log(`\n✖ ${count} 处违反设计规范（单行豁免：行尾加 // design-lint-ignore 并写明原因）`);
  process.exit(1);
}
console.log(`✓ design lint: ${files.length} files clean`);
