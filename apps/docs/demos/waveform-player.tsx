"use client";

import { WaveformPlayer } from "@domoai/ui";
import { useState } from "react";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

/** 演示用的「真实」波形：确定性的振幅数组（实际项目里由音频解码或后端提供）。 */
const DEMO_PEAKS = Array.from({ length: 200 }, (_, i) => {
  const envelope = Math.sin((i / 199) * Math.PI);
  const beat = Math.abs(Math.sin(i * 0.9)) * 0.6 + Math.abs(Math.sin(i * 0.23)) * 0.4;
  return envelope * beat;
});

function ControlledDemo() {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(3);
  return (
    <div className="flex w-[351px] max-w-full flex-col gap-3">
      <WaveformPlayer duration={10} isPlaying={playing} onPlayingChange={setPlaying} currentTime={time} onTimeChange={setTime} />
      <span className="typo-body-12-400 text-foreground-tertiary">
        isPlaying={String(playing)} · currentTime={time.toFixed(1)}
      </span>
    </div>
  );
}

/** 调参面板：isPlaying 对应 Figma state=playing；peaks 切换占位波形 / 真实波形。没有音频文件，用 duration / defaultCurrentTime 展示。 */
function WaveformPlayerPlayground() {
  return (
    <Playground
      defaults={{ isPlaying: false, peaks: false }}
      controls={[
        { prop: "isPlaying", type: "switch" },
        { prop: "peaks", type: "switch" },
      ]}
      code={(v) => {
        const attrs = ["duration={10}", "defaultCurrentTime={5}", v.isPlaying ? "defaultPlaying" : "", v.peaks ? "peaks={peaks}" : ""].filter(Boolean);
        return `import { WaveformPlayer } from "@domoai/ui";\n\n<WaveformPlayer ${attrs.join(" ")} />`;
      }}
    >
      {(v) => (
        <div className="w-[351px] max-w-full">
          <WaveformPlayer
            key={String(v.isPlaying)}
            duration={10}
            defaultCurrentTime={5}
            defaultPlaying={v.isPlaying}
            peaks={v.peaks ? DEMO_PEAKS : undefined}
          />
        </div>
      )}
    </Playground>
  );
}

export const waveformPlayerDocs: ComponentDocs = {
  compare: ["waveform-player"],
  preview: () => (
    <div className="w-72">
      <WaveformPlayer duration={10} defaultCurrentTime={5} />
    </div>
  ),
  playground: WaveformPlayerPlayground,
  examples: [
    {
      id: "basic",
      title: "基础",
      description:
        "传 src 即可播放，时长读取音频元数据。在波形上点按或拖动定位；聚焦波形后方向键 ±1 秒、PageUp / PageDown ±10 秒、空格播放 / 暂停。这里没有音频文件，用 duration / defaultCurrentTime 做展示。",
      code: `<WaveformPlayer src="/voice.mp3" />\n<WaveformPlayer duration={10} defaultCurrentTime={5} />`,
      render: () => (
        <div className="w-[351px] max-w-full">
          <WaveformPlayer duration={10} defaultCurrentTime={5} />
        </div>
      ),
    },
    {
      id: "states",
      title: "状态",
      description: "Figma state=paused / playing 对应 isPlaying（播放中按钮显示暂停图标）。",
      code: `<WaveformPlayer duration={10} defaultCurrentTime={5} />\n<WaveformPlayer duration={10} defaultCurrentTime={5} defaultPlaying />`,
      render: () => (
        <div className="flex w-[351px] max-w-full flex-col gap-4">
          <WaveformPlayer duration={10} defaultCurrentTime={5} />
          <WaveformPlayer duration={10} defaultCurrentTime={5} defaultPlaying />
        </div>
      ),
    },
    {
      id: "peaks",
      title: "真实波形",
      description: "传 peaks（任意长度的振幅数组）显示真实波形：按最大值归一化，分桶取峰值压缩成 barCount 根（默认 40）。不传时显示固定的占位波形。",
      code: `<WaveformPlayer src="/voice.mp3" peaks={peaks} />`,
      render: () => (
        <div className="w-[351px] max-w-full">
          <WaveformPlayer duration={10} defaultCurrentTime={4} peaks={DEMO_PEAKS} />
        </div>
      ),
    },
    {
      id: "controlled",
      title: "受控",
      description: "isPlaying / currentTime 受控；点按、拖动、方向键定位都会触发 onTimeChange。",
      code: `<WaveformPlayer src={url} isPlaying={playing} onPlayingChange={setPlaying}\n  currentTime={time} onTimeChange={setTime} />`,
      render: () => <ControlledDemo />,
    },
  ],
};
