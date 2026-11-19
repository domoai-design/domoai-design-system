import type { Cell, Fixture } from "../types.ts";

/**
 * Drawer #1782:3130（375×700 移动端画板，含 surface/backdrop 遮罩，底部抽屉 y=311、高 389）。
 * 抽屉是浮层：由第一个格子渲染到 375×700 的容器里，用 selector 截取抽屉的各个区域。
 * Content 里的配图（351×197 图片）不比对。
 */
const FRAME: [number, number, number, number] = [0, 0, 375, 700];
const PARTS: [string, string, [number, number, number, number]][] = [
  ["indicator", ".domo-drawer__handle", [0, 311, 375, 20]],
  ["header", '[data-slot="drawer-header"]', [0, 331, 375, 28]],
  ["content text", '[data-visual-part="text"]', [12, 363, 351, 40]],
  ["footer", '[data-slot="drawer-footer"]', [0, 624, 375, 76]],
];

const cells: Cell[] = PARTS.map(([part, selector, [x, y, w, h]], i) => ({
  nodeId: "1782:3130",
  label: `Drawer / ${part}`,
  x,
  y,
  w,
  h,
  state: "default",
  props: { frame: FRAME, render: i === 0 },
  selector: `[data-cell="0"] ${selector}`,
  // Figma 底部按钮是 Button md（36）实例，但高度被改成了 40；代码用标准 36，footer 因此矮 4px
  ...(part === "footer" ? { knownDifference: "Figma 底部按钮实例高度被改成 40（Button md 标准 36）" } : {}),
}));

export const fixture: Fixture = {
  slug: "drawer",
  title: "Drawer",
  figmaNode: "1782:3130",
  baseline: "drawer.png",
  width: 375,
  height: 700,
  background: "transparent",
  tolerance: { threshold: 0.03, reason: "Body/16-700 标题基线取整，比 Figma 高约 1px（Figma 标题框高 28、行高 24）；位置与尺寸已核对一致" },
  cells,
};
