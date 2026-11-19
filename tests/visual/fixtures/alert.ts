import type { Cell, Fixture } from "../types.ts";

// Alert：type warning / tip（Figma #1954:8179）
const cells: Cell[] = [
  { nodeId: "1954:5187", label: "warning", x: 20, y: 20, w: 352, h: 52, state: "default", props: { type: "warning" } },
  { nodeId: "1954:8178", label: "tip", x: 20, y: 92, w: 352, h: 52, state: "default", props: { type: "tip" } },
];

export const fixture: Fixture = {
  slug: "alert",
  title: "Alert",
  figmaNode: "1954:8179",
  baseline: "alert.png",
  width: 392,
  height: 164,
  background: "transparent",
  cells,
};
