"use client";

import {
  AddAssetLineIcon,
  AddAudioLineIcon,
  AddFileLineIcon,
  AddImagesLineIcon,
  AddVideoLineIcon,
  AssetsLineIcon,
  ChangeLineIcon,
  HelpFillIcon,
  ImageLineIcon,
  ImageToVideoLineIcon,
  TextToSpeechFillIcon,
  TrashLineIcon,
} from "@domoai/icons";
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  Button as AriaButton,
  DropZone,
  FileTrigger,
  Slider as AriaSlider,
  SliderThumb,
  SliderTrack,
  isFileDropItem,
  type DropZoneProps,
  type PressEvent,
} from "react-aria-components";
import { motionSpring, motionTween } from "@domoai/tokens";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { tv } from "../../lib/cn.ts";
import { Button } from "../button/button.tsx";
import { MediaTile, UploadAction, uploadActionStyles } from "./upload-media.tsx";

/**
 * Upload — Figma: Upload 页 #1545:1081 / Upload 组件集 #1545:2447
 * （media image / audio / video / r2v × state default / hover / uploading / filled × size desktop / mobile；
 *  showTutorial、actionSlot、showAssets、showIndex）。
 *
 * - 拖拽 / 点击 / 粘贴选择文件：React Aria `DropZone` + `FileTrigger`。
 * - state 不是 prop：没有文件 → default（hover / 拖入时高亮）；文件 `status: "uploading"` → uploading；否则 → filled。
 * - 受控 API：`files` + `onFilesChange`（也支持 `defaultFiles`）。组件只负责选文件、预览、删除，不做网络上传；
 *   上传进度由使用方写回 `status` / `progress`。
 */

export type UploadFileType = "image" | "video" | "audio";
export type UploadMediaKind = "image" | "video" | "audio" | "r2v";
export type UploadSize = "desktop" | "mobile";

export interface UploadFile {
  /** 唯一 ID（组件新建的文件自动生成）。 */
  id: string;
  /** 文件类型。 */
  type: UploadFileType;
  /** 预览地址（blob: 或远程 URL）。组件新建的文件为 URL.createObjectURL，删除时自动释放。 */
  url?: string;
  /** 视频封面。 */
  poster?: string;
  /** 原始文件（组件新建时带上）。 */
  file?: File;
  /** 文件名。 */
  name?: string;
  /** 上传状态：uploading 显示转圈与进度；不传视为已完成。 */
  status?: "uploading" | "done";
  /** 上传进度 0–100（uploading 时显示在文字后）。 */
  progress?: number;
  /** 角标文字，覆盖默认的 "Image 1" / "Video 1" / "Audio1"。 */
  label?: ReactNode;
  /** 音频时长（秒），不传时读取元数据。 */
  duration?: number;
  /** 音频波形峰值（0–1），不传时用示意波形。 */
  waveform?: number[];
  /** 图片 / 视频的原始宽高（px）。`fit="contain"` 时用来提前确定预览比例，不传时读取图片 / 视频元数据。 */
  width?: number;
  height?: number;
}

/** 单张图片 / 视频的预览方式：cover 1:1 裁切铺满；contain 按原比例完整显示。 */
export type UploadFit = "cover" | "contain";

export interface UploadProps {
  /** 素材类型，对应 Figma `media`（Figma 值 `Video` 在代码里统一为小写 `video`）。r2v = 参考生视频的多素材上传。默认 image。 */
  media?: UploadMediaKind;
  /** 尺寸，对应 Figma `size`：desktop 撑满父容器宽度（Figma 420 / 444px）/ mobile 136×136。默认 desktop。 */
  size?: UploadSize;
  /**
   * 单张图片 / 视频已上传后的预览方式。默认 cover。
   * - cover：1:1 裁切铺满（Figma `state=filled`），mobile 为 136×136 小格。
   * - contain：按原比例完整显示，不裁切（Figma `state=filled-landscape` / `filled-portrait`）。预览在上传区内边距以内尽量放大，
   *   角标和按钮叠在图片上；上传区撑满父容器宽度（mobile 也是），高度默认 250（可用 `height` / `aspectRatio` 覆盖）。
   * r2v 多素材网格始终 1:1，不受影响。
   */
  fit?: UploadFit;
  /** 已选文件（受控）。 */
  files?: UploadFile[];
  /** 初始文件（非受控）。 */
  defaultFiles?: UploadFile[];
  /** 文件列表变化：选择、拖入、粘贴、替换、删除都会触发。 */
  onFilesChange?: (files: UploadFile[]) => void;
  /** 允许的 MIME 类型或扩展名（如 `["image/png", ".jpg"]`、`["image/*"]`），默认按 media 推断。 */
  accept?: string[];
  /** 最多文件数。默认 r2v 50，其余 1（单文件时新选的文件会替换旧文件）。 */
  maxFiles?: number;
  /** 显示右上角 Tutorial 按钮，对应 Figma `showTutorial`。默认在传了 onTutorialPress 时显示。 */
  showTutorial?: boolean;
  /** 点击 Tutorial。`e.target` 是按钮本身，可传给 CreationTutorialPopover 的 anchor。 */
  onTutorialPress?: (e: PressEvent) => void;
  /** Tutorial 按钮文字，默认 "Tutorial"（mobile 只显示图标）。 */
  tutorialLabel?: string;
  /** 显示 Assets 按钮，对应 Figma `showAssets`。默认在传了 onAssetsPress 时显示。 */
  showAssets?: boolean;
  /** 点击 Assets（从素材库选择）。 */
  onAssetsPress?: () => void;
  /** Assets 按钮文字，默认 "Assets"。 */
  assetsLabel?: string;
  /** 空状态按钮区的额外内容，对应 Figma `actionSlot`（放在 Assets 按钮之后）。 */
  actionSlot?: ReactNode;
  /** 显示序号，对应 Figma `showIndex`：图片 / 视频角标显示 "Image 1"，音频左上角显示序号。默认 true。 */
  showIndex?: boolean;
  /** 序号（多个 Upload 并排时使用），默认 1。 */
  index?: number;
  /** 空状态文字，覆盖默认的 "Click / Paste / Drop Image" 等。 */
  title?: ReactNode;
  /** 空状态图标，覆盖默认图标。 */
  icon?: ReactNode;
  /** 上传中文字，默认 "Uploading..."。 */
  uploadingText?: string;
  /** 编辑回调（图片 / 视频右下角编辑按钮）；传入才显示。 */
  onEdit?: (file: UploadFile) => void;
  /** 加入素材库回调（音频操作栏中间按钮）；传入才显示。 */
  onAddToAssets?: (file: UploadFile) => void;
  /** 禁用（不接受选择与拖入）。 */
  isDisabled?: boolean;
  /** 上传区的无障碍名称，默认按 media 生成（如 "Upload image"）。 */
  "aria-label"?: string;
  /**
   * desktop 的高度（px），覆盖默认高度（image / audio 212、video 272、r2v 220）。
   * 生成面板里按布局使用，如 Image to Video 的 250。与 aspectRatio 二选一。`fit="contain"` 时 mobile 也生效（默认 250）。
   */
  height?: number;
  /** desktop 按宽高比撑开高度（CSS aspect-ratio，如 "1 / 1"），用于并排的方形上传区。与 height 二选一。`fit="contain"` 时 mobile 也生效。 */
  aspectRatio?: string;
  /** 仅用于布局（宽度、外边距）。 */
  className?: string;
}

export const uploadStyles = tv({
  slots: {
    base: "group/upload relative flex shrink-0 flex-col items-center justify-center rounded-xl outline-none data-[disabled]:opacity-(--disabled-opacity)",
    // 不画焦点框（白描边）：键盘聚焦时图标、标题变亮，同悬停
    picker: "absolute inset-0 cursor-pointer rounded-xl outline-none data-[disabled]:cursor-default",
    content: "pointer-events-none flex flex-col items-center gap-1",
    // Figma：默认 foreground/secondary，悬停 / 拖入时变 foreground（与标题一致）
    icon: "size-9 shrink-0 text-foreground-secondary transition-colors group-data-[drop-target]/upload:text-foreground group-has-[[data-upload-picker][data-focus-visible]]/upload:text-foreground",
    title:
      "whitespace-pre-line text-center typo-body-14-400 text-foreground-secondary transition-colors group-data-[drop-target]/upload:text-foreground group-has-[[data-upload-picker][data-focus-visible]]/upload:text-foreground",
    actions: "relative z-[1] flex items-start justify-center gap-1",
    tutorial:
      "absolute right-1 top-1 z-[1] flex h-7 cursor-pointer items-center justify-center gap-1 rounded-full text-foreground-secondary outline-none transition-colors data-[hovered]:bg-default-hover data-[hovered]:text-foreground data-[focus-visible]:focus-ring",
    spinnerBox: "flex size-10 items-center justify-center",
    index:
      "absolute left-1 top-1 flex items-center justify-center rounded-md bg-surface-inverse typo-body-14-500 text-foreground backdrop-blur-sm",
    toolbar: "absolute bottom-2 left-1/2 z-[1] flex -translate-x-1/2 items-center gap-1",
    grid: "relative grid w-full grid-cols-3 gap-1.5",
    tile: "relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-xl bg-surface-inverse",
  },
  variants: {
    size: {
      desktop: { base: "w-full", tutorial: "px-2 typo-body-12-500", index: "size-[22px]" },
      mobile: { tutorial: "w-7", index: "size-[18px]" },
    },
    /** contain：mobile 也撑满父容器宽度（Figma 351×250） */
    fit: { cover: {}, contain: { base: "w-full" } },
    /** 悬停整块时图标、标题变亮。r2v desktop 空状态不变（Figma 9777:44750 标题不变，图标改为单张悬停，见 R2vIcons） */
    hoverHighlight: {
      true: { icon: "group-hover/upload:text-foreground", title: "group-hover/upload:text-foreground" },
    },
  },
  compoundVariants: [{ size: "mobile", fit: "cover", class: { base: "size-[136px]" } }],
  defaultVariants: { fit: "cover", hoverHighlight: true },
});

/** fit="contain" 的默认上传区高度（Figma Upload state=filled-landscape / filled-portrait：250，图片最高 234） */
const CONTAIN_HEIGHT = 250;

/* ── 默认文案 / 图标 / 格式 ─────────────────────────────────────────────── */

const TYPE_NAME: Record<UploadFileType, string> = {
  image: "Image",
  video: "Video",
  audio: "Audio",
};

const DEFAULT_ACCEPT: Record<UploadMediaKind, string[]> = {
  image: ["image/*"],
  video: ["video/*"],
  audio: ["audio/*"],
  r2v: ["image/*", "video/*", "audio/*"],
};

function defaultTitle(media: UploadMediaKind, size: UploadSize, max: number) {
  if (media === "r2v")
    return size === "desktop"
      ? `Click / Paste / Drop\nImage, Video or Audio (Max ${max})`
      : "Add Files";
  const name = TYPE_NAME[media];
  return size === "desktop" ? `Click / Paste / Drop ${name}` : `Add ${name}`;
}

function DefaultIcon({ media, className }: { media: UploadMediaKind; className: string }) {
  if (media === "video") return <AddVideoLineIcon size={36} className={className} />;
  if (media === "audio") return <AddAudioLineIcon size={36} className={className} />;
  if (media === "r2v") return <AddFileLineIcon size={36} className={className} />;
  return <AddImagesLineIcon size={36} className={className} />;
}

/** Figma 音频波形（desktop 70 根）的高度 / 40，作为没有真实波形时的示意。 */
export const SAMPLE_WAVEFORM = [
  6, 14, 30, 28, 6, 6, 6, 10, 14, 18, 22, 28, 14, 14, 22, 30, 32, 40, 30, 20, 20, 18, 16, 22, 10,
  24, 20, 20, 10, 4, 12, 8, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
  4, 4, 4, 4, 4, 4, 8, 4, 4, 4, 4, 4, 4, 4, 4,
].map((h) => h / 40);

function resample(peaks: number[], n: number) {
  if (peaks.length === 0) return Array.from({ length: n }, () => 0);
  return Array.from({ length: n }, (_, i) => peaks[Math.floor((i * peaks.length) / n)] ?? 0);
}

function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function fileTypeOf(file: File): UploadFileType | null {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("video/")) return "video";
  if (file.type.startsWith("audio/")) return "audio";
  return null;
}

function matchesAccept(file: File, accept: string[]) {
  const name = file.name.toLowerCase();
  return accept.some((rule) => {
    const r = rule.trim().toLowerCase();
    if (r.startsWith(".")) return name.endsWith(r);
    if (r.endsWith("/*")) return file.type.toLowerCase().startsWith(r.slice(0, -1));
    return file.type.toLowerCase() === r;
  });
}

let idSeed = 0;
const newId = () => `upload-${Date.now().toString(36)}-${(idSeed++).toString(36)}`;

/* ── 小部件 ─────────────────────────────────────────────────────────────── */

function Spinner({
  text,
  progress,
  gapClass,
}: {
  text: string;
  progress?: number;
  gapClass: string;
}) {
  const s = uploadStyles();
  const hasProgress = typeof progress === "number";
  return (
    <div
      role="progressbar"
      aria-label={text}
      aria-valuemin={hasProgress ? 0 : undefined}
      aria-valuemax={hasProgress ? 100 : undefined}
      aria-valuenow={hasProgress ? Math.round(progress) : undefined}
      className={`flex flex-col items-center ${gapClass}`}
    >
      <span className={s.spinnerBox()}>
        <span className="domo-upload__spinner" />
      </span>
      <span className="typo-body-14-400 text-foreground-secondary">
        {text}
        {hasProgress ? ` ${Math.round(progress)}%` : ""}
      </span>
    </div>
  );
}

/* ── r2v 空状态：三张图标卡（悬停单张时放大弹跳） ───────────────────────── */

type R2vTile = "video" | "audio" | "image";

/**
 * 每张卡的中心点 x、y（相对 147.226 × 75 的图标组左上角）与边长，单位 px。
 * Figma：Web UI A018 Upload 原型（12428:177864，变体 default / icon-hover-1 / icon-hover-2 / icon-hover-3）——
 * 悬停哪张，哪张从 49.78 放大到 57.25（×1.15，图标同比放大、圆角保持 16），另外两张按原型让位；悬停空白处不变。
 */
const R2V_LAYOUT: Record<R2vTile | "none", Record<R2vTile, readonly [number, number, number]>> = {
  none: { video: [32.86, 37.56, 49.78], audio: [114.37, 37.44, 49.78], image: [73.64, 34.33, 49.78] },
  video: { video: [35.92, 37.5, 57.25], audio: [116.23, 36.19, 49.78], image: [75.51, 33.08, 49.78] },
  audio: { video: [33.02, 36.42, 49.78], audio: [109.27, 37.5, 57.25], image: [73.8, 33.19, 49.78] },
  image: { video: [32.86, 37.56, 49.78], audio: [114.37, 37.44, 49.78], image: [73.64, 34.33, 57.25] },
};

// 叠放顺序同 Figma：图片卡在最上层。旋转方向：Figma 正角度为逆时针，CSS 相反。
// 图标颜色照 Figma：视频、图片 foreground/secondary；音频第 1 根声波 secondary、其余 foreground
// 背景模糊只给最上层的图片卡（它压着另外两张，重叠处要模糊）；下面两张的背景是纯色，模糊看不出来，
// 而多张带 backdrop-filter 的卡叠在一起时，Safari / macOS 显卡合成会取错背景（图片卡上出现竖直硬边）。
const R2V_TILES: { key: R2vTile; rotate: number; icon: ReactNode; tone: string }[] = [
  { key: "video", rotate: -24, icon: <ImageToVideoLineIcon />, tone: "text-foreground-secondary" },
  { key: "audio", rotate: 24, icon: <TextToSpeechFillIcon />, tone: "text-foreground [&>svg>path:first-child]:text-foreground-secondary" },
  { key: "image", rotate: 0, icon: <ImageLineIcon />, tone: "text-foreground-secondary backdrop-blur-sm" },
];

// 原型：移入图标 → Smart Animate「Bouncy」→ 预设 bouncy 弹簧（Motion 物理弹簧，打断时保留当前速度）；
// 移出 → 原型 ease-out 250ms → 预设 normal + standard
const R2V_ENTER = motionSpring("bouncy");

/** 多素材网格的格子：新格子淡入 + 从 0.9 放大（smooth 弹簧），删掉的 fast + exit 淡出，其余格子补位。 */
const GRID_ITEM_MOTION = {
  layout: true,
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.9, transition: motionTween("fast", "exit") },
  transition: motionSpring("smooth"),
  className: "min-w-0",
} as const;
const R2V_LEAVE = motionTween("normal", "standard");

function R2vIcons({ onPress, isDisabled }: { onPress: () => void; isDisabled?: boolean }) {
  const [active, setActive] = useState<R2vTile | null>(null);
  const reduceMotion = useReducedMotion();
  const layout = R2V_LAYOUT[(!isDisabled && active) || "none"];
  const transition = reduceMotion ? { duration: 0 } : active ? R2V_ENTER : R2V_LEAVE;
  return (
    <span aria-hidden className="relative block h-[75px] w-[147.226px]">
      {R2V_TILES.map(({ key, rotate, icon, tone }) => {
        const [x, y, size] = layout[key];
        return (
          <motion.span
            key={key}
            // 叠在整块的选择按钮上面才能单独感知悬停；点击转给选择按钮
            onPointerEnter={(e) => e.pointerType !== "touch" && setActive(key)}
            onPointerLeave={() => setActive((cur) => (cur === key ? null : cur))}
            onClick={onPress}
            className={`pointer-events-auto absolute flex cursor-pointer items-center justify-center rounded-xl bg-default-hover data-[disabled]:pointer-events-none [&>svg]:size-[56.25%] ${tone}`}
            data-disabled={isDisabled || undefined}
            initial={false}
            // 用左上角定位（中心 − 半边长），不用 translate(-50%)：带背景模糊的元素有位移时，Safari 会按位移前的位置取背景
            animate={{ left: x - size / 2, top: y - size / 2, width: size, height: size }}
            transition={transition}
            style={rotate ? { rotate } : undefined}
          >
            {icon}
          </motion.span>
        );
      })}
    </span>
  );
}

/** 音频波形 + 时间。点击 / 拖动波形定位并播放。 */
function AudioPreview({
  item,
  compact,
  showTime = true,
}: {
  item: UploadFile;
  compact: boolean;
  showTime?: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [time, setTime] = useState(0);
  const [metaDuration, setMetaDuration] = useState(0);
  const duration = item.duration ?? metaDuration;
  const peaks = useMemo(
    () => resample(item.waveform ?? SAMPLE_WAVEFORM, compact ? 42 : 71),
    [item.waveform, compact],
  );
  const max = duration > 0 ? duration : 1;
  const progress = Math.min(1, time / max);
  const seek = (t: number) => {
    setTime(t);
    if (audioRef.current) audioRef.current.currentTime = t;
  };
  return (
    <div className="flex w-full flex-col items-center gap-1">
      {item.url ? (
        <audio
          ref={audioRef}
          src={item.url}
          preload="metadata"
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setMetaDuration(e.currentTarget.duration)}
        />
      ) : null}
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
        <SliderTrack
          className={`relative flex w-full cursor-pointer items-center justify-between ${compact ? "h-7" : "h-10"}`}
        >
          {peaks.map((p, i) => (
            <span
              key={i}
              aria-hidden
              className={`shrink-0 rounded-full ${compact ? "w-0.5" : "w-[3px]"} ${i / peaks.length < progress ? "bg-foreground" : "bg-surface-tertiary"}`}
              style={{ height: Math.max(compact ? 3 : 4, Math.round(p * (compact ? 28 : 40))) }}
            />
          ))}
          <SliderThumb className="top-0 h-full w-px bg-foreground outline-none data-[focus-visible]:focus-ring" />
        </SliderTrack>
      </AriaSlider>
      {showTime ? (
        <span className={compact ? "typo-code-10-400" : "typo-code-12-400"}>
          <span className="text-foreground">{formatTime(time)}/</span>
          <span className="text-foreground-tertiary">{formatTime(duration)}</span>
        </span>
      ) : null}
    </div>
  );
}

/**
 * fit="contain" 的单张预览：框贴合图片 / 视频原比例，在可用区域里尽量放大（宽、高都不超出），不留黑边；
 * 角标、删除、编辑叠在图上（离边 4）。比例优先用 UploadFile 的 width / height，否则读取元数据（读到前按 1:1）。
 * 换文件时由使用方按 id 重新挂载，比例随之重置。
 */
function ContainTile({
  item,
  label,
  alwaysShowActions,
  onRemove,
  onEdit,
}: {
  item: UploadFile;
  label: ReactNode;
  alwaysShowActions: boolean;
  onRemove: () => void;
  onEdit?: () => void;
}) {
  const [natural, setNatural] = useState<number | null>(null);
  const ratio = item.width && item.height ? item.width / item.height : (natural ?? 1);
  return (
    // 尺寸容器：子元素宽 = min(可用宽, 可用高 × 比例)，高由 aspect-ratio 推出
    <div className="flex size-full min-h-0 items-center justify-center [container-type:size]">
      <MediaTile
        type={item.type === "video" ? "video" : "image"}
        src={item.url}
        poster={item.poster}
        alt={item.name}
        label={label}
        alwaysShowActions={alwaysShowActions}
        onRemove={onRemove}
        onEdit={onEdit}
        onMediaSize={(w, h) => {
          if (w > 0 && h > 0) setNatural(w / h);
        }}
        style={{ "--upload-ratio": ratio } as CSSProperties}
        className="aspect-(--upload-ratio) w-[min(100cqw,calc(100cqh*var(--upload-ratio)))] rounded-md"
      />
    </div>
  );
}

/* ── Upload ─────────────────────────────────────────────────────────────── */

/**
 * 素材上传区：拖拽 / 点击 / 粘贴选择图片、视频、音频，显示上传中与已上传预览，可删除、替换。
 *
 * @example
 * const [files, setFiles] = useState<UploadFile[]>([]);
 * <Upload media="image" files={files} onFilesChange={setFiles} onAssetsPress={openAssets} onTutorialPress={openTutorial} />
 */
export function Upload({
  media = "image",
  size = "desktop",
  fit = "cover",
  files: filesProp,
  defaultFiles,
  onFilesChange,
  accept,
  maxFiles,
  showTutorial,
  onTutorialPress,
  tutorialLabel = "Tutorial",
  showAssets,
  onAssetsPress,
  assetsLabel = "Assets",
  actionSlot,
  showIndex = true,
  index = 1,
  title,
  icon,
  uploadingText = "Uploading...",
  onEdit,
  onAddToAssets,
  isDisabled,
  height,
  aspectRatio,
  className,
  ...rest
}: UploadProps) {
  const multi = media === "r2v";
  // r2v 网格始终 1:1；音频没有画面，fit 只影响图片 / 视频预览（上传区尺寸对所有状态生效，避免传图前后跳动）
  const contain = fit === "contain" && !multi;
  const s = uploadStyles({ size, fit: contain ? "contain" : "cover" });
  const pickerRef = useRef<HTMLButtonElement>(null);
  const desktop = size === "desktop";
  const max = maxFiles ?? (multi ? 50 : 1);
  const acceptList = accept ?? DEFAULT_ACCEPT[media];

  // 受控 / 非受控
  const [innerFiles, setInnerFiles] = useState<UploadFile[]>(defaultFiles ?? []);
  const files = filesProp ?? innerFiles;
  const filesRef = useRef(files);
  filesRef.current = files;
  const commit = useCallback(
    (next: UploadFile[]) => {
      if (filesProp === undefined) setInnerFiles(next);
      onFilesChange?.(next);
    },
    [filesProp, onFilesChange],
  );

  // 只释放组件自己创建的 blob URL，且只在删除 / 替换时释放（卸载时不释放：使用方可能还在别处展示这些文件）
  const ownedUrls = useRef(new Set<string>());
  const release = (removed: UploadFile[]) => {
    for (const f of removed) {
      if (f.url && ownedUrls.current.has(f.url)) {
        URL.revokeObjectURL(f.url);
        ownedUrls.current.delete(f.url);
      }
    }
  };

  const toItems = (list: File[]) =>
    list
      .filter((f) => fileTypeOf(f) && matchesAccept(f, acceptList))
      .map<UploadFile>((file) => {
        const url = URL.createObjectURL(file);
        ownedUrls.current.add(url);
        return { id: newId(), type: fileTypeOf(file)!, url, file, name: file.name };
      });

  const addFiles = (list: File[]) => {
    if (isDisabled || list.length === 0) return;
    const current = filesRef.current;
    if (max <= 1) {
      const [first] = toItems(list.slice(0, 1));
      if (!first) return;
      release(current);
      commit([first]);
      return;
    }
    const room = Math.max(0, max - current.length);
    const added = toItems(list).slice(0, room);
    if (added.length) commit([...current, ...added]);
  };

  const replaceFile = (target: UploadFile, list: File[]) => {
    const [next] = toItems(list.slice(0, 1));
    if (!next) return;
    release([target]);
    commit(filesRef.current.map((f) => (f.id === target.id ? next : f)));
  };

  const removeFile = (target: UploadFile) => {
    release([target]);
    commit(filesRef.current.filter((f) => f.id !== target.id));
  };

  const onDrop: DropZoneProps["onDrop"] = async (e) => {
    const items = e.items.filter(isFileDropItem);
    addFiles(await Promise.all(items.map((i) => i.getFile())));
  };

  const onPaste = (e: ClipboardEvent<HTMLDivElement>) => {
    const pasted = Array.from(e.clipboardData.files);
    if (pasted.length) {
      e.preventDefault();
      addFiles(pasted);
    }
  };

  const ariaLabel =
    rest["aria-label"] ?? (multi ? "Upload files" : `Upload ${TYPE_NAME[media].toLowerCase()}`);
  const tutorialVisible = showTutorial ?? Boolean(onTutorialPress);
  const assetsVisible = showAssets ?? Boolean(onAssetsPress);

  /** 点击选择文件：整块区域是一个透明按钮，其它内容叠在上面（不拦截点击） */
  const picker = (label: string) => (
    <FileTrigger
      acceptedFileTypes={acceptList}
      allowsMultiple={max > 1}
      onSelect={(list) => addFiles(Array.from(list ?? []))}
    >
      <AriaButton ref={pickerRef} data-upload-picker="" aria-label={label} isDisabled={isDisabled} className={s.picker()} />
    </FileTrigger>
  );

  const assetsButton = (buttonSize: "sm" | "md") =>
    assetsVisible || actionSlot ? (
      <div className={s.actions()}>
        {assetsVisible ? (
          <Button
            variant="outline"
            size={buttonSize}
            className="domo-upload__assets"
            startIcon={<AssetsLineIcon />}
            onPress={onAssetsPress}
            isDisabled={isDisabled}
          >
            {assetsLabel}
          </Button>
        ) : null}
        {actionSlot}
      </div>
    ) : null;

  const tutorial = tutorialVisible ? (
    <AriaButton
      aria-label={desktop ? undefined : tutorialLabel}
      onPress={onTutorialPress}
      className={s.tutorial()}
    >
      <HelpFillIcon size={desktop ? 14 : 16} />
      {desktop ? tutorialLabel : null}
    </AriaButton>
  ) : null;

  const labelFor = (f: UploadFile, n: number) =>
    f.label ??
    (showIndex
      ? f.type === "audio"
        ? `Audio${n}`
        : `${TYPE_NAME[f.type]} ${n}`
      : TYPE_NAME[f.type]);

  const audioToolbar = (f: UploadFile) => (
    <div className={s.toolbar()}>
      <FileTrigger
        acceptedFileTypes={acceptList}
        onSelect={(list) => replaceFile(f, Array.from(list ?? []))}
      >
        <AriaButton aria-label="Replace" className={uploadActionStyles({ tone: "plain" })}>
          <ChangeLineIcon size={18} />
        </AriaButton>
      </FileTrigger>
      {onAddToAssets ? (
        <UploadAction
          tone="plain"
          aria-label="Add to assets"
          icon={<AddAssetLineIcon size={18} />}
          onPress={() => onAddToAssets(f)}
        />
      ) : null}
      <UploadAction
        tone="plain"
        aria-label="Delete"
        icon={<TrashLineIcon size={18} />}
        onPress={() => removeFile(f)}
      />
    </div>
  );

  /* ── r2v：多素材网格 ── */
  if (multi && files.length > 0) {
    const counters: Record<UploadFileType, number> = { image: 0, video: 0, audio: 0 };
    return (
      <DropZone
        aria-label={ariaLabel}
        isDisabled={isDisabled}
        onDrop={onDrop}
        getDropOperation={() => (files.length < max ? "copy" : "cancel")}
        className={`group/upload ${s.grid()} ${className ?? ""}`}
      >
        {/* DropZone 本身不接受 onPaste；用 display: contents 的容器接住从内部按钮冒泡上来的粘贴事件 */}
        <div className="contents" onPaste={onPaste}>
          {/* 增删素材：新格子淡入放大、删掉的淡出，其余格子用 smooth 弹簧补位 */}
          <MotionConfig reducedMotion="user">
            <AnimatePresence initial={false} mode="popLayout">
              {files.map((f) => {
                const n = ++counters[f.type];
                let tile: ReactNode;
                if (f.status === "uploading") {
                  tile = (
                    <div className={s.tile()}>
                      <Spinner text={uploadingText} progress={f.progress} gapClass="gap-3" />
                    </div>
                  );
                } else if (f.type === "audio") {
                  tile = (
                    <div className={`${s.tile()} px-2`}>
                      <span className="domo-upload__chip absolute left-1 top-1">{labelFor(f, n)}</span>
                      {f.duration != null ? (
                        <span className="absolute right-1 top-1 flex h-[18px] items-center rounded-full bg-extended-black-hover px-1 typo-body-10-500 text-extended-black-foreground backdrop-blur-lg">
                          {formatTime(f.duration)}
                        </span>
                      ) : null}
                      <div className="w-full">
                        <AudioPreview item={f} compact showTime={false} />
                      </div>
                      {audioToolbar(f)}
                    </div>
                  );
                } else {
                  tile = (
                    <MediaTile
                      type={f.type}
                      src={f.url}
                      poster={f.poster}
                      alt={f.name}
                      label={labelFor(f, n)}
                      alwaysShowActions={!desktop}
                      onRemove={() => removeFile(f)}
                      onEdit={onEdit ? () => onEdit(f) : undefined}
                      className="aspect-square w-full rounded-xl"
                    />
                  );
                }
                return (
                  <motion.div key={f.id} {...GRID_ITEM_MOTION}>
                    {tile}
                  </motion.div>
                );
              })}
              {files.length < max ? (
                <motion.div key="__add" {...GRID_ITEM_MOTION}>
                  <div className={`${s.tile()} gap-3 px-2`}>
                    {picker(ariaLabel)}
                    <div className={s.content()}>
                      {icon ?? <AddFileLineIcon size={36} className={s.icon()} />}
                      <span className={s.title()}>Add Files</span>
                    </div>
                    {assetsButton("md")}
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </MotionConfig>
        </div>
      </DropZone>
    );
  }

  /* ── 单文件 / r2v 空状态 ── */
  const item = multi ? undefined : files[0];
  const state = !item ? "default" : item.status === "uploading" ? "uploading" : "filled";

  // Figma：image / audio 420×212，video 444×272，r2v 444×220；fit="contain" 默认高 250（mobile 也撑满宽度）
  const customHeight = height ?? (contain && aspectRatio == null ? CONTAIN_HEIGHT : undefined);
  const hasCustomSize = (desktop || contain) && (customHeight != null || aspectRatio != null);
  const desktopHeight = hasCustomSize
    ? ""
    : media === "video"
      ? "h-[272px]"
      : media === "r2v"
        ? "h-[220px]"
        : "h-[212px]";
  const sizeStyle = hasCustomSize ? { height: customHeight, aspectRatio } : undefined;
  const layout = desktop
    ? `${desktopHeight} ${state === "filled" ? (item?.type === "audio" ? "gap-2 px-10" : "p-2") : media === "r2v" ? "gap-2 p-2" : state === "uploading" ? "gap-1 px-8" : "gap-3 px-8"}`
    : `${state === "filled" ? (item?.type === "audio" ? "gap-2 px-2" : contain ? "p-2" : "") : "gap-3 px-1"}`;
  // mobile 的已上传图片 / 视频（cover）：整块就是缩略图，不需要底色；contain 的图不铺满，保留底色
  const surface =
    !desktop && !contain && state === "filled" && item?.type !== "audio" ? "" : "bg-surface-inverse";

  return (
    <DropZone
      aria-label={ariaLabel}
      isDisabled={isDisabled}
      onDrop={onDrop}
      getDropOperation={() => "copy"}
      className={s.base({ className: `${layout} ${surface} ${className ?? ""}` })}
      style={sizeStyle}
    >
      <div className="contents" onPaste={onPaste}>
        {state === "default" ? (
          <>
            {picker(ariaLabel)}
            <div className={s.content()}>
              {media === "r2v" && desktop ? (
                <R2vIcons onPress={() => pickerRef.current?.click()} isDisabled={isDisabled} />
              ) : (
                (icon ?? <DefaultIcon media={media} className={s.icon()} />)
              )}
              <span className={media === "r2v" && desktop ? uploadStyles({ size, hoverHighlight: false }).title() : s.title()}>
                {title ?? defaultTitle(media, size, max)}
              </span>
            </div>
            {assetsButton(desktop ? "md" : "sm")}
            {tutorial}
          </>
        ) : null}

        {state === "uploading" && item ? (
          <Spinner
            text={uploadingText}
            progress={item.progress}
            gapClass={desktop ? "gap-1" : "gap-3"}
          />
        ) : null}

        {state === "filled" && item && item.type !== "audio" && contain ? (
          <ContainTile
            key={item.id}
            item={item}
            label={labelFor(item, index)}
            alwaysShowActions={!desktop}
            onRemove={() => removeFile(item)}
            onEdit={onEdit ? () => onEdit(item) : undefined}
          />
        ) : null}

        {state === "filled" && item && item.type !== "audio" && !contain ? (
          <MediaTile
            type={item.type}
            src={item.url}
            poster={item.poster}
            alt={item.name}
            label={labelFor(item, index)}
            alwaysShowActions={!desktop}
            onRemove={() => removeFile(item)}
            onEdit={onEdit ? () => onEdit(item) : undefined}
            className={
              desktop
                ? sizeStyle
                  ? "aspect-square h-full rounded-md" // 自定义高度 / 宽高比：缩略图占满可用高度（如生成面板里 250 高 → 234）
                  : media === "video"
                    ? "size-64 rounded-md"
                    : "size-[196px] rounded-md"
                : "size-full rounded-xl"
            }
          />
        ) : null}

        {state === "filled" && item && item.type === "audio" ? (
          <>
            {showIndex ? <span className={s.index()}>{index}</span> : null}
            <AudioPreview item={item} compact={!desktop} />
            {audioToolbar(item)}
          </>
        ) : null}
      </div>
    </DropZone>
  );
}
