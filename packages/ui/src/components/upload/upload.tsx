"use client";

import {
  AddAudioLineIcon,
  AddFileLineIcon,
  AddImagesLineIcon,
  AddVideoLineIcon,
  AssetsLineIcon,
  CloseSmallLineIcon,
  HelpFillIcon,
  ImageLineIcon,
  ImageToVideoLineIcon,
  TextToSpeechFillIcon,
  UploadLineIcon,
  VoiceLineIcon,
  WaveformLineIcon,
} from "@domoai/icons";
import {
  useCallback,
  useImperativeHandle,
  useRef,
  useState,
  type ClipboardEvent,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from "react";
import {
  Button as AriaButton,
  DropZone,
  isFileDropItem,
  type DropZoneProps,
  type PressEvent,
} from "react-aria-components";
import { motionSpring, motionTween } from "@domoai/tokens";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { tv } from "../../lib/cn.ts";
import { Dropdown, DropdownItem, DropdownMenu } from "../dropdown/dropdown.tsx";
import { Spinner } from "../spinner/spinner.tsx";
import { AudioWave, MediaTile, UploadAction, UploadReplaceAction } from "./upload-media.tsx";

export { SAMPLE_WAVEFORM } from "./upload-media.tsx";

/**
 * Upload — Figma: Upload 页 #1545:1081 / Upload 组件集 #1545:2447
 * （media image / video / audio / r2v × state default / hover / menu-open / uploading / filled / filled-landscape /
 *  filled-portrait / filled-hover × size desktop / mobile；showTutorial、showDescription + description、actionSlot）。
 * 规则见组件集上的 3 条注释：「上传入口」（menu-open desktop）、「已上传」（image filled-hover desktop）、「上传区文案」（image default desktop）。
 *
 * - 拖拽 / 粘贴直接上传：React Aria `DropZone`。
 * - 点击：desktop 在点击位置弹出菜单（Upload files 打开系统文件选择、Choose from assets，音频另有 Record audio / Text to speech）；
 *   mobile 调 `onMobileAddPress`（使用方决定打开资产面板还是系统文件选择）。上传区不放 Assets 按钮。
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
  /** 角标文字，覆盖默认的 "Image 1" / "Video 1" / "Audio 1"。 */
  label?: ReactNode;
  /** 视频 / 音频时长（秒），不传时读取元数据。视频显示在左下角，音频显示在波形下。 */
  duration?: number;
  /** 音频波形峰值（0–1），不传时用示意波形。 */
  waveform?: number[];
  /** 图片 / 视频的原始宽高（px）。`fit="contain"` 时用来提前确定预览比例，不传时读取图片 / 视频元数据。 */
  width?: number;
  height?: number;
}

/** 单张图片 / 视频的预览方式：cover 1:1 裁切铺满；contain 按原比例完整显示。 */
export type UploadFit = "cover" | "contain";

/** desktop 上传入口菜单的文字（Figma UploadMenu）。 */
export interface UploadMenuLabels {
  /** 默认 "Upload files"。 */
  upload?: string;
  /** 默认 "Choose from assets"。 */
  assets?: string;
  /** 默认 "Record audio"。 */
  record?: string;
  /** 默认 "Text to speech"。 */
  tts?: string;
}

/** `onMobileAddPress` 收到的操作。 */
export interface UploadAddActions {
  /** 打开系统文件选择（选中的文件按 accept / maxFiles 加进上传区）。需要在用户点击的回调里同步调用。 */
  openFilePicker: () => void;
}

export interface UploadProps {
  /** 素材类型，对应 Figma `media`（Figma 值 `Video` 在代码里统一为小写 `video`）。r2v = 参考生视频的多素材上传。默认 image。 */
  media?: UploadMediaKind;
  /** 尺寸，对应 Figma `size`：desktop 撑满父容器宽度、高 218（Figma 444×218）/ mobile 136×136。默认 desktop。 */
  size?: UploadSize;
  /**
   * 单张图片 / 视频已上传后的预览方式。默认 cover。
   * - cover：1:1 裁切铺满（Figma `state=filled`）：desktop 202 正方形预览，mobile 整格 136×136。
   * - contain：按原比例完整显示，不裁切（Figma `state=filled-landscape` / `filled-portrait`），用在要看清整张图的地方（如图生视频首帧）。
   *   预览在上传区内边距以内尽量放大，按钮叠在图片上；mobile 也撑满父容器宽度，高 218（可用 `height` / `aspectRatio` 覆盖）。
   * 多素材网格始终 1:1，不受影响。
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
  /**
   * 最多文件数。默认 r2v 50，其余 1（单文件时新选的文件会替换旧文件）。
   * 大于 1 时有文件后变成 3 列网格（Omni Reference、I2V-Seedance、Image Editing 共用），没到上限时最后一格是添加格。
   */
  maxFiles?: number;
  /** 显示右上角 Tutorial 按钮，对应 Figma `showTutorial`。默认在传了 onTutorialPress 时显示。 */
  showTutorial?: boolean;
  /** 点击 Tutorial（不会弹出上传菜单）。`e.target` 是按钮本身，可传给 CreationTutorialPopover 的 anchor。 */
  onTutorialPress?: (e: PressEvent) => void;
  /** Tutorial 按钮文字，默认 "Tutorial"（mobile 只显示图标）。 */
  tutorialLabel?: string;
  /**
   * desktop 上传菜单的「Choose from assets」：传入才显示，点击打开资产弹窗。
   * 菜单只有「Upload files」一项时不弹菜单，点击直接打开系统文件选择。
   */
  onChooseFromAssets?: () => void;
  /** desktop 上传菜单的「Record audio」（音频上传区用）：传入才显示。 */
  onRecordAudio?: () => void;
  /** desktop 上传菜单的「Text to speech」（音频上传区用）：传入才显示。 */
  onTextToSpeech?: () => void;
  /** desktop 上传菜单的文字。 */
  menuLabels?: UploadMenuLabels;
  /**
   * mobile：点上传区或添加格时调用（不弹菜单、不自己打开系统文件选择）。使用方打开资产面板（默认 Uploads 页签），
   * 或在用户还没有任何素材时同步调用 `openFilePicker()` 直接打开系统文件选择；资产面板底部的 Upload 也可以调用它。
   * 不传时点击直接打开系统文件选择。
   */
  onMobileAddPress?: (actions: UploadAddActions) => void;
  /**
   * mobile：点已上传的素材（× 以外的位置）时调用，通常打开 UploadPreview（替换、编辑、删除都在预览里）。
   * 传入后手机端音频波形只展示、不可拖动。
   */
  onPreview?: (file: UploadFile) => void;
  /**
   * @deprecated 上传区不再放 Assets 按钮（Figma「上传入口」：两端上传区都不放）。传了也不显示；
   * desktop 改用 `onChooseFromAssets`（上传菜单项），mobile 改用 `onMobileAddPress`。
   */
  showAssets?: boolean;
  /** @deprecated 同 `showAssets`，不再显示 Assets 按钮。desktop 用 `onChooseFromAssets`，mobile 用 `onMobileAddPress`。 */
  onAssetsPress?: () => void;
  /** @deprecated 同 `showAssets`，不再显示 Assets 按钮。 */
  assetsLabel?: string;
  /** 空状态内容下方的额外内容，对应 Figma `actionSlot`（默认隐藏）。 */
  actionSlot?: ReactNode;
  /**
   * 显示序号角标（Image 1 / Video 1 / Audio 1）。默认只在能传多个素材时显示（maxFiles > 1，用于提示词 @ 引用和排序）；
   * 只能传 1 个的上传区不显示。
   */
  showIndex?: boolean;
  /** 单文件上传区显示序号（`showIndex`）时的序号，默认 1。 */
  index?: number;
  /** 空状态标题，覆盖默认的 "Click / Paste / Drop Image"（mobile "Add Image"）等，写法见 Figma「上传区文案」。 */
  title?: ReactNode;
  /** 标题下的限制说明（Figma `showDescription` + `description`），如 "(3–30s)"、"Max 9"，跟所选模型走。传入才显示。 */
  description?: ReactNode;
  /** 空状态图标，覆盖默认图标。 */
  icon?: ReactNode;
  /** 多素材网格添加格的文字，默认 r2v "Add Files"、image "Add Images"、video "Add Videos"、audio "Add Audio"。 */
  addLabel?: ReactNode;
  /** 上传中文字，默认 "Uploading..."。 */
  uploadingText?: string;
  /** 编辑回调（desktop 悬停时图片 / 视频右下角编辑按钮）；传入才显示。mobile 的编辑在 UploadPreview 里。 */
  onEdit?: (file: UploadFile) => void;
  /** @deprecated Figma 已去掉音频的「加入资产」按钮（「已上传」注释：不提供「加入资产」）。传了也不显示。 */
  onAddToAssets?: (file: UploadFile) => void;
  /** 禁用（不接受选择与拖入）。 */
  isDisabled?: boolean;
  /** 上传区的无障碍名称，默认按 media 生成（如 "Upload image"）。 */
  "aria-label"?: string;
  /**
   * desktop 的高度（px），覆盖默认的 218。生成面板里按布局使用（如 Frames 的 221）。与 aspectRatio 二选一。
   * mobile 传了也生效，同时撑满父容器宽度（创作面板 351×172）；`fit="contain"` 时 mobile 默认 218。
   */
  height?: number;
  /** desktop 按宽高比撑开高度（CSS aspect-ratio，如 "1 / 1"），用于并排的方形上传区（两张并排各 218×218）。与 height 二选一。mobile 传了也生效。 */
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
    // Figma Description：Body/14-400 foreground/tertiary，在标题下（Content 间距 4）
    description: "whitespace-pre-line text-center typo-body-14-400 text-foreground-tertiary",
    actions: "relative z-[1] flex items-start justify-center gap-1",
    tutorial:
      "absolute right-1 top-1 z-[1] flex h-7 cursor-pointer items-center justify-center gap-1 rounded-full text-foreground-secondary outline-none transition-colors data-[hovered]:bg-default-hover data-[hovered]:text-foreground data-[focus-visible]:focus-ring",
    spinnerBox: "flex size-10 items-center justify-center",
    grid: "relative grid w-full grid-cols-3 gap-1.5",
    tile: "relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-xl bg-surface-inverse",
  },
  variants: {
    size: {
      desktop: { base: "w-full", tutorial: "px-2 typo-body-12-500" },
      mobile: { tutorial: "w-7" },
    },
    /** contain：mobile 也撑满父容器宽度（Figma 351×218） */
    fit: { cover: {}, contain: { base: "w-full" } },
    /** 悬停整块时图标、标题变亮。r2v desktop 空状态不变（Figma 9777:44750 标题不变，图标改为单张悬停，见 R2vIcons） */
    hoverHighlight: {
      true: { icon: "group-hover/upload:text-foreground", title: "group-hover/upload:text-foreground" },
    },
  },
  compoundVariants: [{ size: "mobile", fit: "cover", class: { base: "size-[136px]" } }],
  defaultVariants: { fit: "cover", hoverHighlight: true },
});

/** desktop 默认高度、fit="contain" 的 mobile 默认高度（Figma 444×218 / 351×218，预览最高 202）。 */
const CARD_HEIGHT = 218;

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

const ADD_LABEL: Record<UploadMediaKind, string> = {
  image: "Add Images",
  video: "Add Videos",
  audio: "Add Audio",
  r2v: "Add Files",
};

/** 「上传区文案」：Web「Click / Paste / Drop + 素材名」，手机「Add + 素材名」；Omni Reference 两行（Max N），手机 "Add Files"。 */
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

/** @internal 按文件类型推断的默认 accept（UploadPreview 的替换也用）。 */
export const ACCEPT_BY_TYPE: Record<UploadFileType, string[]> = {
  image: ["image/*"],
  video: ["video/*"],
  audio: ["audio/*"],
};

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

/**
 * 用系统文件选择得到的 File 新建一个 UploadFile（blob 预览地址，类型不是图片 / 视频 / 音频时返回 null）。
 * Upload 内部新建的文件删除时自动释放 blob URL；用这个函数自己新建的（如 UploadPreview 替换）由使用方负责释放。
 */
export function createUploadFile(file: File): UploadFile | null {
  const type = fileTypeOf(file);
  if (!type) return null;
  return { id: newId(), type, url: URL.createObjectURL(file), file, name: file.name };
}

/* ── 小部件 ─────────────────────────────────────────────────────────────── */

/** 上传中的转圈：40×40 的 SpinnerBox 里一个 Spinner lg（Figma SpinnerBox → Spinner size=lg）。 */
function SpinnerBox() {
  return (
    <span className={uploadStyles().spinnerBox()}>
      <Spinner size="lg" aria-label="Uploading" />
    </span>
  );
}

/** 上传中：转圈 + 「Uploading... 45%」。 */
function UploadingStatus({
  text,
  progress,
  gapClass,
}: {
  text: string;
  progress?: number;
  gapClass: string;
}) {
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
      <SpinnerBox />
      <span className="text-center typo-body-14-400 text-foreground-secondary">
        {text}
        {hasProgress ? ` ${Math.round(progress)}%` : ""}
      </span>
    </div>
  );
}

/* ── 上传入口：整块透明按钮 + desktop 在点击位置弹出的菜单 ─────────────── */

interface UploadMenuItem {
  id: string;
  title: string;
  icon: ReactNode;
}

interface PickerControl {
  /** 在视口坐标（clientX / clientY）处打开菜单；没有菜单时等同点击。 */
  openAt: (clientX: number, clientY: number) => void;
}

/**
 * 上传区的点击入口：整块区域是一个透明按钮，其它内容叠在上面（不拦截点击）。
 * 有菜单时它是菜单的触发器（键盘、读屏、关闭后焦点都落在它上面），菜单贴着点击点弹出（Figma UploadMenu，宽 200）；
 * 键盘打开时从区域中心弹出。
 */
function UploadPicker({
  label,
  isDisabled,
  className,
  menu,
  onMenuAction,
  onPress,
  controlRef,
}: {
  label: string;
  isDisabled?: boolean;
  className: string;
  menu: UploadMenuItem[] | null;
  onMenuAction: (id: string) => void;
  onPress: () => void;
  controlRef?: Ref<PickerControl>;
}) {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);

  useImperativeHandle(
    controlRef,
    () => ({
      openAt(clientX, clientY) {
        if (isDisabled) return;
        if (!menu) {
          onPress();
          return;
        }
        const host = (anchorRef.current?.offsetParent as HTMLElement | null)?.getBoundingClientRect();
        setPoint(host ? { x: clientX - host.left, y: clientY - host.top } : null);
        setOpen(true);
      },
    }),
    [isDisabled, menu, onPress],
  );

  if (!menu)
    return (
      <AriaButton
        data-upload-picker=""
        aria-label={label}
        isDisabled={isDisabled}
        onPress={onPress}
        className={className}
      />
    );

  return (
    <>
      <span
        ref={anchorRef}
        aria-hidden
        className="pointer-events-none absolute size-0"
        style={point ? { left: point.x, top: point.y } : { left: "50%", top: "50%" }}
      />
      <Dropdown isOpen={open} onOpenChange={setOpen}>
        <AriaButton
          data-upload-picker=""
          aria-label={label}
          isDisabled={isDisabled}
          // 点击位置（相对整块区域）；键盘 / 程序触发时从中心弹出
          onPressStart={(e) =>
            setPoint(e.pointerType === "keyboard" || e.pointerType === "virtual" ? null : { x: e.x, y: e.y })
          }
          className={className}
        />
        <DropdownMenu
          aria-label={label}
          triggerRef={anchorRef}
          placement="bottom start"
          offset={4}
          className="domo-upload__menu"
          onAction={(key) => onMenuAction(String(key))}
        >
          {menu.map((item) => (
            <DropdownItem key={item.id} id={item.id} title={item.title} startContent={item.icon} />
          ))}
        </DropdownMenu>
      </Dropdown>
    </>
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

function R2vIcons({ onPress, isDisabled }: { onPress: (e: MouseEvent) => void; isDisabled?: boolean }) {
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
            // 叠在整块的选择按钮上面才能单独感知悬停；点击转给上传入口（在点击位置弹出菜单）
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

/**
 * fit="contain" 的单张预览：框贴合图片 / 视频原比例，在可用区域里尽量放大（宽、高都不超出），不留黑边；
 * 按钮叠在图上（离边 4）。比例优先用 UploadFile 的 width / height，否则读取元数据（读到前按 1:1）。
 * 换文件时由使用方按 id 重新挂载，比例随之重置。
 */
function ContainTile({
  item,
  label,
  desktop,
  onRemove,
  onEdit,
  onPreview,
}: {
  item: UploadFile;
  label: ReactNode;
  desktop: boolean;
  onRemove: () => void;
  onEdit?: () => void;
  onPreview?: () => void;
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
        duration={item.duration}
        reveal={desktop ? "upload" : "always"}
        actionSize="sm"
        onRemove={onRemove}
        onEdit={desktop ? onEdit : undefined}
        onPreview={desktop ? undefined : onPreview}
        onMediaSize={(w, h) => {
          if (w > 0 && h > 0) setNatural(w / h);
        }}
        style={{ "--upload-ratio": ratio } as CSSProperties}
        className="aspect-(--upload-ratio) w-[min(100cqw,calc(100cqh*var(--upload-ratio)))] rounded-lg"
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
 * <Upload media="image" files={files} onFilesChange={setFiles} onChooseFromAssets={openAssets} onTutorialPress={openTutorial} />
 * <Upload media="image" size="mobile" files={files} onFilesChange={setFiles} onMobileAddPress={openAssetsPanel} onPreview={openPreview} />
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
  onChooseFromAssets,
  onRecordAudio,
  onTextToSpeech,
  menuLabels,
  onMobileAddPress,
  onPreview,
  // 已弃用，不再显示（见 JSDoc）
  showAssets: _showAssets,
  onAssetsPress: _onAssetsPress,
  assetsLabel: _assetsLabel,
  onAddToAssets: _onAddToAssets,
  actionSlot,
  showIndex,
  index = 1,
  title,
  description,
  icon,
  addLabel,
  uploadingText = "Uploading...",
  onEdit,
  isDisabled,
  height,
  aspectRatio,
  className,
  ...rest
}: UploadProps) {
  const max = maxFiles ?? (media === "r2v" ? 50 : 1);
  const multi = max > 1;
  // 网格始终 1:1；音频没有画面，fit 只影响图片 / 视频预览（上传区尺寸对所有状态生效，避免传图前后跳动）
  const contain = fit === "contain" && !multi;
  // mobile 默认 136×136；传了 height / aspectRatio（创作面板里 351×172、并排 1:1）时撑满父容器宽度
  const wide = contain || (size === "mobile" && (height != null || aspectRatio != null));
  const s = uploadStyles({ size, fit: wide ? "contain" : "cover" });
  const pickerControl = useRef<PickerControl>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const desktop = size === "desktop";
  const acceptList = accept ?? DEFAULT_ACCEPT[media];
  const indexVisible = showIndex ?? multi;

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
      .filter((f) => matchesAccept(f, acceptList))
      .map((f) => createUploadFile(f))
      .filter((f): f is UploadFile => f !== null)
      .map((f) => {
        if (f.url) ownedUrls.current.add(f.url);
        return f;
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
    const added = toItems(list.slice(0, room));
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
    rest["aria-label"] ?? (media === "r2v" ? "Upload files" : `Upload ${TYPE_NAME[media].toLowerCase()}`);
  const tutorialVisible = showTutorial ?? Boolean(onTutorialPress);

  /* ── 上传入口 ── */

  const openFilePicker = () => {
    if (!isDisabled) inputRef.current?.click();
  };
  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      hidden
      tabIndex={-1}
      aria-hidden
      accept={acceptList.join(",")}
      multiple={max > 1}
      onChange={(e) => {
        const list = Array.from(e.currentTarget.files ?? []);
        e.currentTarget.value = "";
        addFiles(list);
      }}
    />
  );

  const menuText = {
    upload: "Upload files",
    assets: "Choose from assets",
    record: "Record audio",
    tts: "Text to speech",
    ...menuLabels,
  };
  const menuItems: UploadMenuItem[] = desktop
    ? [
        { id: "upload", title: menuText.upload, icon: <UploadLineIcon /> },
        ...(onChooseFromAssets ? [{ id: "assets", title: menuText.assets, icon: <AssetsLineIcon /> }] : []),
        ...(onRecordAudio ? [{ id: "record", title: menuText.record, icon: <VoiceLineIcon /> }] : []),
        ...(onTextToSpeech ? [{ id: "tts", title: menuText.tts, icon: <WaveformLineIcon /> }] : []),
      ]
    : [];
  // 只有「Upload files」一项时不弹菜单，直接打开系统文件选择
  const menu = menuItems.length > 1 ? menuItems : null;
  const onMenuAction = (id: string) => {
    if (id === "upload") openFilePicker();
    else if (id === "assets") onChooseFromAssets?.();
    else if (id === "record") onRecordAudio?.();
    else if (id === "tts") onTextToSpeech?.();
  };
  const onPickerPress = () => {
    if (!desktop && onMobileAddPress) onMobileAddPress({ openFilePicker });
    else openFilePicker();
  };
  const picker = (label: string, withControl = false) => (
    <UploadPicker
      label={label}
      isDisabled={isDisabled}
      className={s.picker()}
      menu={menu}
      onMenuAction={onMenuAction}
      onPress={onPickerPress}
      controlRef={withControl ? pickerControl : undefined}
    />
  );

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
    f.label ?? (indexVisible ? `${TYPE_NAME[f.type]} ${n}` : undefined);

  /* ── 多素材网格（maxFiles > 1，有文件后）：固定 3 列，按上传顺序编号，没到上限时最后一格是添加格 ── */
  if (multi && files.length > 0) {
    const counters: Record<UploadFileType, number> = { image: 0, video: 0, audio: 0 };
    return (
      <DropZone
        aria-label={ariaLabel}
        isDisabled={isDisabled}
        onDrop={onDrop}
        getDropOperation={() => (files.length < max ? "copy" : "cancel")}
        className={`group/upload ${s.grid()} ${className ?? ""}`}
        // CreationPanelSplit 按这个网格的行数决定露出几行
        data-upload-grid=""
      >
        {/* DropZone 本身不接受 onPaste；用 display: contents 的容器接住从内部按钮冒泡上来的粘贴事件 */}
        <div className="contents" onPaste={onPaste}>
          {fileInput}
          {/* 增删素材：新格子淡入放大、删掉的淡出，其余格子用 smooth 弹簧补位 */}
          <MotionConfig reducedMotion="user">
            <AnimatePresence initial={false} mode="popLayout">
              {files.map((f) => {
                const n = ++counters[f.type];
                const tile =
                  f.status === "uploading" ? (
                    // Figma UploadingTile：desktop 间距 4、左右 32；mobile 间距 12、左右 4
                    <div className={`${s.tile()} ${desktop ? "gap-1 px-8" : "gap-3 px-1"}`}>
                      <UploadingStatus text={uploadingText} progress={f.progress} gapClass={desktop ? "gap-1" : "gap-3"} />
                    </div>
                  ) : (
                    // Figma UploadMedia：web 悬停显示 ×、替换 / 编辑（xs 28）；mobile 只常显 ×（sm 32），点格子预览
                    <MediaTile
                      type={f.type}
                      src={f.url}
                      poster={f.poster}
                      alt={f.name}
                      label={labelFor(f, n)}
                      duration={f.duration}
                      waveform={f.waveform}
                      reveal={desktop ? "media" : "always"}
                      actionSize={desktop ? "xs" : "sm"}
                      wave={desktop ? "md" : "xs"}
                      onRemove={() => removeFile(f)}
                      onReplace={desktop ? (file) => replaceFile(f, [file]) : undefined}
                      replaceAccept={acceptList}
                      onEdit={desktop && onEdit ? () => onEdit(f) : undefined}
                      onPreview={!desktop && onPreview ? () => onPreview(f) : undefined}
                      className="aspect-square w-full rounded-xl"
                    />
                  );
                return (
                  <motion.div key={f.id} {...GRID_ITEM_MOTION}>
                    {tile}
                  </motion.div>
                );
              })}
              {files.length < max ? (
                <motion.div key="__add" {...GRID_ITEM_MOTION}>
                  {/* Figma AddFilesTile：图标 + 文字（两端都显示文字），desktop 左右 8、mobile 左右 4 */}
                  <div className={`${s.tile()} gap-3 ${desktop ? "px-2" : "px-1"}`}>
                    {picker(ariaLabel)}
                    <div className={s.content()}>
                      {icon ?? <DefaultIcon media={media} className={s.icon()} />}
                      <span className={s.title()}>{addLabel ?? ADD_LABEL[media]}</span>
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </MotionConfig>
        </div>
      </DropZone>
    );
  }

  /* ── 单文件 / 多素材空状态 ── */
  const item = multi ? undefined : files[0];
  const state = !item ? "default" : item.status === "uploading" ? "uploading" : "filled";

  // Figma：desktop 444×218（两张并排各 218×218，用 aspectRatio="1 / 1"）；fit="contain" 的 mobile 撑满宽度、高 218
  const customHeight = height ?? (contain && !desktop && aspectRatio == null ? CARD_HEIGHT : undefined);
  const hasCustomSize = (desktop || wide) && (customHeight != null || aspectRatio != null);
  const sizeStyle = hasCustomSize ? { height: customHeight, aspectRatio } : undefined;
  const layout = desktop
    ? `${hasCustomSize ? "" : "h-[218px]"} ${state === "filled" ? (item?.type === "audio" ? "gap-2 px-10" : "p-2") : media === "r2v" && state === "default" ? "gap-2 p-2" : state === "uploading" ? "gap-1 px-8" : "gap-3 px-8"}`
    : `${state === "filled" ? (item?.type === "audio" ? "gap-2 px-2" : contain ? "p-2" : "") : "gap-3 px-1"}`;
  // mobile 的已上传图片 / 视频（cover）：整块就是缩略图，不需要底色；contain 的图不铺满，保留底色
  const surface =
    !desktop && !contain && state === "filled" && item?.type !== "audio" ? "" : "bg-surface-inverse";
  const label = item ? labelFor(item, index) : undefined;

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
        {fileInput}
        {state === "default" ? (
          <>
            {picker(ariaLabel, true)}
            <div className={s.content()}>
              {media === "r2v" && (desktop || wide) ? (
                <R2vIcons
                  onPress={(e) => pickerControl.current?.openAt(e.clientX, e.clientY)}
                  isDisabled={isDisabled}
                />
              ) : (
                (icon ?? <DefaultIcon media={media} className={s.icon()} />)
              )}
              <span className={media === "r2v" && desktop ? uploadStyles({ size, hoverHighlight: false }).title() : s.title()}>
                {title ?? defaultTitle(media, size, max)}
              </span>
              {description != null ? <span className={s.description()}>{description}</span> : null}
            </div>
            {actionSlot ? <div className={s.actions()}>{actionSlot}</div> : null}
            {tutorial}
          </>
        ) : null}

        {state === "uploading" && item ? (
          <UploadingStatus text={uploadingText} progress={item.progress} gapClass={desktop ? "gap-1" : "gap-3"} />
        ) : null}

        {state === "filled" && item && item.type !== "audio" && contain ? (
          <ContainTile
            key={item.id}
            item={item}
            label={label}
            desktop={desktop}
            onRemove={() => removeFile(item)}
            onEdit={onEdit ? () => onEdit(item) : undefined}
            onPreview={onPreview ? () => onPreview(item) : undefined}
          />
        ) : null}

        {state === "filled" && item && item.type !== "audio" && !contain ? (
          // desktop：202 正方形预览（radius lg），悬停整块显示 × 和编辑（sm 32）；mobile：整格 136，只常显 ×（xs 28），点格子预览
          <MediaTile
            type={item.type}
            src={item.url}
            poster={item.poster}
            alt={item.name}
            label={label}
            duration={item.duration}
            reveal={desktop ? "upload" : "always"}
            actionSize={desktop ? "sm" : "xs"}
            onRemove={() => removeFile(item)}
            onEdit={desktop && onEdit ? () => onEdit(item) : undefined}
            onPreview={!desktop && onPreview ? () => onPreview(item) : undefined}
            className={desktop ? "aspect-square h-full rounded-lg" : "size-full rounded-xl"}
          />
        ) : null}

        {state === "filled" && item && item.type === "audio" ? (
          // 音频与图片 / 视频一致：右上角 ×、右下角替换（desktop 离边 12、悬停显示，sm 32）；mobile 只常显 ×（离边 4，xs 28），点整块预览
          <>
            {!desktop && onPreview ? (
              <AriaButton
                aria-label="Preview"
                onPress={() => onPreview(item)}
                className="absolute inset-0 cursor-pointer rounded-xl outline-none data-[focus-visible]:focus-ring"
              />
            ) : null}
            {label != null ? (
              <span className={`domo-upload__chip pointer-events-none absolute ${desktop ? "left-3 top-3" : "left-1 top-1"}`}>{label}</span>
            ) : null}
            <AudioWave
              src={item.url}
              duration={item.duration}
              waveform={item.waveform}
              size={desktop ? "lg" : "sm"}
              interactive={desktop || !onPreview}
            />
            <UploadAction
              aria-label="Remove"
              icon={(n) => <CloseSmallLineIcon size={n} />}
              onPress={() => removeFile(item)}
              size={desktop ? "sm" : "xs"}
              reveal={desktop ? "upload" : "always"}
              className={desktop ? "absolute right-3 top-3" : "absolute right-1 top-1"}
            />
            {desktop ? (
              <UploadReplaceAction
                accept={acceptList}
                onReplace={(file) => replaceFile(item, [file])}
                size="sm"
                reveal="upload"
                className="absolute bottom-3 right-3"
              />
            ) : null}
          </>
        ) : null}
      </div>
    </DropZone>
  );
}
