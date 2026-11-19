import type { Cell, Fixture } from "../types.ts";

// .TabsElement：primary（sm / md）+ tertiary（sm）+ secondary（sm / md）× 4 状态 = 20（Figma #7444:115230）
type Row = { variant: string; size: string; y: number; w: number; h: number; x: Record<string, number>; ids: Record<string, string> };
const ROWS: Row[] = [
  { variant: "primary", size: "sm", y: 34, w: 102, h: 40, x: { default: 20, hover: 137, selected: 254, disabled: 371 }, ids: { default: "7444:115249", hover: "7444:115240", selected: "7444:115234", disabled: "7444:115252" } },
  { variant: "primary", size: "md", y: 104, w: 118, h: 40, x: { default: 20, hover: 160, selected: 300, disabled: 440 }, ids: { default: "7444:115255", hover: "7444:115243", selected: "7444:115231", disabled: "7444:115258" } },
  { variant: "tertiary", size: "sm", y: 187, w: 102, h: 38, x: { default: 20, hover: 137, selected: 254, disabled: 371 }, ids: { default: "7444:115261", hover: "7444:115246", selected: "7444:115237", disabled: "7444:115264" } },
  { variant: "secondary", size: "sm", y: 271, w: 44, h: 28, x: { default: 20, hover: 96, selected: 174, disabled: 259 }, ids: { default: "7444:115291", hover: "7444:115275", selected: "7444:115267", disabled: "7444:115279" } },
  { variant: "secondary", size: "md", y: 319, w: 47, h: 32, x: { default: 20, hover: 96, selected: 174, disabled: 259 }, ids: { default: "7444:115295", hover: "7444:115283", selected: "7444:115271", disabled: "7444:115287" } },
];

const cells: Cell[] = [];
for (const row of ROWS) {
  for (const [state, x] of Object.entries(row.x)) {
    cells.push({
      nodeId: row.ids[state]!,
      label: `${row.variant} / ${state} / ${row.size}`,
      x,
      y: row.y,
      w: row.w,
      h: row.h,
      state: state === "hover" ? "hover" : "default",
      props: { variant: row.variant, size: row.size, state },
    });
  }
}

export const fixture: Fixture = {
  slug: "tabs-element",
  title: ".TabsElement",
  figmaNode: "7444:115230",
  baseline: "tabs-element.png",
  width: 580,
  height: 371,
  background: "transparent",
  tolerance: {
    threshold: 0.05,
    reason:
      "primary / tertiary sm 的 Body/16（16/24）文字基线：Chromium 将基线取整，字形比 Figma 高 1px（tertiary，文字行 y=4）或 0.5px（primary sm，文字行 y=6.5）。徽标与下划线的位置、尺寸已逐格核对一致（徽标质心误差 <0.1px）；md（Heading/20）与 secondary 全部在 2% 内",
  },
  cells,
};
