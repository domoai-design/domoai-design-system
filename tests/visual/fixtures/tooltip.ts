import type { Fixture } from "../types.ts";

/**
 * Tooltip/primary #744:4723（79×28，showIcon=true）。截图含 shadow/100 外扩：左右 16、上 14、下 18，共 111×60。
 * Tooltip 是浮层：用 selector 截取 `.domo-tooltip`。
 */
export const fixture: Fixture = {
  slug: "tooltip",
  title: "Tooltip",
  figmaNode: "744:4723",
  baseline: "tooltip.png",
  width: 111,
  height: 60,
  background: "transparent",
  cells: [{ nodeId: "744:4723", label: "Tooltip/primary / showIcon", x: 16, y: 14, w: 79, h: 28, state: "default", props: { showIcon: true }, selector: ".domo-tooltip" }],
};
