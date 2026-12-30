"use client";

import { PauseFillIcon, PlayFillIcon } from "@domoai/icons";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { tv } from "../../lib/cn.ts";
import { claimPlayback } from "../../lib/exclusive-audio.ts";
import { formatAudioTime } from "../audio-player/audio-player.tsx";
import { Button } from "../button/button.tsx";

/**
 * WaveformPlayer — Figma: AudioPlayer 页 / 组件集 #16069:93653（state=paused|playing）。
 * 胶囊（surface/inverse、圆角 full、内边距 左 4 / 右 16 / 上下 4、间距 12）：
 *   播放 / 暂停（Button secondary md 纯图标）+ 波形（2px 细条，已播放 foreground、未播放 surface/secondary，点按或拖动定位）+ 「当前 / 总时长」（Code/12-400）。
 * state=playing 对应 isPlaying；文字属性 currentTime / totalTime 由播放位置和时长生成。不提供音量和全屏。
 * 播放用原生 <audio>；波形本身是 role="slider"，方向键定位，空格播放 / 暂停。
 */
export const waveformPlayerStyles = tv({
  slots: {
    base: "flex w-full items-center gap-3 rounded-full bg-surface-inverse py-1 pr-4 pl-1 text-foreground",
    waveform:
      "flex h-8 min-w-0 flex-1 cursor-pointer touch-none items-center justify-between rounded-sm outline-none select-none focus-visible:focus-ring aria-disabled:cursor-default",
    bar: "w-0.5 shrink-0 rounded-full transition-colors",
    time: "shrink-0 whitespace-nowrap typo-code-12-400",
    current: "text-foreground",
    total: "text-foreground-tertiary",
  },
  variants: {
    played: {
      true: { bar: "bg-foreground" },
      false: { bar: "bg-surface-secondary" },
    },
  },
});

/** Figma 示例的 40 根波形高度（px）。没有传 `peaks` 时按这个图案循环，保证每次渲染一致。 */
const PLACEHOLDER_HEIGHTS = [
  4, 8, 8, 10, 13, 28, 24, 4, 18, 13, 4, 8, 21, 22, 5, 24, 24, 10, 6, 8, 14, 5, 24, 29, 13, 13, 13, 4, 5, 18, 26, 13,
  17, 25, 14, 4, 8, 17, 11, 17,
];
/** 波形条高度范围（px），波形行高 32。 */
const MIN_BAR_HEIGHT = 4;
const MAX_BAR_HEIGHT = 30;
/** 方向键每次跳动的秒数；PageUp / PageDown 为 10 秒。 */
const KEY_STEP = 1;
const PAGE_STEP = 10;

/**
 * 把任意长度的振幅数组按最大值归一化、分桶取峰值，换算成 `count` 根条的高度（px）。
 * 不传 peaks 时返回 Figma 的占位图案。
 */
export function waveformBarHeights(peaks: readonly number[] | undefined, count: number): number[] {
  const n = Math.max(1, Math.floor(count));
  if (!peaks || peaks.length === 0) {
    return Array.from({ length: n }, (_, i) => PLACEHOLDER_HEIGHTS[i % PLACEHOLDER_HEIGHTS.length]!);
  }
  const buckets = Array.from({ length: n }, (_, i) => {
    const start = Math.floor((i * peaks.length) / n);
    const end = Math.max(start + 1, Math.floor(((i + 1) * peaks.length) / n));
    let max = 0;
    for (let j = start; j < end && j < peaks.length; j++) {
      const v = Math.abs(Number(peaks[j]));
      if (v > max) max = v;
    }
    return max;
  });
  const top = Math.max(...buckets);
  return buckets.map((v) => Math.round(MIN_BAR_HEIGHT + (top > 0 ? v / top : 0) * (MAX_BAR_HEIGHT - MIN_BAR_HEIGHT)));
}

/** 受控 / 非受控二合一的状态（与 AudioPlayer 相同）。 */
function useControllable<T>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void): [T, (v: T) => void] {
  const [inner, setInner] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : inner;
  const currentRef = useRef(current);
  currentRef.current = current;
  const set = useCallback(
    (v: T) => {
      if (Object.is(v, currentRef.current)) return;
      if (!controlled) setInner(v);
      onChange?.(v);
    },
    [controlled, onChange],
  );
  return [current, set];
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export interface WaveformPlayerProps {
  /** 音频地址。不传时只做展示（配合 `duration` / `currentTime`）。 */
  src?: string;
  /** 真实波形的振幅（任意长度，自动归一化并压缩成 `barCount` 根）。不传时显示固定的占位波形。 */
  peaks?: number[];
  /** 波形条数，默认 40（与 Figma 一致），在可用宽度内均匀分布。 */
  barCount?: number;
  /** 是否正在播放（受控），对应 Figma state=playing。 */
  isPlaying?: boolean;
  /** 初始是否播放（非受控）。 */
  defaultPlaying?: boolean;
  /** 播放 / 暂停切换（含播放结束）。 */
  onPlayingChange?: (isPlaying: boolean) => void;
  /** 当前播放位置（秒，受控），对应 Figma `currentTime`。 */
  currentTime?: number;
  /** 初始播放位置（秒，非受控）。 */
  defaultCurrentTime?: number;
  /** 播放位置变化（播放推进或在波形上点按 / 拖动 / 方向键定位）。 */
  onTimeChange?: (seconds: number) => void;
  /** 总时长（秒），对应 Figma `totalTime`。不传时读取音频元数据。 */
  duration?: number;
  /** 无障碍名称，默认 "Audio player"。 */
  "aria-label"?: string;
  /** 仅用于布局（宽度、外边距）。 */
  className?: string;
}

/**
 * 波形音频播放条：播放 / 暂停 + 可点按拖动的波形进度 + 当前 / 总时长。用于手机端音频全屏预览（UploadPreview、Agent 素材预览）。
 *
 * @example
 * <WaveformPlayer src="/voice.mp3" />
 * <WaveformPlayer src={url} peaks={peaks} isPlaying={playing} onPlayingChange={setPlaying} />
 */
export function WaveformPlayer({
  src,
  peaks,
  barCount = 40,
  isPlaying,
  defaultPlaying = false,
  onPlayingChange,
  currentTime,
  defaultCurrentTime = 0,
  onTimeChange,
  duration: durationProp,
  className,
  ...rest
}: WaveformPlayerProps) {
  const s = waveformPlayerStyles();
  const audioRef = useRef<HTMLAudioElement>(null);
  const draggingRef = useRef(false);
  const [playing, setPlaying] = useControllable(isPlaying, defaultPlaying, onPlayingChange);
  const [time, setTime] = useControllable(currentTime, defaultCurrentTime, onTimeChange);
  const [mediaDuration, setMediaDuration] = useState(0);

  const duration = durationProp ?? mediaDuration;
  const seekable = duration > 0;
  const ratio = seekable ? clamp(time / duration, 0, 1) : 0;
  const heights = useMemo(() => waveformBarHeights(peaks, barCount), [peaks, barCount]);

  // 播放状态 → audio 元素
  useEffect(() => {
    const a = audioRef.current;
    if (!a || !src) return;
    if (playing && a.paused) a.play().catch(() => setPlaying(false));
    else if (!playing && !a.paused) a.pause();
  }, [playing, src, setPlaying]);

  // 初始位置：只在换音源时同步一次
  useEffect(() => {
    const a = audioRef.current;
    if (a && src && time > 0) a.currentTime = time;
  }, [src]);

  const seek = (t: number) => {
    const next = clamp(t, 0, duration);
    setTime(next);
    if (audioRef.current && src) audioRef.current.currentTime = next;
  };

  // 点按 / 拖动跟手定位，不按整秒跳
  const seekToPointer = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    seek(((e.clientX - rect.left) / rect.width) * duration);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!seekable || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    draggingRef.current = true;
    seekToPointer(e);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (draggingRef.current) seekToPointer(e);
  };

  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === " ") {
      e.preventDefault();
      setPlaying(!playing);
      return;
    }
    if (!seekable) return;
    const next: Record<string, number> = {
      ArrowLeft: time - KEY_STEP,
      ArrowDown: time - KEY_STEP,
      ArrowRight: time + KEY_STEP,
      ArrowUp: time + KEY_STEP,
      PageDown: time - PAGE_STEP,
      PageUp: time + PAGE_STEP,
      Home: 0,
      End: duration,
    };
    if (e.key in next) {
      e.preventDefault();
      seek(next[e.key]!);
    }
  };

  return (
    <div role="group" aria-label={rest["aria-label"] ?? "Audio player"} className={s.base({ className })}>
      {src ? (
        <audio
          ref={audioRef}
          src={src}
          preload="metadata"
          onPlay={(e) => {
            claimPlayback(e.currentTarget);
            setPlaying(true);
          }}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onTimeUpdate={(e) => {
            if (!draggingRef.current) setTime(e.currentTarget.currentTime);
          }}
          onLoadedMetadata={(e) => setMediaDuration(e.currentTarget.duration)}
        />
      ) : null}

      <Button
        variant="secondary"
        size="md"
        isIconOnly
        aria-label={playing ? "Pause" : "Play"}
        onPress={() => setPlaying(!playing)}
      >
        {playing ? <PauseFillIcon /> : <PlayFillIcon />}
      </Button>

      <div
        role="slider"
        tabIndex={seekable ? 0 : -1}
        aria-label="Seek"
        aria-orientation="horizontal"
        aria-valuemin={0}
        aria-valuemax={seekable ? duration : 0}
        aria-valuenow={seekable ? clamp(time, 0, duration) : 0}
        aria-valuetext={`${formatAudioTime(time)} / ${formatAudioTime(duration)}`}
        aria-disabled={seekable ? undefined : true}
        className={s.waveform()}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      >
        {heights.map((h, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={s.bar({ played: (i + 0.5) / heights.length <= ratio })}
            style={{ height: h }}
          />
        ))}
      </div>

      <span className={s.time()}>
        <span className={s.current()}>{formatAudioTime(time)}</span>
        <span className={s.total()}>/{formatAudioTime(duration)}</span>
      </span>
    </div>
  );
}
