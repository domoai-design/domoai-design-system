import type { Cell, Fixture } from "../types.ts";

// Toast：type success / failed / tips（credits 按决策 D4 不做），showClose / showDescription / showButton 全开（Figma #664:4866）
const cells: Cell[] = [
  { nodeId: "664:4867", label: "success", x: 44, y: 36, w: 281, h: 64, state: "default", props: { type: "success", title: "Action Succeed" } },
  { nodeId: "664:4876", label: "failed", x: 44, y: 120, w: 281, h: 64, state: "default", props: { type: "failed", title: "Action Failed" } },
  { nodeId: "664:4885", label: "tips", x: 44, y: 204, w: 314, h: 64, state: "default", props: { type: "tips", title: "This is an information" } },
];

export const fixture: Fixture = {
  slug: "toast",
  title: "Toast",
  figmaNode: "664:4866",
  baseline: "toast.png",
  width: 488,
  height: 388,
  background: "transparent",
  cells,
};
