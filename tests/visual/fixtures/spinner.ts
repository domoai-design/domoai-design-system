import type { Fixture } from "../types.ts";

// Spinner（Figma #15871:68）：size=sm 16 / md 24 / lg 32。
// 截图时 animations: "disabled" 把无限旋转复位到初始角度，弧线在 12 点 → 3 点，与 Figma frame=1 一致。
export const fixture: Fixture = {
  slug: "spinner",
  title: "Spinner",
  figmaNode: "15871:68",
  baseline: "spinner.png",
  width: 352,
  height: 112,
  background: "transparent",
  cells: [
    { nodeId: "15871:53", label: "sm", x: 48, y: 48, w: 16, h: 16, state: "default", props: { size: "sm" } },
    { nodeId: "15871:58", label: "md", x: 164, y: 44, w: 24, h: 24, state: "default", props: { size: "md" } },
    { nodeId: "15871:63", label: "lg", x: 280, y: 40, w: 32, h: 32, state: "default", props: { size: "lg" } },
  ],
};
