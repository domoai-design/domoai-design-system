"use client";

import { ChangeLineIcon, CloseSmallLineIcon, PauseFillIcon, PlayFillIcon, ReeditLineIcon } from "@domoai/icons";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import {
  Button as AriaButton,
  FileTrigger,
  Slider as AriaSlider,
  SliderThumb,
  SliderTrack,
} from "react-aria-components";
import { tv } from "../../lib/cn.ts";
import { claimPlayback } from "../../lib/exclusive-audio.ts";

/**
 * UploadMedia — Figma: Upload 页 / UploadMedia 组件集 #12906:88969
 * （state default / hover / playing × platform web / mobile × type image / video / audio；注释「序号与时长」在 #12906:89130，「音频播放」在 #15915:3286）。
 * 已上传素材的格子：左上角序号角标（Image 1 / Video 1 / Audio 1），视频左下角总时长。
 * - web 144：悬停（或键盘聚焦）才显示右上角 ×、右下角替换 / 编辑（xs 28）；点图片、视频格子（按钮以外）打开预览 UploadPreview；音频格子在波形下显示「当前 / 总时长」，左下角是播放 / 暂停，播放中一直显示暂停。
 * - mobile 113：只常显序号和 ×（sm 32）；点格子（× 以外）打开预览 UploadPreview，替换 / 编辑 / 删除都在预览里；音频在左下角显示总时长。
 * Upload 组件的「已上传」状态也复用这里的 MediaTile、AudioWave。
 */
export const uploadMediaStyles = tv({
  slots: {
    base: "group/media relative shrink-0 overflow-hidden bg-surface-inverse",
    media: "pointer-events-none absolute inset-0 size-full object-cover",
    chip: "domo-upload__chip pointer-events-none absolute left-1 top-1",
    duration: "domo-upload__chip pointer-events-none absolute bottom-1 left-1",
    remove: "absolute right-1 top-1",
    bottomActions: "absolute bottom-1 right-1 flex items-center gap-1",
    /** 点格子打开预览：整格透明按钮，叠在图片上、按钮下 */
    press: "absolute inset-0 cursor-pointer outline-none data-[focus-visible]:focus-ring",
    audio: "flex size-full flex-col items-center justify-center px-2",
    /** 尺寸与圆角（MediaTile 本身不带尺寸，由使用方给出） */
    frame: "rounded-xl",
  },
  variants: {
    platform: {
      web: { frame: "size-36" },
      mobile: { frame: "size-[113px]" },
    },
  },
  defaultVariants: { platform: "web" },
});

/** 素材上的圆形图标按钮（Figma Button secondary-black / isIconOnly，叠加 surface/tertiary 与 blur/xs）。 */
export const uploadActionStyles = tv({
  base: "domo-upload__action flex shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground outline-none data-[focus-visible]:focus-ring",
  variants: {
    /** xs 28（web 格子、手机单张 136）/ sm 32（desktop 单张、手机格子、手机等比预览） */
    size: { xs: "size-7", sm: "size-8" },
    /**
     * 何时显示：media 悬停本格（web 格子）；upload 悬停整个上传区（desktop 单张）；always 常显（mobile）。
     * 键盘聚焦到里面的按钮时也显示；鼠标点过按钮、移开后照常收起。
     */
    reveal: {
      media: "opacity-0 group-hover/media:opacity-100 group-has-[[data-focus-visible]]/media:opacity-100",
      upload: "opacity-0 group-hover/upload:opacity-100 group-has-[[data-focus-visible]]/upload:opacity-100",
      always: "",
    },
  },
  defaultVariants: { size: "sm", reveal: "always" },
});

export type UploadActionSize = "xs" | "sm";
export type UploadActionReveal = "media" | "upload" | "always";

const ACTION_ICON: Record<UploadActionSize, number> = { xs: 16, sm: 18 };

export interface UploadActionProps {
  "aria-label": string;
  icon: (size: number) => ReactNode;
  onPress?: () => void;
  size?: UploadActionSize;
  reveal?: UploadActionReveal;
  className?: string;
}

/** @internal Upload 内部使用的图标按钮。 */
export function UploadAction({ icon, onPress, size = "sm", reveal, className, ...rest }: UploadActionProps) {
  return (
    <AriaButton
      aria-label={rest["aria-label"]}
      onPress={onPress}
      className={uploadActionStyles({ size, reveal, className })}
    >
      {icon(ACTION_ICON[size])}
    </AriaButton>
  );
}

/** @internal 替换按钮：打开系统文件选择，选中后回调第一个文件。 */
export function UploadReplaceAction({
  accept,
  onReplace,
  label = "Replace",
  size,
  reveal,
  className,
}: {
  accept?: string[];
  onReplace: (file: File) => void;
  label?: string;
  size?: UploadActionSize;
  reveal?: UploadActionReveal;
  className?: string;
}) {
  return (
    <FileTrigger
      acceptedFileTypes={accept}
      onSelect={(list) => {
        const file = list?.[0];
        if (file) onReplace(file);
      }}
    >
      <AriaButton aria-label={label} className={uploadActionStyles({ size, reveal, className })}>
        <ChangeLineIcon size={ACTION_ICON[size ?? "sm"]} />
      </AriaButton>
    </FileTrigger>
  );
}

/* ── 音频波形 ─────────────────────────────────────────────────────────── */

/**
 * Figma 各尺寸音频波形的示意高度（px，从左到右），没有真实波形时原样使用：
 * lg desktop 单张 71 根（Upload 2658:6696）；md web 格子 26 根（UploadMedia 15915:3203）；
 * sm 手机单张 42 根（Upload 1784:2122）；xs 手机格子 21 根（UploadMedia 15915:3369）。
 */
const SAMPLE_HEIGHTS: Record<AudioWaveSize, number[]> = {
  lg: [
    6, 14, 30, 28, 6, 6, 6, 10, 14, 18, 22, 28, 14, 14, 22, 30, 32, 40, 30, 20, 20, 18, 16, 22, 10, 24, 20, 20, 10, 4,
    12, 8, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 8, 4, 4, 4, 4, 4,
    4, 4, 4,
  ],
  md: [6, 14, 30, 28, 6, 6, 6, 10, 14, 18, 22, 28, 14, 14, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
  sm: [
    4, 10, 21, 19, 4, 4, 4, 7, 10, 13, 15, 19, 10, 10, 15, 21, 23, 28, 21, 14, 14, 13, 11, 15, 7, 17, 14, 14, 7, 3, 9,
    5, 3, 3, 3, 3, 3, 5, 3, 3, 3, 3,
  ],
  xs: [6, 14, 30, 28, 6, 6, 6, 10, 14, 18, 22, 28, 14, 14, 4, 4, 4, 4, 4, 4, 4],
};

/** Figma desktop 音频波形（71 根）的高度 / 40（0–1），作为没有真实波形时的示意。 */
export const SAMPLE_WAVEFORM = SAMPLE_HEIGHTS.lg.map((h) => h / 40);

function resample(peaks: number[], n: number) {
  if (peaks.length === 0) return Array.from({ length: n }, () => 0);
  return Array.from({ length: n }, (_, i) => peaks[Math.floor((i * peaks.length) / n)] ?? 0);
}

/** 秒 → mm:ss。 */
export function formatUploadTime(seconds: number) {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * 波形尺寸（根数、粗细、高度、时间文字）：
 * lg desktop 单张（364 宽，3px × 71，高 40，Code/12「当前/」亮 + 总时长 tertiary）；
 * md web 格子（128 宽，3px × 26，高 40，Code/10 整段 foreground）；
 * sm 手机单张（120 宽，2px × 42，高 28，Code/10「当前/」亮 + 总时长 tertiary）；
 * xs 手机格子（97 宽，3px × 21，高 40，不显示时间，总时长在左下角）。
 */
export type AudioWaveSize = "lg" | "md" | "sm" | "xs";

const WAVE: Record<
  AudioWaveSize,
  { bar: string; track: string; height: number; min: number; time?: string; totalTone?: string }
> = {
  lg: { bar: "w-[3px]", track: "h-10", height: 40, min: 4, time: "typo-code-12-400", totalTone: "text-foreground-tertiary" },
  md: { bar: "w-[3px]", track: "h-10", height: 40, min: 4, time: "typo-code-10-400" },
  sm: { bar: "w-0.5", track: "h-7", height: 28, min: 3, time: "typo-code-10-400", totalTone: "text-foreground-tertiary" },
  xs: { bar: "w-[3px]", track: "h-10", height: 40, min: 4 },
};

/** 每根波形条的高度（px）：真实波形按根数重采样、按波形行高换算；没有时用 Figma 的示意高度。 */
function waveHeights(waveform: number[] | undefined, size: AudioWaveSize) {
  const sample = SAMPLE_HEIGHTS[size];
  if (!waveform) return sample;
  const w = WAVE[size];
  return resample(waveform, sample.length).map((p) => Math.max(w.min, Math.round(p * w.height)));
}

/** 播放 / 暂停按钮：放在格子左下角，尺寸和出现时机同 × / 替换；播放中一直显示。 */
export interface AudioWaveAction {
  size: UploadActionSize;
  reveal: UploadActionReveal;
  /** 在格子里的位置（相对最近的定位容器），如 "bottom-1 left-1"。 */
  className: string;
  playLabel?: string;
  pauseLabel?: string;
}

export interface AudioWaveProps {
  src?: string;
  /** 总时长（秒），不传时读取元数据。 */
  duration?: number;
  waveform?: number[];
  size: AudioWaveSize;
  /** 点击 / 拖动波形定位并播放。手机端点格子打开预览时传 false（只展示）。默认 true。 */
  interactive?: boolean;
  /** 播放 / 暂停按钮（web）。`interactive` 为 false 时不显示。 */
  action?: AudioWaveAction;
  /** 读到元数据时长时回调。 */
  onDuration?: (seconds: number) => void;
}

/** 方向键每次跳动的秒数 */
const KEY_STEP = 1;

/**
 * @internal 音频波形 + 「当前 / 总时长」+ 播放 / 暂停。点击 / 拖动波形定位并播放，空格播放 / 暂停。
 *
 * 与 Figma 一致：播放线（1px、与波形同高、foreground）是波形行里的一项，排在已播放（foreground）与未播放（surface/tertiary）
 * 的波形条之间，整行两端对齐。已播放根数 = 播放进度 × 总根数（四舍五入）：没播放时 00:00、没有亮条、播放线在最左。
 * Figma 示例停在 00:01 只是展示用的播放中状态。拖动时跟手定位、先不出声，松手后从新位置播放。
 */
export function AudioWave({ src, duration: durationProp, waveform, size, interactive = true, action, onDuration }: AudioWaveProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  /** 正在波形上按着：播放进度不覆盖手指 / 鼠标的位置 */
  const scrubbing = useRef(false);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [metaDuration, setMetaDuration] = useState(0);
  const duration = durationProp ?? metaDuration;
  const w = WAVE[size];
  const heights = useMemo(() => waveHeights(waveform, size), [waveform, size]);
  const max = duration > 0 ? duration : 1;
  const progress = Math.min(1, Math.max(0, time / max));
  const played = Math.round(progress * heights.length);
  const play = () => void audioRef.current?.play().catch(() => {});
  const toggle = () => (audioRef.current?.paused === false ? audioRef.current.pause() : play());
  const seek = (t: number) => {
    const next = Math.min(max, Math.max(0, t));
    setTime(next);
    if (audioRef.current) audioRef.current.currentTime = next;
  };
  const scrub = (t: number) => {
    scrubbing.current = true;
    audioRef.current?.pause();
    seek(t);
  };
  const endScrub = () => {
    scrubbing.current = false;
    play();
  };
  // 滑块的步长很细（跟手），方向键单独按 1 秒跳；空格播放 / 暂停
  const onKeyDownCapture = (e: KeyboardEvent) => {
    const dir = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (e.key !== " " && dir === undefined) return;
    e.preventDefault();
    e.stopPropagation();
    if (dir === undefined) toggle();
    else seek(time + dir * KEY_STEP);
  };
  const bar = (h: number, i: number) => (
    <span
      key={i}
      aria-hidden
      className={`shrink-0 rounded-full ${w.bar} ${i < played ? "bg-foreground" : "bg-surface-tertiary"}`}
      style={{ height: h }}
    />
  );
  const row = (
    <>
      {heights.slice(0, played).map((h, i) => bar(h, i))}
      <span aria-hidden className="h-full w-px shrink-0 bg-foreground" />
      {heights.slice(played).map((h, i) => bar(h, played + i))}
    </>
  );
  const track = `relative flex w-full items-center justify-between ${w.track}`;
  return (
    <>
      <div className="flex w-full flex-col items-center gap-1">
        {src ? (
          <audio
            ref={audioRef}
            src={src}
            preload="metadata"
            onPlay={(e) => {
              claimPlayback(e.currentTarget);
              setPlaying(true);
            }}
            onPause={() => {
              // 拖动时的暂停是暂时的，按钮不闪回「播放」
              if (!scrubbing.current) setPlaying(false);
            }}
            onEnded={() => setPlaying(false)}
            onTimeUpdate={(e) => {
              if (!scrubbing.current) setTime(e.currentTarget.currentTime);
            }}
            onLoadedMetadata={(e) => {
              setMetaDuration(e.currentTarget.duration);
              onDuration?.(e.currentTarget.duration);
            }}
          />
        ) : null}
        {interactive ? (
          // data-tile-control：在波形上拖是定位，不是拖动格子换顺序
          <div data-tile-control="" className="w-full" onKeyDownCapture={onKeyDownCapture}>
            <AriaSlider
              aria-label="Seek"
              minValue={0}
              maxValue={max}
              step={max >= 1 ? 0.1 : 0.01}
              value={Math.min(time, max)}
              onChange={scrub}
              onChangeEnd={endScrub}
              className="w-full"
            >
              <SliderTrack className={`${track} cursor-pointer rounded-xs has-[[data-focus-visible]]:focus-ring`}>
                {row}
                {/* 键盘 / 读屏用的滑块手柄，不显示：可见的播放线是上面行内的那一项 */}
                <SliderThumb className="top-0 h-full w-px opacity-0 outline-none" />
              </SliderTrack>
            </AriaSlider>
          </div>
        ) : (
          <div aria-hidden className={track}>
            {row}
          </div>
        )}
        {w.time ? (
          <span className={`${w.time} text-foreground`}>
            {formatUploadTime(time)}/<span className={w.totalTone}>{formatUploadTime(duration)}</span>
          </span>
        ) : null}
      </div>
      {interactive && action ? (
        <UploadAction
          aria-label={playing ? (action.pauseLabel ?? "Pause") : (action.playLabel ?? "Play")}
          icon={(n) => (playing ? <PauseFillIcon size={n} /> : <PlayFillIcon size={n} />)}
          onPress={toggle}
          size={action.size}
          reveal={playing ? "always" : action.reveal}
          className={`absolute ${action.className}`}
        />
      ) : null}
    </>
  );
}

/* ── 缩略图格子 ───────────────────────────────────────────────────────── */

export interface MediaTileProps {
  type: "image" | "video" | "audio";
  src?: string;
  poster?: string;
  alt?: string;
  /** 左上角序号角标。不传不显示。 */
  label?: ReactNode;
  /** 视频 / 音频总时长（秒）；视频不传时读取元数据。 */
  duration?: number;
  /** 音频波形峰值（0–1）。 */
  waveform?: number[];
  /** 按钮何时显示：media 悬停本格（web）/ upload 悬停整个上传区 / always 常显（mobile）。默认 media。 */
  reveal?: UploadActionReveal;
  /** 按钮尺寸：xs 28 / sm 32。默认 sm。 */
  actionSize?: UploadActionSize;
  /** 音频波形尺寸，默认 md（web 格子）。 */
  wave?: AudioWaveSize;
  /** 视频 / 音频总时长显示在左下角（视频默认 true；音频只在手机格子显示）。 */
  showDuration?: boolean;
  onRemove?: () => void;
  /** 替换：打开系统文件选择（accept 见 replaceAccept），选中后回调。 */
  onReplace?: (file: File) => void;
  replaceAccept?: string[];
  onEdit?: () => void;
  /** 点格子（按钮以外）打开预览。传入后音频波形只展示、不可拖动。 */
  onPreview?: () => void;
  removeLabel?: string;
  replaceLabel?: string;
  editLabel?: string;
  previewLabel?: string;
  playLabel?: string;
  pauseLabel?: string;
  /** 尺寸与圆角类（内部使用） */
  className?: string;
  /** 内联样式（内部使用：Upload fit="contain" 传比例变量） */
  style?: CSSProperties;
  /** 读到图片 / 视频的原始宽高时回调（内部使用：Upload fit="contain" 按原比例显示） */
  onMediaSize?: (width: number, height: number) => void;
}

/** @internal 缩略图本体，UploadMedia 与 Upload（已上传状态、多素材网格）共用。 */
export function MediaTile({
  type,
  src,
  poster,
  alt = "",
  label,
  duration: durationProp,
  waveform,
  reveal = "media",
  actionSize = "sm",
  wave = "md",
  showDuration,
  onRemove,
  onReplace,
  replaceAccept,
  onEdit,
  onPreview,
  removeLabel = "Remove",
  replaceLabel = "Replace",
  editLabel = "Edit",
  previewLabel = "Preview",
  playLabel,
  pauseLabel,
  className,
  style,
  onMediaSize,
}: MediaTileProps) {
  const s = uploadMediaStyles();
  const videoRef = useRef<HTMLVideoElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [metaDuration, setMetaDuration] = useState(0);
  const duration = durationProp ?? metaDuration;
  const durationVisible = (showDuration ?? (type === "video" || (type === "audio" && wave === "xs"))) && duration > 0;
  // 服务端渲染时图片 / 视频可能在水合前就已加载完（onLoad 不会再触发）：挂载后补读一次原始宽高与时长
  const sizeCallback = useRef(onMediaSize);
  sizeCallback.current = onMediaSize;
  useEffect(() => {
    const report = sizeCallback.current;
    const img = imgRef.current;
    if (report && img?.complete && img.naturalWidth) report(img.naturalWidth, img.naturalHeight);
    const video = videoRef.current;
    if (video && video.readyState >= 1) {
      if (report && video.videoWidth) report(video.videoWidth, video.videoHeight);
      if (Number.isFinite(video.duration)) setMetaDuration(video.duration);
    }
  }, [src]);
  // 视频：web 端悬停时静音预览播放
  const hoverPlay =
    type === "video" && reveal !== "always"
      ? {
          onPointerEnter: () => void videoRef.current?.play().catch(() => {}),
          onPointerLeave: () => videoRef.current?.pause(),
        }
      : {};
  const btn = { size: actionSize, reveal } as const;
  return (
    <div className={`${s.base()} ${className ?? ""}`} style={style} {...hoverPlay}>
      {type === "video" ? (
        <video
          ref={videoRef}
          src={src || undefined}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            onMediaSize?.(v.videoWidth, v.videoHeight);
            if (Number.isFinite(v.duration)) setMetaDuration(v.duration);
          }}
          className={s.media()}
        />
      ) : type === "image" ? (
        src ? (
          <img
            ref={imgRef}
            src={src}
            alt={alt}
            className={s.media()}
            draggable={false}
            onLoad={
              onMediaSize
                ? (e) => onMediaSize(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight)
                : undefined
            }
          />
        ) : null
      ) : (
        <div className={s.audio()}>
          <AudioWave
            src={src}
            duration={durationProp}
            waveform={waveform}
            size={wave}
            interactive={!onPreview}
            // 手机端在 UploadPreview 里播放，格子上不放播放按钮
            action={reveal === "always" ? undefined : { ...btn, className: "bottom-1 left-1", playLabel, pauseLabel }}
            onDuration={setMetaDuration}
          />
        </div>
      )}
      {onPreview ? <AriaButton aria-label={previewLabel} onPress={onPreview} className={s.press()} /> : null}
      {label != null ? <span className={s.chip()}>{label}</span> : null}
      {durationVisible ? <span className={s.duration()}>{formatUploadTime(duration)}</span> : null}
      {onRemove ? (
        <UploadAction
          aria-label={removeLabel}
          icon={(n) => <CloseSmallLineIcon size={n} />}
          onPress={onRemove}
          {...btn}
          className={s.remove()}
        />
      ) : null}
      {onReplace || (onEdit && type !== "audio") ? (
        <div className={s.bottomActions()}>
          {onReplace ? (
            <UploadReplaceAction accept={replaceAccept} onReplace={onReplace} label={replaceLabel} {...btn} />
          ) : null}
          {onEdit && type !== "audio" ? (
            <UploadAction aria-label={editLabel} icon={(n) => <ReeditLineIcon size={n} />} onPress={onEdit} {...btn} />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/* ── UploadMedia ──────────────────────────────────────────────────────── */

export interface UploadMediaProps {
  /** 素材类型，对应 Figma `type`。默认 image。 */
  type?: "image" | "video" | "audio";
  /** 图片 / 视频 / 音频地址。 */
  src?: string;
  /** 视频封面。 */
  poster?: string;
  /** 图片替代文本。 */
  alt?: string;
  /** 左上角序号角标，如 "Image 1"（只在能传多个素材的格子里显示）。不传则不显示。 */
  label?: ReactNode;
  /** 视频 / 音频总时长（秒）。视频不传时读取元数据；显示在左下角（音频 web 显示在波形下）。 */
  duration?: number;
  /** 音频波形峰值（0–1），不传时用示意波形。 */
  waveform?: number[];
  /** 平台，对应 Figma `platform`：web 144px（悬停显示按钮）/ mobile 113px（只常显 ×，点格子预览）。默认 web。 */
  platform?: "web" | "mobile";
  /** 删除回调；传入才显示右上角 ×。 */
  onRemove?: () => void;
  /** 替换（web）：传入才显示右下角替换按钮，点击打开系统文件选择，选中后回调。mobile 不显示（替换在 UploadPreview 里）。 */
  onReplace?: (file: File) => void;
  /** 替换时允许的文件类型，默认按 type（如 `["image/*"]`）。 */
  accept?: string[];
  /** 编辑（web，图片 / 视频）：传入才显示右下角编辑按钮。mobile 不显示（编辑在 UploadPreview 里）。 */
  onEdit?: () => void;
  /** 点格子（按钮以外）打开预览：传入后整格可点，通常打开 UploadPreview。web 的音频没有（直接在格子上播放）。 */
  onPreview?: () => void;
  /** 删除按钮无障碍名称，默认 "Remove"。 */
  removeLabel?: string;
  /** 替换按钮无障碍名称，默认 "Replace"。 */
  replaceLabel?: string;
  /** 编辑按钮无障碍名称，默认 "Edit"。 */
  editLabel?: string;
  /** 预览按钮无障碍名称，默认 "Preview"。 */
  previewLabel?: string;
  /** 音频播放 / 暂停按钮无障碍名称，默认 "Play" / "Pause"。 */
  playLabel?: string;
  pauseLabel?: string;
  /** 仅用于布局。 */
  className?: string;
}

/**
 * 已上传素材的格子（图片 / 视频 / 音频）。hover 态由组件内部处理。
 *
 * @example
 * <UploadMedia src={url} label="Image 1" onRemove={remove} onReplace={replace} onEdit={edit} onPreview={openPreview} />
 * <UploadMedia platform="mobile" type="video" src={url} label="Video 1" onRemove={remove} onPreview={openPreview} />
 */
export function UploadMedia({
  type = "image",
  platform = "web",
  accept,
  onReplace,
  onEdit,
  onPreview,
  className,
  ...rest
}: UploadMediaProps) {
  const s = uploadMediaStyles({ platform });
  const web = platform === "web";
  return (
    <MediaTile
      {...rest}
      type={type}
      reveal={web ? "media" : "always"}
      actionSize={web ? "xs" : "sm"}
      wave={web ? "md" : "xs"}
      onReplace={web ? onReplace : undefined}
      replaceAccept={accept ?? [`${type}/*`]}
      onEdit={web ? onEdit : undefined}
      onPreview={web && type === "audio" ? undefined : onPreview}
      className={s.frame({ className })}
    />
  );
}
