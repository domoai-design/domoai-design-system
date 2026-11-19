import type { Cell, Fixture } from "../types.ts";

/**
 * AudioPlayer（Figma #726:8112）：8 个中文 off/on 变体，每格 380×34，纵向间隔 54。
 * 悬停类变体用 props.hoverAt（相对格子的坐标）指定鼠标位置：进度条中点（已播放末端）、未播放区域、音量按钮。
 */
const ROWS: {
  nodeId: string;
  label: string;
  props: Record<string, unknown>;
  hoverAt?: [number, number];
}[] = [
  { nodeId: "726:8113", label: "默认", props: {} },
  // Figma「播放中」同时把右侧图标换成了 SmallScreenLine（退出全屏）
  { nodeId: "726:8120", label: "播放中", props: { isPlaying: true, isFullscreen: true } },
  { nodeId: "726:8127", label: "进度条悬停", props: { isPlaying: true }, hoverAt: [190, 17] },
  { nodeId: "726:8135", label: "进度条点击", props: { isPlaying: true }, hoverAt: [190, 17] },
  {
    nodeId: "726:8143",
    label: "进度条未播放区域悬停",
    props: { isPlaying: true },
    hoverAt: [245, 17],
  },
  // Figma 在「带音频」「静音」里也显示了进度条手柄，按悬停比对
  {
    nodeId: "726:8152",
    label: "带音频",
    props: { isPlaying: true, showVolume: true },
    hoverAt: [204, 17],
  },
  {
    nodeId: "726:8162",
    label: "静音",
    props: { isPlaying: true, showVolume: true, isMuted: true },
    hoverAt: [204, 17],
  },
  {
    nodeId: "726:8172",
    label: "音量调节",
    props: { isPlaying: true, showVolume: true },
    hoverAt: [50, 17],
  },
];

const cells: Cell[] = ROWS.map((r, i) => ({
  nodeId: r.nodeId,
  label: r.label,
  x: 20,
  y: 20 + i * 54,
  w: 380,
  h: 34,
  state: r.hoverAt ? "hover" : "default",
  props: r.hoverAt ? { ...r.props, hoverAt: r.hoverAt } : r.props,
}));

export const fixture: Fixture = {
  slug: "audio-player",
  title: "AudioPlayer",
  figmaNode: "726:8112",
  baseline: "audio-player.png",
  width: 420,
  height: 466,
  background: "transparent",
  cells,
};
