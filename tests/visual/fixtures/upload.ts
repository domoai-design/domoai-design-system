import type { Cell, Fixture } from "../types.ts";

/**
 * Upload（Figma #1545:2447）：16 个变体。坐标为子组件相对组件集的位置。
 * hover 用 props.hoverAt（相对格子的坐标）放一个不拦截事件的定位点，测试脚本悬停到该点上。
 */
type P = Record<string, unknown>;
const c = (
  nodeId: string,
  label: string,
  x: number,
  y: number,
  w: number,
  h: number,
  props: P,
  hoverAt?: [number, number],
): Cell => ({
  nodeId,
  label,
  x,
  y,
  w,
  h,
  state: hoverAt ? "hover" : "default",
  props: hoverAt ? { ...props, hoverAt } : props,
});

const D = { size: "desktop" };
const M = { size: "mobile" };

const cells: Cell[] = [
  c("1545:2448", "image / default / desktop", 20, 20, 420, 212, {
    ...D,
    media: "image",
    state: "default",
  }),
  c(
    "9777:46420",
    "image / hover / desktop",
    20,
    260,
    420,
    212,
    { ...D, media: "image", state: "default" },
    [210, 80],
  ),
  c("1784:2103", "image / default / mobile", 460, 20, 136, 136, {
    ...M,
    media: "image",
    state: "default",
  }),
  c(
    "9777:46452",
    "image / hover / mobile",
    460,
    260,
    136,
    136,
    { ...M, media: "image", state: "default" },
    [68, 40],
  ),
  c("1545:2455", "image / uploading / desktop", 20, 547, 420, 212, {
    ...D,
    media: "image",
    state: "uploading",
  }),
  c("1784:2113", "image / uploading / mobile", 460, 547, 136, 136, {
    ...M,
    media: "image",
    state: "uploading",
  }),
  // Figma 的 desktop 已上传图片常显删除 / 编辑按钮；代码中 web 端悬停才显示，所以按 hover 比对
  c(
    "1545:2464",
    "image / filled / desktop",
    20,
    787,
    420,
    212,
    { ...D, media: "image", state: "filled" },
    [210, 106],
  ),
  c("2658:6707", "image / filled / mobile", 474, 797, 136, 136, {
    ...M,
    media: "image",
    state: "filled",
    showIndex: false,
  }),
  c("2658:6696", "audio / filled / desktop", 20, 1019, 420, 212, {
    ...D,
    media: "audio",
    state: "filled",
  }),
  c("1784:2122", "audio / filled / mobile", 478, 1034, 136, 136, {
    ...M,
    media: "audio",
    state: "filled",
  }),
  c("12906:88439", "Video / filled / mobile", 474, 1241, 136, 136, {
    ...M,
    media: "video",
    state: "filled",
    showIndex: false,
  }),
  c("9777:44725", "r2v / default / desktop", 1015, 20, 444, 220, {
    ...D,
    media: "r2v",
    state: "default",
  }),
  c(
    "9777:44750",
    "r2v / hover / desktop",
    1015,
    260,
    444,
    220,
    { ...D, media: "r2v", state: "default" },
    [222, 150],
  ),
  // 第二行第一格的视频是 hover 态（显示按钮）
  c(
    "9777:47291",
    "r2v / filled / desktop",
    1015,
    547,
    444,
    294,
    { ...D, media: "r2v", state: "filled" },
    [72, 222],
  ),
  // Figma 的 Video default / hover 实际都是「已上传」：default 不显示按钮，hover 显示
  c(
    "12446:80077",
    "Video / hover / desktop",
    17,
    1241,
    444,
    272,
    { ...D, media: "video", state: "filled", label: "Video1" },
    [222, 136],
  ),
  c("12459:80094", "Video / default / desktop", 16, 1533, 444, 272, {
    ...D,
    media: "video",
    state: "filled",
    showIndex: false,
  }),
];

/** 已知差异（Figma 自身问题，代码不跟随） */
const KNOWN: Record<string, string> = {
  "2658:6707": "Figma 移动端已上传的按钮右侧贴边（右 padding 0），代码保留 4px 内边距",
  "12906:88439": "Figma 移动端已上传的按钮右侧贴边（右 padding 0），代码保留 4px 内边距",
  "1784:2122": "Figma 背景模糊元素在透明画布上被渲染成不透明深灰（角标、按钮），页面上不可见；播放进度 00:01 与播放线位置（约 14%）自相矛盾",
};
for (const cell of cells) if (KNOWN[cell.nodeId]) cell.knownDifference = KNOWN[cell.nodeId];

export const fixture: Fixture = {
  slug: "upload",
  title: "Upload",
  figmaNode: "1545:2447",
  baseline: "upload.png",
  width: 1526,
  height: 1979,
  background: "transparent",
  cells,
};
