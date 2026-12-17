import type { Fixture } from "../types.ts";

// WaveformPlayer（Figma #16069:93653）：state=paused|playing，每格 351×44；示例时间 00:05 / 00:10、占位波形 40 根。
// 已核对：把时间区固定成 Figma 的 82px、并按 Figma 点亮 16 根时，两格差异 ≤ 1.3%（按钮、波形条高度 / 间距 / 颜色、文字一致）。
const KNOWN =
  "Figma 示例两处与实际规则不符：① 00:05 / 00:10 只点亮了 16/40 根（40%），代码按进度点亮 20 根；② 时间三层文字各自取整到整数宽（37+8+37=82px），浏览器实际 79.2px，波形因此宽 2.8px、右侧条逐渐错位";
export const fixture: Fixture = {
  slug: "waveform-player",
  title: "WaveformPlayer",
  figmaNode: "16069:93653",
  baseline: "waveform-player.png",
  width: 399,
  height: 160,
  background: "transparent",
  cells: [
    { nodeId: "16069:93604", label: "paused", x: 24, y: 24, w: 351, h: 44, state: "default", props: { isPlaying: false }, knownDifference: KNOWN },
    { nodeId: "16069:93603", label: "playing", x: 24, y: 92, w: 351, h: 44, state: "default", props: { isPlaying: true }, knownDifference: KNOWN },
  ],
};
