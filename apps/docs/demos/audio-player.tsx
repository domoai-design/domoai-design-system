"use client";

import { AudioPlayer } from "@domoai/ui";
import { useState } from "react";
import type { ComponentDocs } from "./types";

function ControlledDemo() {
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  return (
    <div className="flex w-[380px] max-w-full flex-col gap-3">
      <AudioPlayer
        duration={10}
        defaultCurrentTime={5}
        isPlaying={playing}
        onPlayingChange={setPlaying}
        isMuted={muted}
        onMutedChange={setMuted}
        showVolume
        isFullscreen={fullscreen}
        onFullscreenChange={setFullscreen}
      />
      <span className="typo-body-12-400 text-foreground-tertiary">
        isPlaying={String(playing)} · isMuted={String(muted)} · isFullscreen={String(fullscreen)}
      </span>
    </div>
  );
}

export const audioPlayerDocs: ComponentDocs = {
  compare: ["audio-player"],
  preview: () => (
    <div className="w-72">
      <AudioPlayer duration={10} defaultCurrentTime={5} />
    </div>
  ),
  examples: [
    {
      id: "basic",
      title: "基础",
      description:
        "传 src 即可播放，时长读取音频元数据。悬停进度条显示手柄与悬停预览，拖动或点击定位。这里没有音频文件，用 duration / defaultCurrentTime 做展示。",
      code: `<AudioPlayer src="/voice.mp3" />\n<AudioPlayer duration={10} defaultCurrentTime={5} />`,
      render: () => (
        <div className="w-[380px] max-w-full">
          <AudioPlayer duration={10} defaultCurrentTime={5} />
        </div>
      ),
    },
    {
      id: "states",
      title: "状态",
      description:
        "Figma 的中文变体对应：播放中 → isPlaying，带音频 → showVolume，静音 → isMuted。进度条悬停 / 点击、音量调节由组件内部处理（悬停音量按钮展开音量条）。",
      code: `<AudioPlayer duration={10} defaultCurrentTime={5} defaultPlaying />\n<AudioPlayer duration={10} defaultCurrentTime={5} showVolume />\n<AudioPlayer duration={10} defaultCurrentTime={5} showVolume defaultMuted />`,
      render: () => (
        <div className="flex w-[380px] max-w-full flex-col gap-4">
          <AudioPlayer duration={10} defaultCurrentTime={5} defaultPlaying />
          <AudioPlayer duration={10} defaultCurrentTime={5} showVolume />
          <AudioPlayer duration={10} defaultCurrentTime={5} showVolume defaultMuted />
        </div>
      ),
    },
    {
      id: "controlled",
      title: "受控 + 全屏按钮",
      description:
        "isPlaying / isMuted 受控；传 onFullscreenChange 后显示右侧全屏按钮，isFullscreen 时显示退出全屏图标。",
      code: `<AudioPlayer src={url} isPlaying={playing} onPlayingChange={setPlaying}\n  isMuted={muted} onMutedChange={setMuted} showVolume\n  isFullscreen={fullscreen} onFullscreenChange={setFullscreen} />`,
      render: () => <ControlledDemo />,
    },
  ],
};
