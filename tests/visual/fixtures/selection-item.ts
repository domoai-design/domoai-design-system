import type { Fixture } from "../types.ts";

// .SelectionItem：3 状态（Figma #1508:2140，每格 78×28）
export const fixture: Fixture = {
  slug: "selection-item",
  title: "SelectionItem",
  figmaNode: "1508:2140",
  baseline: "selection-item.png",
  width: 118,
  height: 156,
  background: "transparent",
  cells: [
    { nodeId: "1508:2141", label: "default", x: 20, y: 20, w: 78, h: 28, state: "default", props: {} },
    { nodeId: "1508:2144", label: "hover", x: 20, y: 64, w: 78, h: 28, state: "hover", props: {} },
    { nodeId: "1508:2156", label: "disabled", x: 20, y: 108, w: 78, h: 28, state: "default", props: { isDisabled: true } },
  ],
};
