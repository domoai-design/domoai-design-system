import type { Fixture } from "../types.ts";

// Breadcrumbs：Home > Item > Item > Item（最后一项为当前页，Figma #9721:142865）
export const fixture: Fixture = {
  slug: "breadcrumbs",
  title: "Breadcrumbs",
  figmaNode: "9721:142865",
  baseline: "breadcrumbs.png",
  width: 223,
  height: 52,
  background: "transparent",
  cells: [{ nodeId: "9721:142866", label: "4 items", x: 16, y: 16, w: 191, h: 20, state: "default", props: {} }],
};
