"use client";

import {
  FillScreenLineIcon,
  MuteLineIcon,
  PauseFillIcon,
  PlayFillIcon,
  SmallScreenLineIcon,
  VolumeFillIcon,
  VolumeLineIcon,
} from "@domoai/icons";
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import {
  Button as AriaButton,
  Slider as AriaSlider,
  SliderThumb,
  SliderTrack,
} from "react-aria-components";
import { tv } from "../../lib/cn.ts";

/**
 * AudioPlayer — Figma: AudioPlayer 页 #726:8080 / 组件集 #726:8112。
 * Figma 的 8 个中文 off/on 变体按 REPORT N2 改成英文状态 props：
 *   默认 → 默认值；播放中 → isPlaying；带音频 → showVolume；静音 → isMuted；
 *   进度条悬停 / 进度条点击 / 进度条未播放区域悬停 / 音量调节 → 组件内部交互状态（悬停、拖动、展开音量条），不暴露成 props。
 * 播放用原生 <audio>，进度与音量用 React Aria Slider（键盘可操作）。
 */
export const audioPlayerStyles = tv({
  slots: {
    base: "relative flex h-[34px] w-full items-center gap-2 rounded-full bg-surface-inverse px-3 text-foreground backdrop-blur-lg",
    iconButton:
      "flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground outline-none data-[disabled]:cursor-default data-[focus-visible]:focus-ring",
    time: "shrink-0 whitespace-nowrap typo-code-10-400 text-foreground",
    volumeGroup: "flex shrink-0 items-center gap-2",
    volumeSlider: "w-[50px] shrink-0",
    progress: "group/progress min-w-0 flex-1",
    // 点击区域 20px 高，视觉轨道 4px 居中
    track: "relative h-5 w-full cursor-pointer",
    rail: "absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-surface-tertiary",
    // 悬停预览：从 0 到鼠标位置再叠一层 surface/tertiary（Figma「进度条未播放区域悬停」）
    hoverBar:
      "pointer-events-none absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-surface-tertiary",
    fill: "pointer-events-none absolute left-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-foreground",
    // React Aria 的 SliderThumb 自带 translate(-50%, -50%)，top 取轨道中线即可垂直居中
    thumb:
      "top-1/2 size-2.5 cursor-grab rounded-full bg-foreground outline-none data-[dragging]:cursor-grabbing data-[focus-visible]:focus-ring",
    tooltip:
      "pointer-events-none absolute bottom-full left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap rounded-full bg-foreground px-1 py-0.5 typo-code-10-400 text-foreground-inverse",
  },
});

/** 秒 → mm:ss（超过 1 小时为 h:mm:ss）。 */
export function formatAudioTime(seconds: number) {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const h = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** 受控 / 非受控二合一的状态。 */
function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (v: T) => void,
): [T, (v: T) => void] {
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

export interface AudioPlayerProps {
  /** 音频地址。不传时只做展示（配合 `duration` / `currentTime`）。 */
  src?: string;
  /** 是否正在播放（受控），对应 Figma「播放中」。 */
  isPlaying?: boolean;
  /** 初始是否播放（非受控）。 */
  defaultPlaying?: boolean;
  /** 播放 / 暂停切换（含播放结束）。 */
  onPlayingChange?: (isPlaying: boolean) => void;
  /** 是否静音（受控），对应 Figma「静音」。 */
  isMuted?: boolean;
  /** 初始是否静音（非受控）。 */
  defaultMuted?: boolean;
  /** 静音切换。 */
  onMutedChange?: (isMuted: boolean) => void;
  /** 音量 0–1（受控）。 */
  volume?: number;
  /** 初始音量（非受控），默认 1。 */
  defaultVolume?: number;
  /** 音量变化。 */
  onVolumeChange?: (volume: number) => void;
  /** 当前播放位置（秒，受控）。 */
  currentTime?: number;
  /** 初始播放位置（秒，非受控）。 */
  defaultCurrentTime?: number;
  /** 播放位置变化（播放推进或用户拖动进度条）。 */
  onTimeChange?: (seconds: number) => void;
  /** 总时长（秒）。不传时读取音频元数据。 */
  duration?: number;
  /** 显示音量按钮（悬停展开音量条），对应 Figma「带音频」。默认 false。 */
  showVolume?: boolean;
  /** 是否全屏（右侧图标显示为「退出全屏」）。 */
  isFullscreen?: boolean;
  /** 点击全屏按钮。传入后才显示全屏按钮（也可用 showFullscreen 强制显示）。 */
  onFullscreenChange?: (isFullscreen: boolean) => void;
  /** 是否显示全屏按钮，默认在传了 onFullscreenChange 时显示。 */
  showFullscreen?: boolean;
  /** 无障碍名称，默认 "Audio player"。 */
  "aria-label"?: string;
  /** 仅用于布局（宽度、外边距）。 */
  className?: string;
}

/**
 * 胶囊形音频播放条：播放 / 暂停、当前时间、进度条（悬停预览、拖动定位）、总时长，可选音量与全屏。
 *
 * @example
 * <AudioPlayer src="/voice.mp3" showVolume />
 * <AudioPlayer src={url} isPlaying={playing} onPlayingChange={setPlaying} />
 */
export function AudioPlayer({
  src,
  isPlaying,
  defaultPlaying = false,
  onPlayingChange,
  isMuted,
  defaultMuted = false,
  onMutedChange,
  volume: volumeProp,
  defaultVolume = 1,
  onVolumeChange,
  currentTime,
  defaultCurrentTime = 0,
  onTimeChange,
  duration: durationProp,
  showVolume = false,
  isFullscreen = false,
  onFullscreenChange,
  showFullscreen,
  className,
  ...rest
}: AudioPlayerProps) {
  const s = audioPlayerStyles();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useControllable(isPlaying, defaultPlaying, onPlayingChange);
  const [muted, setMuted] = useControllable(isMuted, defaultMuted, onMutedChange);
  const [volume, setVolume] = useControllable(volumeProp, defaultVolume, onVolumeChange);
  const [time, setTime] = useControllable(currentTime, defaultCurrentTime, onTimeChange);
  const [mediaDuration, setMediaDuration] = useState(0);
  const [hoverRatio, setHoverRatio] = useState<number | null>(null);
  const [volumeOpen, setVolumeOpen] = useState(false);

  const duration = durationProp ?? mediaDuration;
  const fsVisible = showFullscreen ?? Boolean(onFullscreenChange);

  // 播放状态 → audio 元素
  useEffect(() => {
    const a = audioRef.current;
    if (!a || !src) return;
    if (playing && a.paused) a.play().catch(() => setPlaying(false));
    else if (!playing && !a.paused) a.pause();
  }, [playing, src, setPlaying]);

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.muted = muted;
    a.volume = Math.min(1, Math.max(0, volume));
  }, [muted, volume]);

  // 初始位置
  useEffect(() => {
    const a = audioRef.current;
    if (a && src && time > 0) a.currentTime = time;
    // 只在换音源时同步一次
  }, [src]);

  const seek = (t: number) => {
    setTime(t);
    if (audioRef.current && src) audioRef.current.currentTime = t;
  };

  const onTrackPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width > 0)
      setHoverRatio(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
  };

  const volumePct = muted ? 0 : Math.round(volume * 100);
  const VolumeIcon = muted ? MuteLineIcon : volumeOpen ? VolumeFillIcon : VolumeLineIcon;

  return (
    <div
      role="group"
      aria-label={rest["aria-label"] ?? "Audio player"}
      className={s.base({ className })}
    >
      {src ? (
        <audio
          ref={audioRef}
          src={src}
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setMediaDuration(e.currentTarget.duration)}
        />
      ) : null}

      <AriaButton
        aria-label={playing ? "Pause" : "Play"}
        onPress={() => setPlaying(!playing)}
        className={s.iconButton()}
      >
        {playing ? <PauseFillIcon size={14} /> : <PlayFillIcon size={14} />}
      </AriaButton>

      {showVolume ? (
        <div
          className={s.volumeGroup()}
          onPointerEnter={() => setVolumeOpen(true)}
          onPointerLeave={() => setVolumeOpen(false)}
          onFocus={() => setVolumeOpen(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setVolumeOpen(false);
          }}
        >
          <AriaButton
            aria-label={muted ? "Unmute" : "Mute"}
            onPress={() => setMuted(!muted)}
            className={s.iconButton()}
          >
            <VolumeIcon size={14} />
          </AriaButton>
          {volumeOpen ? (
            <AriaSlider
              aria-label="Volume"
              minValue={0}
              maxValue={100}
              value={volumePct}
              onChange={(v) => {
                setVolume(v / 100);
                if (muted && v > 0) setMuted(false);
              }}
              className={s.volumeSlider()}
            >
              <SliderTrack className={s.track()}>
                <div className={s.rail()} />
                <div className={s.fill()} style={{ width: `${volumePct}%` }} />
                <SliderThumb className={s.thumb()}>
                  <span className={s.tooltip()}>{volumePct}%</span>
                </SliderThumb>
              </SliderTrack>
            </AriaSlider>
          ) : null}
        </div>
      ) : null}

      {volumeOpen ? null : <span className={s.time()}>{formatAudioTime(time)}</span>}

      <div
        className={s.progress()}
        onPointerMove={onTrackPointerMove}
        onPointerLeave={() => setHoverRatio(null)}
      >
        <AriaSlider
          aria-label="Seek"
          minValue={0}
          maxValue={duration > 0 ? duration : 1}
          step={0.01}
          value={Math.min(time, duration > 0 ? duration : 1)}
          onChange={seek}
          isDisabled={duration <= 0}
          className="w-full"
        >
          <SliderTrack className={s.track()}>
            {({ state }) => (
              <>
                <div className={s.rail()} />
                {hoverRatio !== null ? (
                  <div className={s.hoverBar()} style={{ width: `${hoverRatio * 100}%` }} />
                ) : null}
                <div className={s.fill()} style={{ width: `${state.getThumbPercent(0) * 100}%` }} />
                <SliderThumb
                  className={`${s.thumb()} opacity-0 group-hover/progress:opacity-100 data-[dragging]:opacity-100 data-[focus-visible]:opacity-100`}
                />
              </>
            )}
          </SliderTrack>
        </AriaSlider>
      </div>

      <span className={s.time()}>{formatAudioTime(duration)}</span>

      {fsVisible ? (
        <AriaButton
          aria-label={isFullscreen ? "Exit full screen" : "Full screen"}
          onPress={() => onFullscreenChange?.(!isFullscreen)}
          className={s.iconButton()}
        >
          {isFullscreen ? <SmallScreenLineIcon size={14} /> : <FillScreenLineIcon size={14} />}
        </AriaButton>
      ) : null}
    </div>
  );
}
