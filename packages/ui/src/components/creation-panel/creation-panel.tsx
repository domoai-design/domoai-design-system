"use client";

import { DownSmallLineIcon, HelpFillIcon, ResetLineIcon, RightSmallLineIcon, SwitchLineIcon, TextToSpeechFillIcon, TipsFillIcon } from "@domoai/icons";
import { createContext, Fragment, useRef, type ReactNode, type RefObject } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { cn, tv, type VariantProps } from "../../lib/cn.ts";
import { ScrollThumb } from "../../lib/scroll-thumb.tsx";
import { Button, type ButtonProps } from "../button/button.tsx";

/**
 * CreationPanel — Figma：BusinessComponents 页 / CreationPanel #1919:3142（15 种生成功能 × default / filled）。
 * 生成页左侧的创作面板：顶部功能切换（第 1 区）+ 内容卡片（第 2 区：Content + ButtonArea）。
 * 每种生成功能的内容由现有组件组合（Upload、TextArea、SelectionGroup、CreationPanelItem 等），见文档站示例。
 */

/* ── 面板 ─────────────────────────────────────────────────────────────── */

export const creationPanelStyles = tv({
  slots: {
    // Figma：460 × 852，第 1 区与第 2 区间距 space/4
    base: "domo-creation-panel flex min-h-0 flex-col gap-1",
    // 第 2 区：surface 底、1px border-secondary 内描边（不占布局，见 CSS）、radius 2xl、裁切
    card: "domo-creation-panel__card relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-surface",
    // Content：padding 8、gap 8，超出时滚动
    content: "domo-creation-panel__content domo-scroll-area flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2",
    // ButtonArea：上描边 border-secondary（不占布局）、padding 8、gap 4
    footer: "domo-creation-divider flex shrink-0 items-center gap-1 bg-surface p-2",
  },
});

export interface CreationPanelProps {
  /** 顶部功能切换（第 1 区），通常是 <CreationPanelHeader>。 */
  header?: ReactNode;
  /** 内容区（Figma `Content`）：模型选择、上传、提示词、参数等。 */
  children: ReactNode;
  /** 底部操作栏（Figma `ButtonArea` 插槽）：参数设置按钮、<CreationPanelParams>、Generate 按钮。 */
  footer?: ReactNode;
  /** 仅用于布局（宽高、外边距）。Figma 尺寸 460 × 852。 */
  className?: string;
}

/**
 * 创作面板外壳。高度由父容器决定（内容区自动占满剩余高度，超出时滚动）。
 *
 * @example
 * <CreationPanel
 *   className="h-[852px] w-[460px]"
 *   header={<CreationPanelHeader icon={<ImageToVideoLineIcon />}>Image to Video</CreationPanelHeader>}
 *   footer={<>…<Button variant="primary" size="lg" className="flex-1">Generate</Button></>}
 * >
 *   <CreationPanelItem thumbnail={…} title="DomoAI 2.5" description="…" onPress={openModels} />
 *   <Upload media="image" />
 *   <TextArea title="Prompt" height="fill" />
 * </CreationPanel>
 */
/**
 * 面板内部共享的定位信息：底部操作栏（ButtonArea）。
 * CreationSettingsPopover 在面板里时以它为锚点（Figma 生成页 3.2.3 / 3.2.4：浮层贴着操作栏向上弹出，与面板边缘对齐）。
 */
export const CreationPanelContext = createContext<{
  footerRef: RefObject<HTMLDivElement | null>;
  /** 面板卡片（第 2 区）：教程浮窗以它为锚点放在面板右侧 */
  cardRef: RefObject<HTMLDivElement | null>;
} | null>(null);

/** 是否在 CreationPanel 的 footer 插槽里：CreationFooterMobile 用它去掉自己的内边距和底色 */
export const CreationPanelFooterContext = createContext(false);

export function CreationPanel({ header, children, footer, className }: CreationPanelProps) {
  const s = creationPanelStyles();
  const footerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  return (
    <CreationPanelContext.Provider value={{ footerRef, cardRef }}>
      <section className={s.base({ className })}>
        {header}
        <div ref={cardRef} className={s.card()}>
          <div ref={contentRef} className={s.content()}>
            {children}
          </div>
          <ScrollThumb scrollerRef={contentRef} className="right-0" />
          {footer != null ? (
            <div ref={footerRef} className={s.footer()}>
              <CreationPanelFooterContext.Provider value={true}>{footer}</CreationPanelFooterContext.Provider>
            </div>
          ) : null}
        </div>
      </section>
    </CreationPanelContext.Provider>
  );
}

/* ── 第 1 区：功能切换 ─────────────────────────────────────────────────── */

export interface CreationPanelHeaderProps extends Omit<AriaButtonProps, "className" | "children"> {
  /** 功能图标（22px），如 <ImageToVideoLineIcon />。 */
  icon?: ReactNode;
  /** 功能名称（Body/16-700）。 */
  children: ReactNode;
  className?: string;
}

/**
 * 面板顶部的功能切换按钮：52px 高、radius 3xl、surface 底 + border-secondary 描边，右侧 DownSmallLine。
 * 放进 <Dropdown> 作为触发器，菜单里列出全部生成功能；菜单打开时箭头朝上（Figma 生成页 3.2.1）。
 */
export function CreationPanelHeader({ icon, children, className, ...rest }: CreationPanelHeaderProps) {
  return (
    <AriaButton
      {...rest}
      className={cn(
        "group flex h-[52px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-3xl border border-border-secondary bg-surface px-4 text-foreground outline-none data-[focus-visible]:focus-ring [&_svg]:shrink-0",
        className,
      )}
    >
      <span className="flex items-center gap-2">
        {icon ? <span className="flex size-[22px] items-center justify-center [&>svg]:size-full">{icon}</span> : null}
        <span className="typo-body-16-700 whitespace-nowrap">{children}</span>
      </span>
      <DownSmallLineIcon size={18} className="transition-transform duration-normal group-aria-expanded:rotate-180 motion-reduce:transition-none" />
    </AriaButton>
  );
}

/* ── 行：模型 / 音色 / 风格 / 模板 / 多帧模式 ───────────────────────────── */

export const creationPanelItemStyles = tv({
  base: "flex w-full items-center gap-2 text-start text-foreground outline-none",
  variants: {
    appearance: {
      // 单独一行（模型选择、Choose a Voice、Style Model）：surface/inverse 底、radius xl、padding 12、高 66（和 CreationModelRow 一致）
      filled: "min-h-[66px] rounded-xl bg-surface-inverse p-3",
      // 接在上传区下面（CreationPanelGroup 里，如 Multi-Frame Mode）：上描边、高 56
      attached: "domo-creation-divider h-14 bg-surface-inverse p-3",
      // 提示词框底部（如 Templates，放在 CreationPanelGroup 里接在 TextArea 下方）：上描边、上下 padding 16
      footer: "domo-creation-divider bg-surface-inverse px-3 py-4",
    },
    interactive: {
      // 可点击的行：悬停 / 按下用 DropdownItem 的 hover 底色 surface/tertiary（Figma DropdownItem state=hover，这一行就是 DropdownItem 搭的）
      true: "group cursor-pointer transition-colors data-[hovered]:bg-surface-tertiary data-[pressed]:bg-surface-tertiary data-[focus-visible]:focus-ring data-[disabled]:cursor-default data-[disabled]:bg-surface-inverse data-[disabled]:opacity-(--disabled-opacity)",
    },
  },
  defaultVariants: { appearance: "filled" },
});

export type CreationPanelItemAppearance = NonNullable<VariantProps<typeof creationPanelItemStyles>["appearance"]>;

export interface CreationPanelItemProps extends Omit<AriaButtonProps, "className" | "children"> {
  /** 外观：filled 单独一行（默认）/ attached 接在上传区下方 / footer 提示词框底部。 */
  appearance?: CreationPanelItemAppearance;
  /** 标题（Body/14-500）。 */
  title: ReactNode;
  /** 描述（Body/12-400，foreground-tertiary），单行省略。 */
  description?: ReactNode;
  /** 左侧缩略图（42px，和模型行的 Logo 方块一样大）：传图片地址铺满，传元素（模型 Logo）放在 surface-tertiary 底的方块里居中。 */
  thumbnail?: string | ReactNode;
  /** 左侧图标（26px，Figma media=icon），如 <StyleFillIcon />。与 thumbnail 二选一。 */
  icon?: ReactNode;
  /** 左侧圆形头像（32px，Figma VoiceAvatar）：选中的音色，传图片地址。 */
  avatar?: string;
  /** 标题后的标签，通常是 <Tag size="xs" variant="soft" color="accent">NEW</Tag>。 */
  tag?: ReactNode;
  /** 标题后的 14px 图标（如 HelpFill）；能点开教程时放 <CreationPanelHelpButton>。 */
  titleIcon?: ReactNode;
  /** 描述前的 12px 图标。 */
  descriptionIcon?: ReactNode;
  /** 右侧内容。可点击的行默认显示 RightSmallLine（作为下拉触发器、菜单打开时转 90° 朝下）；放开关时传 <Switch>，并且不要传 onPress。 */
  endContent?: ReactNode;
  className?: string;
}

/**
 * 面板里的一行选择项（Figma 用 DropdownItem 实例搭的行）：模型选择、音色选择、Style Model、Templates、Multi-Frame Mode。
 * 传 onPress 时渲染为按钮（通常用来打开选择浮层）；不传时是普通行（如右侧放 Switch）。
 */
export function CreationPanelItem({
  appearance = "filled",
  title,
  description,
  thumbnail,
  icon,
  avatar,
  tag,
  titleIcon,
  descriptionIcon,
  endContent,
  className,
  ...rest
}: CreationPanelItemProps) {
  const interactive = rest.onPress != null;
  // 放进 <Dropdown> 做触发器时：菜单打开（aria-expanded）箭头转 90° 朝下，关闭转回（同 CreationPanelHeader 的箭头；手机端 Figma 打开状态为 DownSmallLine）
  const end = endContent ?? (interactive ? <RightSmallLineIcon size={20} className="text-foreground-tertiary transition-transform duration-normal group-aria-expanded:rotate-90 motion-reduce:transition-none" /> : null);
  const inner = (
    <>
      <span className="flex min-w-0 flex-1 items-center gap-3">
        {avatar ? (
          <img className="size-8 shrink-0 rounded-full object-cover" src={avatar} alt="" />
        ) : typeof thumbnail === "string" ? (
          <img className="size-[42px] shrink-0 rounded-md object-cover" src={thumbnail} alt="" />
        ) : thumbnail ? (
          <span className="flex size-[42px] shrink-0 items-center justify-center rounded-md bg-surface-tertiary">{thumbnail}</span>
        ) : icon ? (
          <span className="flex size-6.5 shrink-0 items-center justify-center [&>svg]:size-full">{icon}</span>
        ) : null}
        <span className="flex min-w-0 flex-1 flex-col justify-center">
          <span className={cn("flex w-full items-center", titleIcon ? "gap-2" : "gap-1")}>
            <span className="typo-body-14-500 whitespace-nowrap">{title}</span>
            {tag}
            {titleIcon ? <span className="flex size-3.5 shrink-0 items-center justify-center text-foreground-secondary [&>svg]:size-full">{titleIcon}</span> : null}
          </span>
          {description ? (
            <span className="flex w-full items-center gap-0.5">
              {descriptionIcon ? <span className="flex size-3 shrink-0 items-center justify-center text-foreground-tertiary [&>svg]:size-full">{descriptionIcon}</span> : null}
              <span className="min-w-0 flex-1 truncate typo-body-12-400 text-foreground-tertiary">{description}</span>
            </span>
          ) : null}
        </span>
      </span>
      {end ? <span className="flex shrink-0 items-center">{end}</span> : null}
    </>
  );
  const classes = creationPanelItemStyles({ appearance, interactive, className });
  if (interactive) {
    return (
      <AriaButton {...rest} className={classes}>
        {inner}
      </AriaButton>
    );
  }
  return <div className={classes}>{inner}</div>;
}

export interface CreationPanelHelpButtonProps extends Omit<AriaButtonProps, "className" | "children"> {
  /** 读屏名称，如 "Multi-Frame Mode guide"。 */
  "aria-label": string;
}

/**
 * 行标题后的「?」按钮（14px HelpFill，悬停显示 22 圆形底色），放在 CreationPanelItem 的 `titleIcon` 里。
 * 点开 <CreationTutorialPopover attachTo="button">，把事件的 `e.target` 传给 anchor。
 */
export function CreationPanelHelpButton(props: CreationPanelHelpButtonProps) {
  return (
    <AriaButton
      {...props}
      className="-m-1 flex shrink-0 cursor-pointer rounded-full p-1 text-foreground-secondary outline-none transition-colors data-[hovered]:bg-default-hover data-[hovered]:text-foreground aria-expanded:bg-default-hover data-[focus-visible]:focus-ring"
    >
      <HelpFillIcon size={14} />
    </AriaButton>
  );
}

/* ── 组：上传区 + 下方一行 ─────────────────────────────────────────────── */

export interface CreationPanelGroupProps {
  /** 上传区（一个或一排 Upload）和接在下面的 <CreationPanelItem appearance="attached">。 */
  children: ReactNode;
  className?: string;
}

/**
 * 把上传区和下方的一行拼成一张圆角卡片（radius xl、整体裁切）：如 Frames to Video 的首尾帧 + Multi-Frame Mode。
 * 组内的 Upload、TextArea 去掉自身圆角，并排时用 <CreationPanelGroup.Row> 隔开 2px。需要占满剩余高度时传 className="min-h-0 flex-1"。
 * 组内 TextArea 聚焦时，聚焦描边画在整张卡片外圈（不画在 TextArea 自己身上），见 creation-panel.css。
 */
export function CreationPanelGroup({ children, className }: CreationPanelGroupProps) {
  return <div className={cn("domo-creation-group relative flex w-full flex-col overflow-hidden rounded-xl", className)}>{children}</div>;
}

/** 组内并排的上传区（间距 space/2），放在 CreationPanelGroup 里。两帧都有时在里面放 <CreationPanelSwapButton>。 */
CreationPanelGroup.Row = function CreationPanelGroupRow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("relative flex w-full items-start gap-0.5", className)}>{children}</div>;
};

export interface CreationPanelSwapButtonProps extends Omit<ButtonProps, "variant" | "size" | "isIconOnly" | "children" | "className"> {
  /** 读屏名称，默认 "Swap frames"。 */
  "aria-label"?: string;
}

/**
 * 首尾帧之间的交换按钮（⇄，secondary-black xs 纯图标 SwitchLine + 背景模糊 blur/md）：放在 CreationPanelGroup.Row 里，自动居中，两帧都有时才渲染。
 */
export function CreationPanelSwapButton({ "aria-label": ariaLabel = "Swap frames", ...rest }: CreationPanelSwapButtonProps) {
  return (
    // 用 inset + margin 居中：带背景模糊的元素用 translate 居中时，Mac 显卡会取错背景
    <span className="absolute inset-0 z-[2] m-auto flex size-7 rounded-full backdrop-blur-md">
      <Button {...rest} variant="secondary-black" size="xs" isIconOnly aria-label={ariaLabel}>
        <SwitchLineIcon />
      </Button>
    </span>
  );
}

/* ── ButtonArea：参数摘要 ──────────────────────────────────────────────── */

export interface CreationPanelParam {
  /** 16px 图标，如 <DurationLineIcon />。 */
  icon?: ReactNode;
  /** 参数值，如 "5s"、"720P"。 */
  label: ReactNode;
}

export interface CreationPanelParamsProps extends Omit<AriaButtonProps, "className" | "children"> {
  /** 当前参数（比例、时长、清晰度…），按顺序以竖线分隔。 */
  items: CreationPanelParam[];
  className?: string;
}

/**
 * ButtonArea 里的参数摘要（Figma `Select`）：44px 高、全圆角、default 底；点击打开参数设置。
 * @example <CreationPanelParams items={[{ icon: <RadioAutoLineIcon />, label: "Auto" }, { icon: <DurationLineIcon />, label: "5s" }]} onPress={openSettings} />
 */
export function CreationPanelParams({ items, className, ...rest }: CreationPanelParamsProps) {
  return (
    <AriaButton
      {...rest}
      className={cn(
        "flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-default px-3 text-foreground outline-none transition-colors data-[hovered]:bg-default-hover data-[pressed]:bg-default-hover data-[focus-visible]:focus-ring data-[disabled]:cursor-default data-[disabled]:opacity-(--disabled-opacity)",
        className,
      )}
    >
      {items.map((it, i) => (
        <Fragment key={i}>
          {i > 0 ? <span aria-hidden className="h-3.5 w-px shrink-0 bg-border" /> : null}
          <span className="flex items-center gap-1">
            {it.icon ? <span className="flex size-4 shrink-0 items-center justify-center [&>svg]:size-full">{it.icon}</span> : null}
            <span className="typo-body-14-500 whitespace-nowrap">{it.label}</span>
          </span>
        </Fragment>
      ))}
    </AriaButton>
  );
}

/* ── 提示 ─────────────────────────────────────────────────────────────── */

/** 面板里的一行提示（Figma `tips`）：14px TipsFill + Body/12-400 foreground-tertiary。 */
export function CreationPanelTip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("flex w-full items-center gap-2 typo-body-12-400 text-foreground-tertiary", className)}>
      <TipsFillIcon size={14} className="shrink-0" />
      <span className="min-w-0 flex-1">{children}</span>
    </p>
  );
}

/* ── 多帧缩略图 ───────────────────────────────────────────────────────── */

export interface CreationPanelFramesProps {
  /** 已添加的帧（图片地址），按顺序叠放，前面的在上层。 */
  images: string[];
  /** 点击 Reset（清空重选）。不传则不显示。 */
  onReset?: () => void;
  /** Reset 按钮文字，默认 "Reset"。 */
  resetLabel?: string;
  className?: string;
}

/**
 * 多帧模式已上传状态（Figma Multi-frame Mode / filled）：帧缩略图从左到右叠放（每张向右压 40px）、radius lg，
 * 右上角 Reset。放在 CreationPanelGroup 里，下方接 Multi-Frame Mode 开关行。
 */
export function CreationPanelFrames({ images, onReset, resetLabel = "Reset", className }: CreationPanelFramesProps) {
  return (
    <div className={cn("relative isolate flex h-[221px] w-full items-center justify-center bg-surface-inverse px-8", className)}>
      {images.map((src, i) => (
        <img
          key={i}
          src={src}
          alt={`Frame ${i + 1}`}
          style={{ zIndex: images.length - i }}
          className={cn("relative aspect-square min-w-0 flex-1 rounded-lg object-cover", i < images.length - 1 && "-me-10")}
        />
      ))}
      {onReset ? (
        <AriaButton
          onPress={onReset}
          className="absolute right-1 top-1 z-[1] flex h-7 cursor-pointer items-center gap-1 rounded-full px-2 typo-body-12-500 text-foreground-secondary outline-none transition-colors data-[hovered]:bg-default-hover data-[hovered]:text-foreground data-[focus-visible]:focus-ring"
        >
          <ResetLineIcon size={14} />
          {resetLabel}
        </AriaButton>
      ) : null}
    </div>
  );
}

/* ── Shot：提示词里引用的素材 ──────────────────────────────────────────── */

export interface ShotProps {
  /** 素材类型，默认 "image"。audio 显示音频图标，不需要缩略图。 */
  type?: "image" | "video" | "audio";
  /** 素材缩略图：图片地址或视频封面（16px，radius sm），上下左各留 2。 */
  thumbnail?: string;
  /** 素材文件地址。没传 `thumbnail` 时，图片直接显示，视频显示第一帧。 */
  src?: string;
  /** 素材名，如 "Image1"。 */
  children: ReactNode;
  /** 素材已失效（被删除）：不显示缩略图，文字为 foreground-muted 并带 @ 前缀。 */
  isDisabled?: boolean;
  className?: string;
}

/** 取视频第一帧：iOS Safari 不带时间点时不画出第一帧 */
export const videoFrameSrc = (src: string) => (src.includes("#") ? src : `${src}#t=0.001`);

/** 标签左侧 16px：图片、视频第一帧或音频图标 */
function ShotMedia({ type = "image", thumbnail, src }: Pick<ShotProps, "type" | "thumbnail" | "src">) {
  if (type === "audio") {
    return (
      <span className="flex size-4 shrink-0 items-center justify-center text-foreground-secondary" aria-hidden>
        <TextToSpeechFillIcon size={14} />
      </span>
    );
  }
  const image = thumbnail ?? (type === "image" ? src : undefined);
  if (image) return <img src={image} alt="" className="size-4 shrink-0 rounded-sm object-cover" />;
  if (src) return <video src={videoFrameSrc(src)} muted playsInline preload="metadata" tabIndex={-1} aria-hidden className="size-4 shrink-0 rounded-sm object-cover" />;
  return null;
}

/**
 * 提示词里的素材引用（Figma `Shot` #9772:44299，state = default / hover / disabled，media = image / audio）。
 * 图片显示图片，视频显示封面或第一帧，音频显示音频图标（同 Agent 的 ReferenceChip）。
 * 20 高（同文字行高）：放在行高 24 的提示词里，上下两行的标签之间留 4，不会粘在一起。
 * 放在支持富文本的提示词编辑器里，作为不可拆分的行内元素。
 */
export function Shot({ type, thumbnail, src, children, isDisabled, className }: ShotProps) {
  if (isDisabled) {
    return <span className={cn("inline-flex h-5 items-center rounded-sm-plus bg-default px-1.5 typo-body-14-400 text-foreground-muted", className)}>@{children}</span>;
  }
  const hasMedia = type === "audio" || !!(thumbnail ?? src);
  return (
    <span className={cn("inline-flex h-5 items-center gap-1 rounded-sm-plus bg-default pr-1.5 align-middle typo-body-14-400 text-foreground transition-colors hover:bg-default-hover", hasMedia ? "pl-0.5" : "pl-1.5", className)}>
      <ShotMedia type={type} thumbnail={thumbnail} src={src} />
      {children}
    </span>
  );
}
