"use client";

import { AudioPlayer } from "@domoai/ui";
import { useState } from "react";
import { Playground } from "../site/playground";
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

/** 调参面板的播放条：面板里的值作为初始状态，点播放 / 静音 / 全屏按钮仍可切换。 */
function PlaygroundAudioPlayer({ isPlaying, isMuted, showVolume, showFullscreen }: { isPlaying: boolean; isMuted: boolean; showVolume: boolean; showFullscreen: boolean }) {
  const [playing, setPlaying] = useState(isPlaying);
  const [muted, setMuted] = useState(isMuted);
  const [fullscreen, setFullscreen] = useState(false);
  return (
    <div className="w-[380px] max-w-full">
      <AudioPlayer
        duration={10}
        defaultCurrentTime={5}
        isPlaying={playing}
        onPlayingChange={setPlaying}
        isMuted={muted}
        onMutedChange={setMuted}
        showVolume={showVolume}
        showFullscreen={showFullscreen}
        isFullscreen={showFullscreen ? fullscreen : undefined}
        onFullscreenChange={showFullscreen ? setFullscreen : undefined}
      />
    </div>
  );
}

/**
 * 调参面板：开关对应 Figma 中文变体——播放中 → isPlaying、带音频 → showVolume、静音 → isMuted（静音图标在音量按钮上，只在打开 showVolume 时可调）；
 * showFullscreen 显示右侧全屏按钮（Figma 无此变体）。没有音频文件，用 duration / defaultCurrentTime 展示。
 */
function AudioPlayerPlayground() {
  return (
    <Playground
      defaults={{ isPlaying: false, showVolume: false, isMuted: false, showFullscreen: false }}
      controls={[
        { prop: "isPlaying", type: "switch" },
        { prop: "showVolume", type: "switch" },
        { prop: "isMuted", type: "switch", hidden: (v) => !v.showVolume },
        { prop: "showFullscreen", type: "switch" },
      ]}
      code={(v) => {
        const states = [
          v.isPlaying ? "  const [isPlaying, setIsPlaying] = useState(true);" : "",
          v.showVolume && v.isMuted ? "  const [isMuted, setIsMuted] = useState(true);" : "",
          v.showFullscreen ? "  const [isFullscreen, setIsFullscreen] = useState(false);" : "",
        ].filter(Boolean);
        const attrs = [
          "duration={10}",
          "defaultCurrentTime={5}",
          v.isPlaying ? "isPlaying={isPlaying}" : "",
          v.isPlaying ? "onPlayingChange={setIsPlaying}" : "",
          v.showVolume && v.isMuted ? "isMuted={isMuted}" : "",
          v.showVolume && v.isMuted ? "onMutedChange={setIsMuted}" : "",
          v.showVolume ? "showVolume" : "",
          v.showFullscreen ? "showFullscreen" : "",
          v.showFullscreen ? "isFullscreen={isFullscreen}" : "",
          v.showFullscreen ? "onFullscreenChange={setIsFullscreen}" : "",
        ].filter(Boolean);
        if (!states.length) return `import { AudioPlayer } from "@domoai/ui";\n\n<AudioPlayer ${attrs.join(" ")} />`;
        return `import { AudioPlayer } from "@domoai/ui";\nimport { useState } from "react";\n\nexport function VoicePreview() {\n${states.join("\n")}\n  return (\n    <AudioPlayer\n${attrs.map((a) => `      ${a}`).join("\n")}\n    />\n  );\n}`;
      }}
    >
      {(v) => <PlaygroundAudioPlayer key={`${v.isPlaying}-${v.isMuted}-${v.showVolume}`} isPlaying={v.isPlaying} isMuted={v.showVolume && v.isMuted} showVolume={v.showVolume} showFullscreen={v.showFullscreen} />}
    </Playground>
  );
}

export const audioPlayerDocs: ComponentDocs = {
  compare: ["audio-player"],
  preview: () => (
    <div className="w-72">
      <AudioPlayer duration={10} defaultCurrentTime={5} />
    </div>
  ),
  playground: AudioPlayerPlayground,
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
