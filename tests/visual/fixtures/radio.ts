import type { Cell, Fixture } from "../types.ts";

type St = "default" | "hover" | "disabled";

// ── RadioItem（圆点本体）：2 尺寸 × 3 状态 × 是否选中 = 12（Figma #6023:128004） ─────────────────────
const item = (nodeId: string, size: "sm" | "md", state: St, isSelected: boolean, x: number, y: number): Cell => {
  const box = size === "sm" ? 16 : 20;
  return {
    nodeId,
    label: `${size} / ${state} / ${isSelected ? "selected" : "unselected"}`,
    x,
    y,
    w: box,
    h: box,
    state: state === "hover" ? "hover" : "default",
    props: { size, isSelected, isDisabled: state === "disabled" },
  };
};

const radioItemCells: Cell[] = [
  item("6023:128057", "sm", "default", false, 20, 20),
  item("6023:128060", "sm", "hover", false, 46, 20),
  item("6023:128065", "sm", "disabled", false, 72, 20),
  item("6023:128336", "sm", "default", true, 20, 45),
  item("6023:128061", "sm", "hover", true, 46, 45),
  item("6023:128067", "sm", "disabled", true, 72, 45),
  item("6023:128058", "md", "default", false, 20, 77),
  item("6023:128059", "md", "hover", false, 46, 77),
  item("6023:128066", "md", "disabled", false, 72, 77),
  item("6023:128340", "md", "default", true, 20, 106),
  item("6023:128063", "md", "hover", true, 46, 106),
  item("6023:128069", "md", "disabled", true, 72, 106),
];

// ── Radio（圆点 + 文字 "Radio"）：4 个变体（Figma #6024:372） ─────────────────────────────────────────
// 注意：Figma disabled 变体（6024:382）外层 50% × 内层 RadioItem 再 50%，实际 25%；代码按 50% 实现，该格预期有差异。
const label = (nodeId: string, x: number, state: St, isSelected: boolean): Cell => ({
  nodeId,
  label: `${state} / ${isSelected ? "selected" : "unselected"}`,
  x,
  y: 20,
  w: 60,
  h: 20,
  state: state === "hover" ? "hover" : "default",
  props: { isSelected, isDisabled: state === "disabled" },
});

const radioCells: Cell[] = [
  label("6024:373", 20, "default", false),
  label("6024:376", 96, "hover", false),
  label("6024:7392", 172, "hover", true),
  label("6024:382", 248, "disabled", false),
];

export const fixtures: Fixture[] = [
  { slug: "radio-item", title: "RadioItem", figmaNode: "6023:128004", baseline: "radio-item.png", width: 112, height: 146, tolerance: { threshold: 0.08, reason: "16–20px 圆形控件：1x 屏下 1.5px 圆环被取整、内圆抗锯齿与 Figma 不同；尺寸与颜色已核对一致" }, background: "transparent", cells: radioItemCells },
  { slug: "radio", title: "Radio", figmaNode: "6024:372", baseline: "radio.png", width: 328, height: 60, background: "transparent", cells: radioCells },
];
