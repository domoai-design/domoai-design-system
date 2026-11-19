import type { Cell, Fixture } from "../types.ts";

// ── .SegmentedOption：4 状态 × 3 尺寸 = 12（Figma #683:1107；内容 LockFill 图标 + "Text"） ─────────────
const SEG_SIZE = { sm: { w: 67, h: 24 }, md: { w: 67, h: 28 }, lg: { w: 71, h: 32 } } as const;
const seg = (nodeId: string, state: "default" | "hover" | "selected" | "disabled", size: keyof typeof SEG_SIZE, x: number, y: number): Cell => ({
  nodeId,
  label: `${state} / ${size}`,
  x,
  y,
  ...SEG_SIZE[size],
  state: state === "hover" ? "hover" : "default",
  props: { size, isSelected: state === "selected", isDisabled: state === "disabled" },
});

const segmentedOptionCells: Cell[] = [
  seg("683:1130", "default", "sm", 20, 20),
  seg("683:1125", "default", "md", 20, 64),
  seg("683:1120", "default", "lg", 20, 112),
  seg("683:1112", "hover", "sm", 107, 20),
  seg("683:1110", "hover", "md", 107, 64),
  seg("683:1108", "hover", "lg", 107, 112),
  seg("683:1118", "selected", "sm", 194, 22),
  seg("683:1116", "selected", "md", 194, 66),
  seg("683:1114", "selected", "lg", 194, 114),
  seg("683:1132", "disabled", "sm", 272, 20),
  seg("683:1127", "disabled", "md", 272, 64),
  seg("683:1122", "disabled", "lg", 272, 112),
];

// ── .SelectableCard：4 状态（Figma #1202:4513；内容 CubeLine 图标 + LockFill 小图标 + "Text"） ─────────
const card = (nodeId: string, state: "default" | "hover" | "selected" | "disabled", x: number, y: number): Cell => ({
  nodeId,
  label: state,
  x,
  y,
  w: 95,
  h: 72,
  state: state === "hover" ? "hover" : "default",
  props: { isSelected: state === "selected", isDisabled: state === "disabled" },
});

const selectableCardCells: Cell[] = [
  card("683:1158", "default", 20, 21),
  card("683:1161", "hover", 135, 21),
  card("683:1164", "selected", 250, 20),
  card("1831:1833", "disabled", 365, 21),
];

// ── SelectionGroup：4 种 type（Figma #683:1175） ─────────────────────────────────────────────────────
const selectionGroupCells: Cell[] = [
  { nodeId: "6024:6900", label: "type=Radio", x: 20, y: 20, w: 144, h: 20, state: "default", props: { type: "radio" } },
  { nodeId: "6024:6904", label: "type=Checkbox", x: 20, y: 80, w: 144, h: 20, state: "default", props: { type: "checkbox" } },
  { nodeId: "683:1176", label: "type=SegmentedOption", x: 20, y: 140, w: 122, h: 40, state: "default", props: { type: "segmentedOption" } },
  { nodeId: "683:1179", label: "type=SelectableCard", x: 20, y: 220, w: 202, h: 80, state: "default", props: { type: "selectableCard" } },
];

export const fixtures: Fixture[] = [
  { slug: "segmented-option", title: ".SegmentedOption", figmaNode: "683:1107", baseline: "segmented-option.png", width: 363, height: 166, tolerance: { threshold: 0.04, reason: "lg（Body/16）文字基线亚像素偏移；位置与尺寸已逐项核对一致（文字 x=28、宽 30.7 vs 31）" }, background: "transparent", cells: segmentedOptionCells },
  { slug: "selectable-card", title: ".SelectableCard", figmaNode: "1202:4513", baseline: "selectable-card.png", width: 480, height: 113, background: "transparent", cells: selectableCardCells },
  { slug: "selection-group", title: "SelectionGroup", figmaNode: "683:1175", baseline: "selection-group.png", width: 242, height: 330, tolerance: { threshold: 0.04, reason: "同 segmented-option：16px 文字基线亚像素偏移" }, background: "transparent", cells: selectionGroupCells },
];
