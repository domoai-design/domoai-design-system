import type { Cell, Fixture } from "../types.ts";

// Form：type（Input / Textarea / Radio）× orientation（vertical / horizontal）= 6（Figma #7663:49934）。
// 布尔属性 showRequired / showTip / showColon 在组件集里都是关闭的；各变体底部「This is extra text」透明度为 0（不可见），代码不渲染。
// Textarea 两格：Figma 实例为 default/default 底色、80px 高、底栏只有缩放手柄 → 代码 <TextArea isFilled height={80} isResizable />

const cell = (nodeId: string, type: string, orientation: string, x: number, y: number, w: number, h: number, knownDifference?: string): Cell => ({
  nodeId,
  label: `${type} / ${orientation}`,
  x,
  y,
  w,
  h,
  state: "default",
  props: { type, orientation },
  ...(knownDifference ? { knownDifference } : {}),
});

export const fixture: Fixture = {
  slug: "form",
  title: "Form",
  figmaNode: "7663:49934",
  baseline: "form.png",
  width: 1089,
  height: 428,
  background: "transparent",
  cells: [
    cell("7663:49935", "input", "vertical", 20, 20, 320, 94),
    cell("7663:49983", "input", "horizontal", 622, 34, 371, 66),
    cell("7663:49942", "textarea", "vertical", 20, 162, 320, 130),
    cell("7663:49952", "textarea", "horizontal", 622, 162, 371, 102),
    cell("7663:49963", "radio", "vertical", 20, 340, 396, 70),
    cell("7663:49973", "radio", "horizontal", 622, 358, 447, 42),
  ],
};
