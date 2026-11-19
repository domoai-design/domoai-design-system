import type { Fixture } from "../types.ts";

// Tabs：5 个容器变体（Figma #1202:3129，每个变体 5 个标签 "Option"，第 1 个选中）
export const fixture: Fixture = {
  slug: "tabs",
  title: "Tabs",
  figmaNode: "1202:3129",
  baseline: "tabs.png",
  width: 1184,
  height: 370,
  background: "transparent",
  tolerance: {
    threshold: 0.04,
    reason:
      "primary/mobile、modal 的 Body/16（16/24）文字基线：Chromium 把 Host Grotesk 的基线取整到整像素，字形比 Figma 高 0.5–1px。已用 Playwright 核对：标签宽 118/102、文字框取整宽度、徽标 16/20px 位置、下划线 1.5/2px 位置与宽度、容器描边均与 Figma 一致",
  },
  cells: [
    { nodeId: "1215:922", label: "primary / web", x: 36, y: 34, w: 590, h: 40, state: "default", props: { variant: "primary", density: "web" } },
    { nodeId: "7444:110374", label: "primary / mobile", x: 659, y: 34, w: 510, h: 40, state: "default", props: { variant: "primary", density: "mobile" } },
    { nodeId: "7444:110740", label: "modal / web", x: 36, y: 109, w: 510, h: 38, state: "default", props: { variant: "modal", density: "web" } },
    { nodeId: "6020:120815", label: "secondary / web", x: 36, y: 204, w: 351, h: 40, state: "default", props: { variant: "secondary", density: "web" } },
    { nodeId: "7444:116220", label: "secondary / mobile", x: 659, y: 204, w: 321, h: 36, state: "default", props: { variant: "secondary", density: "mobile" } },
  ],
};
