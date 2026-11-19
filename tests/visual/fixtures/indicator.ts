import type { Fixture } from "../types.ts";

// IndicatorBottom：primary / secondary × hover on / off（Figma #949:6458）。4 个点，第 1 个为当前项；
// secondary 当前项进度 18 / 32。
export const fixture: Fixture = {
  slug: "indicator",
  title: "IndicatorBottom",
  figmaNode: "949:6458",
  baseline: "indicator.png",
  width: 191,
  height: 86,
  background: "transparent",
  cells: [
    { nodeId: "949:6464", label: "primary / hover off", x: 20, y: 20, w: 44, h: 14, state: "default", props: { variant: "primary" } },
    { nodeId: "949:6459", label: "primary / hover on", x: 20, y: 44, w: 52, h: 22, state: "hover", props: { variant: "primary" } },
    { nodeId: "949:6469", label: "secondary / hover off", x: 89, y: 20, w: 70, h: 14, state: "default", props: { variant: "secondary" } },
    { nodeId: "949:6475", label: "secondary / hover on", x: 93, y: 44, w: 78, h: 22, state: "hover", props: { variant: "secondary" } },
  ],
};
