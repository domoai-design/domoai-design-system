import type { Fixture } from "../types.ts";

// Separator：primary / secondary / tertiary × horizontal / vertical，均带文字 "OR"（Figma #9608:136704）。
// Figma 横向变体高 12px、文字（行高 16）上下溢出；代码按文字行高 18px 撑开，所以横向格子上下各外扩 3px（线条位置不变）。
export const fixture: Fixture = {
  slug: "separator",
  title: "Separator",
  figmaNode: "9608:136704",
  baseline: "separator.png",
  width: 1471,
  height: 338,
  background: "transparent",
  knownDifference:
    "Figma Separator 绑定的是 HeroUI 套件的远程变量（浅色模式）：线条 separator/separator* = #e4e4e7 / #d7d7d7 / #cdcdce 不透明灰，文字 foreground/muted → zinc-500、Inter 12/16；代码按 DomoAI Token 实现（border / border-secondary / border-tertiary、foreground-muted、Body/12-500）。几何已核对一致：线 1px、文字区左右 12 / 上下 8 左右 4、文字与线条位置",
  cells: [
    { nodeId: "9608:136705", label: "primary / horizontal", x: 79, y: 137, w: 333, h: 18, state: "default", props: { variant: "primary", orientation: "horizontal" } },
    { nodeId: "9608:136710", label: "secondary / horizontal", x: 556, y: 137, w: 333, h: 18, state: "default", props: { variant: "secondary", orientation: "horizontal" } },
    { nodeId: "9608:136715", label: "tertiary / horizontal", x: 1105, y: 137, w: 333, h: 18, state: "default", props: { variant: "tertiary", orientation: "horizontal" } },
    { nodeId: "9608:136720", label: "primary / vertical", x: 33, y: 24, w: 25, h: 231, state: "default", props: { variant: "primary", orientation: "vertical" } },
    { nodeId: "9608:136725", label: "secondary / vertical", x: 510, y: 24, w: 25, h: 231, state: "default", props: { variant: "secondary", orientation: "vertical" } },
    { nodeId: "9608:136730", label: "tertiary / vertical", x: 1059, y: 24, w: 25, h: 231, state: "default", props: { variant: "tertiary", orientation: "vertical" } },
  ],
};
