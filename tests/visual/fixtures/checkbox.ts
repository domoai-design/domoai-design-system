import type { Cell, Fixture } from "../types.ts";

// ── CheckboxItem（方框本体）：2 外观 × 2 尺寸 × 6 状态组合 = 24（Figma #683:1046） ─────────────────
type Sel = "unchecked" | "checked" | "indeterminate";
type St = "default" | "hover" | "disabled";
const item = (nodeId: string, variant: "default" | "assets", size: "sm" | "md", state: St, selection: Sel, x: number, y: number, box: number): Cell => ({
  nodeId,
  label: `${variant} / ${size} / ${state} / ${selection}`,
  x,
  y,
  w: box,
  h: box,
  state: state === "hover" ? "hover" : "default",
  props: { variant, size, selection, isDisabled: state === "disabled" },
});

const checkboxItemCells: Cell[] = [
  item("2324:11374", "default", "sm", "default", "unchecked", 20, 20, 16),
  item("2324:11377", "default", "sm", "hover", "unchecked", 46, 20, 16),
  item("2324:11386", "default", "sm", "disabled", "unchecked", 72, 20, 16),
  item("6024:101", "default", "sm", "default", "checked", 20, 45, 16),
  item("2324:11378", "default", "sm", "hover", "checked", 46, 45, 16),
  item("2324:11380", "default", "sm", "default", "indeterminate", 72, 45, 16),
  item("2324:11375", "default", "md", "default", "unchecked", 20, 80, 20),
  item("2324:11376", "default", "md", "hover", "unchecked", 46, 80, 20),
  item("2324:11387", "default", "md", "disabled", "unchecked", 74, 80, 20),
  item("6024:103", "default", "md", "default", "checked", 20, 106, 20),
  item("2324:11384", "default", "md", "hover", "checked", 46, 106, 20),
  item("2324:11382", "default", "md", "default", "indeterminate", 72, 106, 20),
  item("6233:339171", "assets", "sm", "default", "unchecked", 156, 20, 18),
  item("6233:339174", "assets", "sm", "hover", "unchecked", 184, 20, 18),
  item("6233:339187", "assets", "sm", "disabled", "unchecked", 212, 20, 18),
  item("6233:339177", "assets", "sm", "default", "checked", 156, 48, 18),
  item("6233:339175", "assets", "sm", "hover", "checked", 184, 48, 18),
  item("6233:339179", "assets", "sm", "default", "indeterminate", 212, 48, 18),
  item("6233:339172", "assets", "md", "default", "unchecked", 156, 80, 26),
  item("6233:339173", "assets", "md", "hover", "unchecked", 194, 80, 26),
  item("6233:339188", "assets", "md", "disabled", "unchecked", 232, 80, 26),
  item("6233:339185", "assets", "md", "default", "checked", 156, 118, 26),
  item("6233:339183", "assets", "md", "hover", "checked", 194, 118, 26),
  item("6233:339181", "assets", "md", "default", "indeterminate", 232, 118, 26),
];

// ── Checkbox（方框 + 文字 "Radio"，Figma 原文）：5 个变体（Figma #683:1075） ─────────────────────────
// 注意：Figma 6024:7422（isIndeterminate=false）实际放的是半选图形、6093:13159（isIndeterminate=true）放的是勾选图形，
// 两者互换了；这里按变体属性渲染，这两格预期与基准图不一致（已在报告中列为 Figma 问题）。
const label = (nodeId: string, name: string, x: number, state: St, selection: Sel): Cell => ({
  nodeId,
  label: name,
  x,
  y: 20,
  w: 60,
  h: 20,
  state: state === "hover" ? "hover" : "default",
  props: { selection, isDisabled: state === "disabled" },
});

const checkboxCells: Cell[] = [
  label("683:1076", "default / unselected", 20, "default", "unchecked"),
  label("683:1079", "hover / unselected", 96, "hover", "unchecked"),
  { ...label("6024:7422", "hover / selected", 172, "hover", "checked"), knownDifference: "Figma 该变体（isIndeterminate=false）里放的是半选图形，与 6093:13159 放反了" },
  { ...label("6093:13159", "hover / indeterminate", 248, "hover", "indeterminate"), knownDifference: "Figma 该变体（isIndeterminate=true）里放的是勾选图形，与 6024:7422 放反了" },
  label("683:1085", "disabled / unselected", 324, "disabled", "unchecked"),
];

export const fixtures: Fixture[] = [
  { slug: "checkbox-item", title: "CheckboxItem", figmaNode: "683:1046", baseline: "checkbox-item.png", width: 280, height: 166, tolerance: { threshold: 0.08, reason: "16–26px 圆形控件：1x 屏下 Chromium 将 1.5px 描边取整为 1px、圆边抗锯齿与 Figma 不同；尺寸与颜色已核对一致" }, background: "transparent", cells: checkboxItemCells },
  { slug: "checkbox", title: "Checkbox", figmaNode: "683:1075", baseline: "checkbox.png", width: 419, height: 60, background: "transparent", cells: checkboxCells },
];
