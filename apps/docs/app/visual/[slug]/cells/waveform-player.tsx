"use client";

import { WaveformPlayer } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

// 与 Figma 示例一致：00:05 / 00:10、占位波形。没有音频文件，播放态只切换按钮图标。
export function Render({ cell }: { cell: Cell }) {
  const { isPlaying } = cell.props as { isPlaying: boolean };
  return <WaveformPlayer duration={10} defaultCurrentTime={5} isPlaying={isPlaying} onPlayingChange={() => {}} />;
}
