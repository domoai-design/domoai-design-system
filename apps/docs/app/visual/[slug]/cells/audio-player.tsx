"use client";

import { AudioPlayer } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

interface Props {
  isPlaying?: boolean;
  isMuted?: boolean;
  showVolume?: boolean;
  isFullscreen?: boolean;
  hoverAt?: [number, number];
}

export function Render({ cell }: { cell: Cell }) {
  const { hoverAt, ...p } = cell.props as Props;
  return (
    <>
      {/* 与 Figma 示例一致：00:05 / 00:10，音量 50% */}
      <AudioPlayer
        duration={10}
        defaultCurrentTime={5}
        defaultVolume={0.5}
        onFullscreenChange={() => {}}
        {...p}
      />
      {hoverAt ? (
        // 悬停定位点：不拦截事件，测试脚本把鼠标移到它的位置，实际悬停的是下面的进度条 / 音量按钮
        <span
          data-visual-target=""
          className="pointer-events-none absolute size-px"
          style={{ left: hoverAt[0], top: hoverAt[1] }}
        />
      ) : null}
    </>
  );
}
