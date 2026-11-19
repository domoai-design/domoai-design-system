import type { Cell, Fixture } from "../types.ts";

/**
 * Slider 页的两个比对：
 * - slider：带刻度的速度滑块 TickSlider（Figma #7489:120032，单个组件 444×48）
 * - slider-thumb：拖拽手柄 SliderHandle（Figma Slider 组件集 #7464:116703，arrow × state = 4）
 * 两个 slug 共用 cells/slider.tsx 的 Render（按 props.kind 区分）。
 */
const tick: Fixture = {
  slug: "slider",
  title: "Slider（TickSlider · Speed）",
  figmaNode: "7489:120032",
  baseline: "slider.png",
  width: 444,
  height: 48,
  background: "transparent",
  cells: [
    {
      nodeId: "7489:120032",
      label: "Speed 1.0x",
      x: 0,
      y: 0,
      w: 444,
      h: 48,
      state: "default",
      props: { kind: "tick" },
    },
  ],
};

const handleCells: Cell[] = [
  {
    nodeId: "7464:116701",
    label: "vertical / default",
    x: 20,
    y: 20,
    w: 4,
    h: 200,
    state: "default",
    props: { kind: "handle", arrow: "vertical" },
  },
  {
    nodeId: "11881:179695",
    label: "vertical / hover",
    x: 57,
    y: 20,
    w: 4,
    h: 200,
    state: "hover",
    props: { kind: "handle", arrow: "vertical" },
  },
  {
    nodeId: "7464:116702",
    label: "horizontal / default",
    x: 94,
    y: 20,
    w: 288,
    h: 4,
    state: "default",
    props: { kind: "handle", arrow: "horizontal" },
  },
  {
    nodeId: "11881:179697",
    label: "horizontal / hover",
    x: 94,
    y: 40,
    w: 288,
    h: 4,
    state: "hover",
    props: { kind: "handle", arrow: "horizontal" },
  },
];

const handle: Fixture = {
  slug: "slider-thumb",
  title: "Slider（SliderHandle）",
  figmaNode: "7464:116703",
  baseline: "slider-thumb.png",
  width: 402,
  height: 240,
  background: "transparent",
  cells: handleCells,
};

export const fixtures: Fixture[] = [tick, handle];
