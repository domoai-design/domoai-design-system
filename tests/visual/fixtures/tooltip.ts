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
  tolerance: { threshold: 0.04, reason: "格子只有 79×28，14px 文字的抗锯齿差异占比放大；文字与图标位置误差 <0.25px，面板尺寸一致" },
  cells: [{ nodeId: "744:4723", label: "Tooltip/primary / showIcon", x: 16, y: 14, w: 79, h: 28, state: "default", props: { showIcon: true }, selector: ".domo-tooltip" }],
};
