import type { Cell, Fixture } from "../types.ts";

/**
 * Popover 组件集 #745:9897（1289×1653，透明底，12 个 placement，每个 360×348）。
 * 气泡是浮层：每个 placement 由「header」格子渲染一次，锚点放在变体旁边，让气泡落在 Figma 变体的位置；
 * 用 selector 截取气泡里的头部、底部和箭头。配图（328×184 占位图）不比对。
 *
 * props.frame：变体在组件集里的位置；props.placement：代码写法；props.id：data-visual-popover 的值。
 */
type Rect = [number, number, number, number];

/** [Figma 变体名, 节点, 代码 placement, 变体位置 x, y] */
const VARIANTS: [string, string, string, number, number][] = [
  ["right-start", "745:9898", "right top", 57, 36],
  ["right", "947:1154", "right", 467, 36],
  ["right-end", "947:1179", "right bottom", 877, 36],
  ["left start", "947:1803", "left top", 57, 433],
  ["left", "948:1094", "left", 462, 433],
  ["left end", "948:1152", "left bottom", 872, 433],
  ["bottom -start", "948:1304", "bottom start", 57, 830],
  ["buttom", "948:1412", "bottom", 462, 830],
  ["buttom-end", "948:1437", "bottom end", 872, 825],
  ["top-start", "948:1593", "top start", 57, 1232],
  ["top", "948:1610", "top", 462, 1232],
  ["top-end", "948:1627", "top end", 872, 1227],
];

const W = 360;
const H = 348;

/** 箭头 14×14 盒子相对变体的位置（Figma 箭头 6×14，压住面板 1px；距起止端 16px 或居中） */
function arrowRect(placement: string): Rect {
  const [side, align] = placement.split(" ");
  const along = (len: number) => (align === "top" || align === "start" ? 16 : align === "bottom" || align === "end" ? len - 16 - 14 : Math.round((len - 14) / 2));
  switch (side) {
    case "right":
      return [-13, along(H), 14, 14];
    case "left":
      return [W - 1, along(H), 14, 14];
    case "bottom":
      return [along(W), -13, 14, 14];
    default:
      return [along(W), H - 1, 14, 14];
  }
}

/** Figma 把底部 Prev / Next 按钮实例的左右内边距从 sm 标准的 12 改成了 16（宽 60 / 62）；代码沿用 Button sm 标准 */
const POPOVER_FOOTER_KNOWN = "Figma 按钮实例覆盖了内边距（16，标准 sm 为 12），代码用标准 Button sm";

const cells: Cell[] = [];
for (const [figma, nodeId, placement, fx, fy] of VARIANTS) {
  const id = placement.replace(" ", "-");
  const frame: Rect = [fx, fy, W, H];
  const parts: [string, string, Rect][] = [
    ["header", ".domo-popover__header", [16, 16, 328, 68]],
    ["footer", ".domo-popover__footer", [16, 300, 328, 32]],
    ["arrow", ".domo-popover__arrow", arrowRect(placement)],
  ];
  parts.forEach(([part, selector, [dx, dy, w, h]], i) => {
    cells.push({
      nodeId,
      label: `placement=${figma} / ${part}`,
      x: fx + dx,
      y: fy + dy,
      w,
      h,
      state: "default",
      props: { placement, frame, id, render: i === 0 },
      selector: `[data-visual-popover="${id}"] ${selector}`,
      ...(part === "footer" ? { knownDifference: POPOVER_FOOTER_KNOWN } : {}),
    });
  });
}

export const fixture: Fixture = {
  slug: "popover",
  title: "Popover",
  figmaNode: "745:9897",
  baseline: "popover.png",
  width: 1289,
  height: 1653,
  background: "transparent",
  cells,
};
