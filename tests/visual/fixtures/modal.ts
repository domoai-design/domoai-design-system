import type { Cell, Fixture } from "../types.ts";

/**
 * Modal 组件集 #692:2182（2294×656，透明底）。弹窗是浮层：每个 type 渲染一次（渲染到格子内的容器），
 * 用 selector 截取弹窗里的元素。含插画 / 图片 / 其他业务组件（BuyCreditCard 等）的区域不比对，只比对头部、文字和底部。
 *
 * props.frame：该变体在组件集里的位置 [x, y, w, h]；props.render：由这个格子负责渲染整个弹窗。
 */
type Frame = [number, number, number, number];
const FRAMES: Record<string, { nodeId: string; frame: Frame }> = {
  default: { nodeId: "666:1459", frame: [52, 36, 480, 230] },
  secondary: { nodeId: "666:1468", frame: [590, 36, 480, 352] },
  tertiary: { nodeId: "685:1720", frame: [1128, 36, 620, 472] },
  tutorial: { nodeId: "666:1407", frame: [1822, 36, 420, 406] },
};

/** [type, 区域名, 选择器（相对该弹窗）, 区域在弹窗内的位置 [dx, dy, w, h]] */
const PARTS: [string, string, string, Frame][] = [
  ["default", "whole", ".domo-modal__dialog", [0, 0, 480, 230]],
  ["secondary", "text", '[data-visual-part="text"]', [24, 156, 432, 88]],
  ["secondary", "close", ".domo-modal__close", [436, 8, 36, 36]],
  ["secondary", "footer", '[data-slot="footer"]', [0, 268, 480, 84]],
  ["tertiary", "header", '[data-slot="header"]', [0, 0, 620, 72]],
  ["tertiary", "footer", '[data-slot="footer"]', [0, 388, 620, 84]],
  ["tutorial", "header", '[data-slot="header"]', [0, 0, 420, 56]],
  ["tutorial", "textArea", '[data-slot="textArea"]', [16, 306, 388, 76]],
];

/** 每个 type 第一次出现的格子负责渲染弹窗，其余格子的 selector 指向它 */
const owner: Record<string, number> = {};
const cells: Cell[] = PARTS.map(([type, part, selector, [dx, dy, w, h]], i) => {
  const { nodeId, frame } = FRAMES[type]!;
  const render = owner[type] === undefined;
  if (render) owner[type] = i;
  return {
    nodeId,
    label: `type=${type} / ${part}`,
    x: frame[0] + dx,
    y: frame[1] + dy,
    w,
    h,
    state: "default",
    props: { type, frame, render },
    selector: `[data-cell="${owner[type]}"] ${selector}`,
  };
});

export const fixture: Fixture = {
  slug: "modal",
  title: "Modal",
  figmaNode: "692:2182",
  baseline: "modal.png",
  width: 2294,
  height: 656,
  background: "transparent",
  tolerance: { threshold: 0.05, reason: "Body/16 多行正文基线取整，比 Figma 高 0.3–0.9px；面板尺寸、内边距、按钮位置已核对一致" },
  cells,
};
