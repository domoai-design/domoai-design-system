"use client";

import { ChangeLineIcon, CloseSmallLineIcon, ReeditLineIcon } from "@domoai/icons";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  Button as AriaButton,
  FileTrigger,
  Slider as AriaSlider,
  SliderThumb,
  SliderTrack,
} from "react-aria-components";
import { tv } from "../../lib/cn.ts";

/**
 * UploadMedia — Figma: Upload 页 / UploadMedia 组件集 #12906:88969
 * （state default / hover × platform web / mobile × type image / video / audio；注释「序号与时长」在 #12906:89130）。
 * 已上传素材的格子：左上角序号角标（Image 1 / Video 1 / Audio 1），视频左下角总时长。
 * - web 144：悬停（或键盘聚焦）才显示右上角 ×、右下角替换 / 编辑（xs 28）；音频格子在波形下显示「当前 / 总时长」。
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
    /** 点格子打开预览（mobile）：整格透明按钮，叠在图片上、按钮下 */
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
     */
    reveal: {
      media: "opacity-0 group-hover/media:opacity-100 group-focus-within/media:opacity-100",
      upload: "opacity-0 group-hover/upload:opacity-100 group-focus-within/upload:opacity-100",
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

/** Figma 音频波形（desktop 71 根）的高度 / 40，作为没有真实波形时的示意。 */
export const SAMPLE_WAVEFORM = [
  6, 14, 30, 28, 6, 6, 6, 10, 14, 18, 22, 28, 14, 14, 22, 30, 32, 40, 30, 20, 20, 18, 16, 22, 10,
  24, 20, 20, 10, 4, 12, 8, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
  4, 4, 4, 4, 4, 4, 8, 4, 4, 4, 4, 4, 4, 4, 4,
].map((h) => h / 40);

function resample(peaks: number[], n: number) {
  if (peaks.length === 0) return Array.from({ length: n }, () => 0);
  return Array.from({ length: n }, (_, i) => peaks[Math.floor((i * peaks.length) / n)] ?? 0);
}

/** 真实波形按根数重采样；示意波形取前 n 根（与 Figma 各尺寸的示意波形一致）。 */
function wavePeaks(waveform: number[] | undefined, n: number) {
  if (waveform) return resample(waveform, n);
  return n <= SAMPLE_WAVEFORM.length ? SAMPLE_WAVEFORM.slice(0, n) : resample(SAMPLE_WAVEFORM, n);
}

/** 秒 → mm:ss。 */
export function formatUploadTime(seconds: number) {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/**
 * 波形尺寸（根数、粗细、高度、时间文字）：
 * lg desktop 单张（364 宽，3px × 71，高 40，Code/12）；md web 格子（128 宽，3px × 26，高 40，Code/10）；
 * sm 手机单张（120 宽，2px × 42，高 28，Code/10）；xs 手机格子（97 宽，3px × 21，高 40，不显示时间，总时长在左下角）。
 */
export type AudioWaveSize = "lg" | "md" | "sm" | "xs";

const WAVE: Record<AudioWaveSize, { bars: number; bar: string; track: string; height: number; min: number; time?: string }> = {
  lg: { bars: 71, bar: "w-[3px]", track: "h-10", height: 40, min: 4, time: "typo-code-12-400" },
  md: { bars: 26, bar: "w-[3px]", track: "h-10", height: 40, min: 4, time: "typo-code-10-400" },
  sm: { bars: 42, bar: "w-0.5", track: "h-7", height: 28, min: 3, time: "typo-code-10-400" },
  xs: { bars: 21, bar: "w-[3px]", track: "h-10", height: 40, min: 4 },
};

export interface AudioWaveProps {
  src?: string;
  /** 总时长（秒），不传时读取元数据。 */
  duration?: number;
  waveform?: number[];
  size: AudioWaveSize;
  /** 点击 / 拖动波形定位并播放。手机端点格子打开预览时传 false（只展示）。默认 true。 */
  interactive?: boolean;
  /** 读到元数据时长时回调。 */
  onDuration?: (seconds: number) => void;
}

/** @internal 音频波形 + 「当前 / 总时长」。点击 / 拖动波形定位并播放。 */
export function AudioWave({ src, duration: durationProp, waveform, size, interactive = true, onDuration }: AudioWaveProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [time, setTime] = useState(0);
  const [metaDuration, setMetaDuration] = useState(0);
  const duration = durationProp ?? metaDuration;
  const w = WAVE[size];
  const peaks = useMemo(() => wavePeaks(waveform, w.bars), [waveform, w.bars]);
  const max = duration > 0 ? duration : 1;
  const progress = Math.min(1, time / max);
  const seek = (t: number) => {
    setTime(t);
    if (audioRef.current) audioRef.current.currentTime = t;
  };
  const bars = peaks.map((p, i) => (
    <span
      key={i}
      aria-hidden
      className={`shrink-0 rounded-full ${w.bar} ${i / peaks.length < progress ? "bg-foreground" : "bg-surface-tertiary"}`}
      style={{ height: Math.max(w.min, Math.round(p * w.height)) }}
    />
  ));
  const track = `relative flex w-full items-center justify-between ${w.track}`;
  return (
    <div className="flex w-full flex-col items-center gap-1">
      {src ? (
        <audio
          ref={audioRef}
          src={src}
          preload="metadata"
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            setMetaDuration(e.currentTarget.duration);
            onDuration?.(e.currentTarget.duration);
          }}
        />
      ) : null}
      {interactive ? (
        <AriaSlider
          aria-label="Seek"
          minValue={0}
          maxValue={max}
          step={0.01}
          value={Math.min(time, max)}
          onChange={seek}
          onChangeEnd={() => void audioRef.current?.play().catch(() => {})}
          className="w-full"
        >
          <SliderTrack className={`${track} cursor-pointer`}>
            {bars}
            <SliderThumb className="top-0 h-full w-px bg-foreground outline-none data-[focus-visible]:focus-ring" />
          </SliderTrack>
        </AriaSlider>
      ) : (
        <div aria-hidden className={track}>
          {bars}
          <span className="absolute top-0 h-full w-px bg-foreground" style={{ left: `${progress * 100}%` }} />
        </div>
      )}
      {w.time ? (
        <span className={w.time}>
          <span className="text-foreground">{formatUploadTime(time)}/</span>
          <span className="text-foreground-tertiary">{formatUploadTime(duration)}</span>
        </span>
      ) : null}
    </div>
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
  /** 点格子（× 以外）打开预览（mobile）。传入后音频波形只展示、不可拖动。 */
  onPreview?: () => void;
  removeLabel?: string;
  replaceLabel?: string;
  editLabel?: string;
  previewLabel?: string;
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
  /** 点格子（× 以外）打开预览（mobile）：传入后整格可点，通常打开 UploadPreview。 */
  onPreview?: () => void;
  /** 删除按钮无障碍名称，默认 "Remove"。 */
  removeLabel?: string;
  /** 替换按钮无障碍名称，默认 "Replace"。 */
  replaceLabel?: string;
  /** 编辑按钮无障碍名称，默认 "Edit"。 */
  editLabel?: string;
  /** 预览按钮无障碍名称，默认 "Preview"。 */
  previewLabel?: string;
  /** 仅用于布局。 */
  className?: string;
}

/**
 * 已上传素材的格子（图片 / 视频 / 音频）。hover 态由组件内部处理。
 *
 * @example
 * <UploadMedia src={url} label="Image 1" onRemove={remove} onReplace={replace} onEdit={edit} />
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
      onPreview={web ? undefined : onPreview}
      className={s.frame({ className })}
    />
  );
}
