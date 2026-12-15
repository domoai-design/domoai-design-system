"use client";

import { CloseSmallLineIcon, ReeditLineIcon } from "@domoai/icons";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components";
import { tv } from "../../lib/cn.ts";

/**
 * UploadMedia — Figma: Upload 页 / UploadMedia 组件集 #12906:88969（State default / hover × platform web / mobile × type image / video）。
 * 已上传素材的缩略图：左上角名称角标，右上角删除、右下角编辑。web 端悬停（或键盘聚焦）时才显示按钮，mobile 端常显。
 * Upload 组件的「已上传」状态也复用这里的 MediaTile。
 */
export const uploadMediaStyles = tv({
  slots: {
    base: "group/media relative shrink-0 overflow-hidden bg-surface-inverse",
    media: "pointer-events-none absolute inset-0 size-full object-cover",
    chip: "domo-upload__chip absolute left-1 top-1",
    remove: "absolute right-1 top-1",
    edit: "absolute bottom-1 right-1",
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

/** 素材上的圆形图标按钮（Figma Button secondary-black / sm / isIconOnly，叠加 surface/tertiary 与 blur/xs）。 */
export const uploadActionStyles = tv({
  base: "domo-upload__action flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground outline-none data-[focus-visible]:focus-ring",
  variants: {
    /** media：图片 / 视频上（黑 30% + 白 10%，blur/xs）；plain：音频卡片上（黑 30%，blur/md） */
    tone: { media: "domo-upload__action--media", plain: "domo-upload__action--plain" },
    /** 悬停才显示（web） */
    reveal: {
      true: "opacity-0 group-hover/media:opacity-100 group-focus-within/media:opacity-100",
    },
  },
  defaultVariants: { tone: "media" },
});

export interface UploadActionProps {
  "aria-label": string;
  icon: ReactNode;
  onPress?: () => void;
  tone?: "media" | "plain";
  reveal?: boolean;
  className?: string;
}

/** @internal Upload 内部使用的图标按钮。 */
export function UploadAction({
  icon,
  onPress,
  tone,
  reveal,
  className,
  ...rest
}: UploadActionProps) {
  return (
    <AriaButton
      aria-label={rest["aria-label"]}
      onPress={onPress}
      className={uploadActionStyles({ tone, reveal, className })}
    >
      {icon}
    </AriaButton>
  );
}

export interface MediaTileProps {
  type: "image" | "video";
  src?: string;
  poster?: string;
  alt?: string;
  label?: ReactNode;
  /** 按钮是否常显（mobile）；否则悬停显示 */
  alwaysShowActions?: boolean;
  onRemove?: () => void;
  onEdit?: () => void;
  removeLabel?: string;
  editLabel?: string;
  /** 尺寸与圆角类（内部使用） */
  className?: string;
  /** 内联样式（内部使用：Upload fit="contain" 传比例变量） */
  style?: CSSProperties;
  /** 读到图片 / 视频的原始宽高时回调（内部使用：Upload fit="contain" 按原比例显示） */
  onMediaSize?: (width: number, height: number) => void;
}

/** @internal 缩略图本体，UploadMedia 与 Upload（已上传状态）共用。 */
export function MediaTile({
  type,
  src,
  poster,
  alt = "",
  label,
  alwaysShowActions,
  onRemove,
  onEdit,
  removeLabel = "Remove",
  editLabel = "Edit",
  className,
  style,
  onMediaSize,
}: MediaTileProps) {
  const s = uploadMediaStyles();
  const videoRef = useRef<HTMLVideoElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const reveal = !alwaysShowActions;
  // 服务端渲染时图片 / 视频可能在水合前就已加载完（onLoad 不会再触发）：挂载后补读一次原始宽高
  const sizeCallback = useRef(onMediaSize);
  sizeCallback.current = onMediaSize;
  useEffect(() => {
    const report = sizeCallback.current;
    if (!report) return;
    const img = imgRef.current;
    if (img?.complete && img.naturalWidth) report(img.naturalWidth, img.naturalHeight);
    const video = videoRef.current;
    if (video && video.readyState >= 1 && video.videoWidth) report(video.videoWidth, video.videoHeight);
  }, [src]);
  // 视频：web 端悬停时静音预览播放
  const hoverPlay =
    type === "video" && reveal
      ? {
          onPointerEnter: () => void videoRef.current?.play().catch(() => {}),
          onPointerLeave: () => videoRef.current?.pause(),
        }
      : {};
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
          onLoadedMetadata={
            onMediaSize
              ? (e) => onMediaSize(e.currentTarget.videoWidth, e.currentTarget.videoHeight)
              : undefined
          }
          className={s.media()}
        />
      ) : src ? (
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
      ) : null}
      {label != null ? <span className={s.chip()}>{label}</span> : null}
      {onRemove ? (
        <UploadAction
          aria-label={removeLabel}
          icon={<CloseSmallLineIcon size={18} />}
          onPress={onRemove}
          reveal={reveal}
          className={s.remove()}
        />
      ) : null}
      {onEdit ? (
        <UploadAction
          aria-label={editLabel}
          icon={<ReeditLineIcon size={18} />}
          onPress={onEdit}
          reveal={reveal}
          className={s.edit()}
        />
      ) : null}
    </div>
  );
}

export interface UploadMediaProps {
  /** 素材类型，对应 Figma `type`。默认 image。 */
  type?: "image" | "video";
  /** 图片 / 视频地址。 */
  src: string;
  /** 视频封面。 */
  poster?: string;
  /** 图片替代文本。 */
  alt?: string;
  /** 左上角名称角标，如 "Image 1"。不传则不显示。 */
  label?: ReactNode;
  /** 平台，对应 Figma `platform`：web 144px（悬停显示按钮）/ mobile 113px（按钮常显）。默认 web。 */
  platform?: "web" | "mobile";
  /** 删除回调；传入才显示右上角删除按钮。 */
  onRemove?: () => void;
  /** 编辑回调；传入才显示右下角编辑按钮。 */
  onEdit?: () => void;
  /** 删除按钮无障碍名称，默认 "Remove"。 */
  removeLabel?: string;
  /** 编辑按钮无障碍名称，默认 "Edit"。 */
  editLabel?: string;
  /** 仅用于布局。 */
  className?: string;
}

/**
 * 已上传素材的缩略图（图片 / 视频）。hover 态由组件内部处理。
 *
 * @example
 * <UploadMedia src={url} label="Image 1" onRemove={remove} onEdit={edit} />
 */
export function UploadMedia({
  type = "image",
  platform = "web",
  className,
  ...rest
}: UploadMediaProps) {
  const s = uploadMediaStyles({ platform });
  return (
    <MediaTile
      {...rest}
      type={type}
      alwaysShowActions={platform === "mobile"}
      className={s.frame({ className })}
    />
  );
}
