import type { Cell, Fixture } from "../types.ts";

// ── Switch：2 状态 × 3 尺寸 × 是否打开 = 12（Figma #1347:6258） ───────────────────────────────────────
const SIZE = { sm: { w: 40, h: 24 }, md: { w: 48, h: 28 }, lg: { w: 56, h: 32 } } as const;
const cell = (nodeId: string, size: keyof typeof SIZE, isDisabled: boolean, isSelected: boolean, x: number, y: number): Cell => ({
  nodeId,
  label: `${isDisabled ? "disabled" : "default"} / ${size} / ${isSelected ? "on" : "off"}`,
  x,
  y,
  ...SIZE[size],
  state: "default",
  props: { size, isDisabled, isSelected },
});

export const fixture: Fixture = {
  slug: "switch",
  title: "Switch",
  figmaNode: "1347:6258",
  baseline: "switch.png",
  width: 224,
  height: 204,
  background: "transparent",
  cells: [
    cell("1347:6259", "sm", false, true, 20, 24),
    cell("1347:6261", "md", false, true, 80, 22),
    cell("1347:6263", "lg", false, true, 148, 20),
    cell("1347:6265", "sm", true, true, 20, 66),
    cell("1347:6267", "md", true, true, 80, 64),
    cell("1347:6269", "lg", true, true, 148, 62),
    cell("1347:6271", "sm", false, false, 20, 118),
    cell("1347:6273", "md", false, false, 80, 116),
    cell("1347:6275", "lg", false, false, 148, 114),
    cell("1347:6277", "sm", true, false, 20, 156),
    cell("1347:6279", "md", true, false, 80, 154),
    cell("1347:6281", "lg", true, false, 148, 152),
  ],
};
