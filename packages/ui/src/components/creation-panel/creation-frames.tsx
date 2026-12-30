"use client";

import { CloseSmallLineIcon, DurationLineIcon, LeftSmallLineIcon, PlusLineIcon, PromptLineIcon, ReeditLineIcon, ResizerLineIcon, RightSmallLineIcon } from "@domoai/icons";
import { motionSpring, motionTween } from "@domoai/tokens";
import { Popover as HeroPopover } from "@heroui/react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Children, isValidElement, useLayoutEffect, useRef, useState, type ComponentProps, type PointerEvent, type ReactNode } from "react";
import {
  Button as AriaButton,
  Group,
  Input,
  NumberField,
  TextArea as AriaTextArea,
  TextField,
  type ButtonProps as AriaButtonProps,
} from "react-aria-components";
import { cn, tv } from "../../lib/cn.ts";
import { ScrollThumb, isPrimaryPress } from "../../lib/scroll-thumb.tsx";
import { Button } from "../button/button.tsx";

/**
 * 多帧模式（Frames to Video / Multi-Frame Mode）— Figma：BusinessComponents / FramesToVideo（3003:100248），
 * 交互见生成页 3.2.5（2888:40912）：
 * - 打开 Multi-Frame Mode 后，面板右侧 8px 出现帧轨道（MoreFramesPannel 6093:15167，160 宽、与面板同高）；
 * - 轨道里依次是：图片帧 → 过渡卡片（两帧之间的提示词 + 时长）→ 图片帧 … → 「+」添加；
 * - 点「+」在右侧弹出 Upload Image / Select from Assets 菜单；点过渡卡片在右侧弹出提示词编辑（MoreFramesPrompt 2888:38113）。
 */

/* ── 帧轨道 ───────────────────────────────────────────────────────────── */

// 加帧：淡入 + 从 0.9 放大（smooth 弹簧）；删帧：fast + exit 淡出，后面的帧用同一弹簧补位
const FRAME_ENTER = motionSpring("smooth");
const FRAME_EXIT = motionTween("fast", "exit");

/**
 * 帧轨道（Figma MoreFramesPannel）：160 宽、surface 底、内描边 border-secondary、radius 2xl、padding 8、shadow/200，帧间距 8，超出滚动。
 * 子元素按 key 识别：加帧、删帧、换顺序时有布局动画（Motion），子元素请带稳定的 key。
 */
export function CreationFramesRail({ children, className, "aria-label": ariaLabel = "Frames" }: { children: ReactNode; className?: string; "aria-label"?: string }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  return (
    <section aria-label={ariaLabel} className={cn("domo-frames-rail relative flex w-40 shrink-0 flex-col overflow-hidden rounded-2xl bg-surface p-2 shadow-200", className)}>
      <MotionConfig reducedMotion="user">
        <motion.div ref={scrollerRef} layoutScroll className="domo-scroll-area relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
          <AnimatePresence initial={false} mode="popLayout">
            {Children.toArray(children).map((child, i) => (
              <motion.div
                key={isValidElement(child) && child.key != null ? child.key : i}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: FRAME_EXIT }}
                transition={FRAME_ENTER}
                className="w-full shrink-0"
              >
                {child}
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </MotionConfig>
      <ScrollThumb scrollerRef={scrollerRef} className="right-0" />
    </section>
  );
}

/* ── 帧卡片 ───────────────────────────────────────────────────────────── */

export const creationFrameTileStyles = tv({
  base: "relative flex shrink-0 text-foreground outline-none",
  variants: {
    size: {
      // web：撑满轨道宽度的正方形（轨道里 144，Figma 组件 128）、radius xl；
      // min-h-0：aspect-ratio 默认最小高度 = 内容高度，长提示词会把卡片撑高
      web: "aspect-square min-h-0 w-full rounded-xl",
      // mobile：67 × 90、radius lg
      mobile: "h-[90px] w-[67px] rounded-lg",
    },
    pressable: {
      true: "cursor-pointer bg-default transition-colors data-[hovered]:bg-default-hover data-[pressed]:bg-default-hover data-[focus-visible]:focus-ring data-[disabled]:cursor-default data-[disabled]:opacity-(--disabled-opacity) data-[disabled]:data-[hovered]:bg-default",
    },
  },
  defaultVariants: { size: "web" },
});

type TileSize = "web" | "mobile";

export interface CreationFrameAddProps extends Omit<AriaButtonProps, "className" | "children"> {
  size?: TileSize;
  /** 读屏名称，默认 "Add frame"。 */
  "aria-label"?: string;
  className?: string;
}

/** 「+」添加帧（Figma MoreFramesUpload variant=add）。放进 <Dropdown> 作为触发器，菜单在右侧弹出。 */
export function CreationFrameAdd({ size = "web", className, "aria-label": ariaLabel = "Add frame", ...rest }: CreationFrameAddProps) {
  return (
    <AriaButton {...rest} aria-label={ariaLabel} className={creationFrameTileStyles({ size, pressable: true, className: cn("items-center justify-center", className) })}>
      <PlusLineIcon size={size === "web" ? 24 : 18} />
    </AriaButton>
  );
}

/** 占满剩余高度的多行文字：按可用高度计算能放几行，最后一行末尾显示「…」（Figma 过渡卡片：128 → 4 行、144 → 5 行、mobile 3 行）。 */
function ClampedText({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [lines, setLines] = useState<number | undefined>(undefined);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      // 文字本身 flex-1 占满剩余高度：按它的高度算能放几行
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 18;
      setLines(Math.max(1, Math.floor(el.clientHeight / lh)));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // 外层占满剩余高度（用来量高度），内层按行数截断：只设 line-clamp 时超出的行仍会显示
  return (
    <span ref={ref} className={cn("block min-h-0 w-full min-w-0 flex-1 overflow-hidden", className)}>
      <span className="break-words" style={lines ? { display: "-webkit-box", WebkitBoxOrient: "vertical", WebkitLineClamp: lines, overflow: "hidden" } : undefined}>
        {children}
      </span>
    </span>
  );
}

export interface CreationFrameTransitionProps extends Omit<AriaButtonProps, "className" | "children"> {
  size?: TileSize;
  /** 两帧之间的提示词；为空时显示 PromptLine 图标 + 时长（Figma variant=text）。 */
  prompt?: string;
  /** 时长文字，如 "5s"。 */
  duration: ReactNode;
  className?: string;
}

/**
 * 两帧之间的过渡卡片（Figma MoreFramesUpload variant=text / prompt）：default/default 底，悬停 default/hover。
 * 有提示词时显示提示词（多行截断）+ 时长；没有时显示 PromptLine + 时长。点开在右侧弹出 <CreationFramePromptPopover>。
 */
export function CreationFrameTransition({ size = "web", prompt, duration, className, ...rest }: CreationFrameTransitionProps) {
  const web = size === "web";
  const label = prompt ? `Transition: ${prompt}` : "Add transition prompt";
  if (!prompt) {
    return (
      <AriaButton {...rest} aria-label={label} className={creationFrameTileStyles({ size, pressable: true, className: cn("flex-col items-center justify-center gap-2", className) })}>
        <PromptLineIcon size={web ? 24 : 18} />
        <span className={web ? "typo-body-14-400" : "typo-body-12-400"}>{duration}</span>
      </AriaButton>
    );
  }
  return (
    <AriaButton
      {...rest}
      aria-label={label}
      className={creationFrameTileStyles({ size, pressable: true, className: cn("flex-col items-start gap-1 text-start", web ? "p-3" : "p-2", className) })}
    >
      <ClampedText className={web ? "typo-body-12-400" : "typo-body-10-400"}>{prompt}</ClampedText>
      <span className="flex shrink-0 items-center gap-1">
        <DurationLineIcon size={web ? 16 : 12} />
        <span className={web ? "typo-body-14-400" : "typo-body-12-400"}>{duration}</span>
      </span>
    </AriaButton>
  );
}

export interface CreationFrameImageProps {
  size?: TileSize;
  /** 图片地址。 */
  src: string;
  alt?: string;
  /** 左上角角标，如 "Image 1"（仅 web）。 */
  label?: ReactNode;
  /** 删除（web 悬停时右上角显示；mobile 常显在右上角外侧）。 */
  onRemove?: () => void;
  /** 编辑（web 悬停时右下角显示；mobile 常显）。 */
  onEdit?: () => void;
  removeLabel?: string;
  editLabel?: string;
  className?: string;
}

const FRAME_ACTION =
  "domo-frame-action flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground outline-none data-[focus-visible]:focus-ring";

/** 图片帧（Figma MoreFramesUpload variant=filled）：radius xl，左上角角标；web 悬停显示删除 / 编辑（28px），mobile 常显。 */
export function CreationFrameImage({ size = "web", src, alt = "", label, onRemove, onEdit, removeLabel = "Remove", editLabel = "Edit", className }: CreationFrameImageProps) {
  const web = size === "web";
  return (
    <div className={creationFrameTileStyles({ size, className: cn("group/frame flex-col justify-end p-1", className) })}>
      <img src={src} alt={alt} className={cn("pointer-events-none absolute inset-0 size-full object-cover", web ? "rounded-xl" : "rounded-lg")} />
      {web ? (
        <span className="relative flex min-h-0 w-full flex-1 items-start justify-between">
          {label != null ? <span className="domo-frame-chip flex h-[22px] items-center rounded-full px-1.5 typo-body-10-500">{label}</span> : <span />}
          {onRemove ? (
            <AriaButton aria-label={removeLabel} onPress={onRemove} className={cn(FRAME_ACTION, "opacity-0 group-hover/frame:opacity-100 data-[focus-visible]:opacity-100")}>
              <CloseSmallLineIcon size={16} />
            </AriaButton>
          ) : null}
        </span>
      ) : onRemove ? (
        <AriaButton aria-label={removeLabel} onPress={onRemove} className="absolute -right-[5px] -top-[5px] z-[1] flex size-5 cursor-pointer items-center justify-center rounded-full bg-default text-foreground outline-none backdrop-blur-md data-[focus-visible]:focus-ring">
          <CloseSmallLineIcon size={12} />
        </AriaButton>
      ) : null}
      {onEdit ? (
        <span className="relative flex w-full justify-end">
          <AriaButton aria-label={editLabel} onPress={onEdit} className={cn(FRAME_ACTION, web && "opacity-0 group-hover/frame:opacity-100 data-[focus-visible]:opacity-100")}>
            <ReeditLineIcon size={16} />
          </AriaButton>
        </span>
      ) : null}
    </div>
  );
}

/* ── 时长步进 ─────────────────────────────────────────────────────────── */

export interface CreationDurationStepperProps {
  /** 当前秒数（受控）。 */
  value?: number;
  /** 初始秒数（非受控），默认 5。 */
  defaultValue?: number;
  onChange?: (seconds: number) => void;
  /** 最小 / 最大秒数，默认 1 / 8（Figma 最小值 1s、最大值 8s）。 */
  minValue?: number;
  maxValue?: number;
  "aria-label"?: string;
  className?: string;
}

/**
 * 时长步进（Figma Select 2888:38163 + StepButton 2888:38150）：‹ [时钟 8s] ›，36 高、default/default 底、radius md；
 * 中间可直接输入；到最小 / 最大值时对应箭头禁用（图标 50% 透明）。基于 React Aria NumberField（方向键 / 读屏支持）。
 */
export function CreationDurationStepper({ value, defaultValue = 5, onChange, minValue = 1, maxValue = 8, "aria-label": ariaLabel = "Duration", className }: CreationDurationStepperProps) {
  const step =
    "flex h-9 w-[18px] shrink-0 cursor-pointer items-center justify-center bg-default text-foreground outline-none transition-colors data-[hovered]:bg-default-hover data-[pressed]:bg-default-hover data-[focus-visible]:focus-ring data-[disabled]:cursor-default data-[disabled]:bg-default [&_svg]:data-[disabled]:opacity-(--disabled-opacity)";
  return (
    <NumberField
      aria-label={ariaLabel}
      value={value}
      defaultValue={value === undefined ? defaultValue : undefined}
      onChange={onChange}
      minValue={minValue}
      maxValue={maxValue}
      step={1}
      formatOptions={{ style: "unit", unit: "second", unitDisplay: "narrow" }}
      className={cn("inline-flex", className)}
    >
      <Group className="flex items-center">
        <AriaButton slot="decrement" className={cn(step, "rounded-l-md")}>
          <LeftSmallLineIcon size={14} />
        </AriaButton>
        <span className="flex h-9 items-center gap-1 bg-default pl-2 pr-1.5">
          <DurationLineIcon size={16} className="shrink-0" />
          <Input className="w-[30px] bg-transparent typo-body-14-400 text-foreground outline-none" />
        </span>
        <AriaButton slot="increment" className={cn(step, "rounded-r-md")}>
          <RightSmallLineIcon size={14} />
        </AriaButton>
      </Group>
    </NumberField>
  );
}

/* ── 过渡提示词编辑 ───────────────────────────────────────────────────── */

export interface CreationFramePromptProps {
  /** 标题，默认 "Prompt"。 */
  title?: ReactNode;
  /** 提示词（受控）。 */
  prompt?: string;
  defaultPrompt?: string;
  onPromptChange?: (prompt: string) => void;
  /** 占位文字（foreground/muted）。 */
  placeholder?: string;
  /** 时长（秒，受控）。 */
  duration?: number;
  defaultDuration?: number;
  onDurationChange?: (seconds: number) => void;
  minDuration?: number;
  maxDuration?: number;
  /** 点 Reset。 */
  onReset?: () => void;
  /** 点 Save。 */
  onSave?: () => void;
  resetLabel?: string;
  saveLabel?: string;
  className?: string;
}

/** 输入区默认 140（Figma）；拖动调整时 80–400，且整个浮层不超出窗口（上下各留 12）。 */
const DEFAULT_INPUT_HEIGHT = 140;
const MIN_INPUT_HEIGHT = 80;
const MAX_INPUT_HEIGHT = 400;
const VIEWPORT_PADDING = 12;

/**
 * 过渡提示词编辑（Figma MoreFramesPrompt 2888:38113，State Default / Filled）：360 宽、surface 底、padding 16、间距 8、shadow/200；
 * 标题 Body/16-700，正文输入 Body/14-400（占位 foreground/muted），右下角拖动调整高度（输入区 80–400，超出后输入区内滚动；浮层不超出窗口）；
 * 底部 时长步进 + Reset（ghost）+ Save（primary）。
 */
export function CreationFramePrompt({
  title = "Prompt",
  prompt,
  defaultPrompt,
  onPromptChange,
  placeholder = "Describe the action or smooth transition between these two frames.",
  duration,
  defaultDuration,
  onDurationChange,
  minDuration,
  maxDuration,
  onReset,
  onSave,
  resetLabel = "Reset",
  saveLabel = "Save",
  className,
}: CreationFramePromptProps) {
  const [height, setHeight] = useState(DEFAULT_INPUT_HEIGHT);
  const cardRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; h: number; max: number } | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const onDown = (e: PointerEvent<HTMLSpanElement>) => {
    if (!isPrimaryPress(e)) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    // 输入区以外的高度（浮层外层内边距、卡片 padding、标题、底栏）；输入区最多长到浮层碰到窗口上下 12px
    const card = cardRef.current;
    const outer = (card?.closest<HTMLElement>(".popover") ?? card)?.offsetHeight ?? height;
    const fit = window.innerHeight - VIEWPORT_PADDING * 2 - (outer - height);
    drag.current = { y: e.clientY, h: height, max: Math.max(MIN_INPUT_HEIGHT, Math.min(MAX_INPUT_HEIGHT, fit)) };
  };
  const onMove = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.buttons === 0) drag.current = null; // 没收到松开事件时不继续跟着鼠标
    const d = drag.current;
    if (d) setHeight(Math.min(d.max, Math.max(MIN_INPUT_HEIGHT, d.h + e.clientY - d.y)));
  };
  return (
    <div ref={cardRef} className={cn("flex w-[360px] flex-col gap-2 rounded-xl bg-surface p-4 text-foreground shadow-200", className)}>
      <TextField aria-label={typeof title === "string" ? title : "Prompt"} value={prompt} defaultValue={defaultPrompt} onChange={onPromptChange} className="flex flex-col gap-2">
        <span className="typo-body-16-700">{title}</span>
        <span className="relative flex flex-col gap-1">
          <ScrollThumb scrollerRef={inputRef} className="-right-3" />
          <AriaTextArea
            ref={inputRef}
            placeholder={placeholder}
            style={{ height }}
            className="domo-scroll-area w-full resize-none bg-transparent typo-body-14-400 text-foreground outline-none placeholder:text-foreground-muted"
          />
          <span className="flex h-2 justify-end">
            <span
              aria-hidden
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={() => (drag.current = null)}
              onPointerCancel={() => (drag.current = null)}
              className="flex cursor-ns-resize touch-none text-foreground-tertiary"
            >
              <ResizerLineIcon size={8} />
            </span>
          </span>
        </span>
      </TextField>
      <div className="flex w-full items-center justify-between">
        <CreationDurationStepper value={duration} defaultValue={defaultDuration} onChange={onDurationChange} minValue={minDuration} maxValue={maxDuration} />
        <span className="flex items-center gap-2">
          <Button variant="ghost" size="md" onPress={onReset}>
            {resetLabel}
          </Button>
          <Button variant="primary" size="md" onPress={onSave}>
            {saveLabel}
          </Button>
        </span>
      </div>
    </div>
  );
}

type HeroContentProps = ComponentProps<typeof HeroPopover.Content>;

export interface CreationFramePromptPopoverProps extends CreationFramePromptProps, Pick<HeroContentProps, "placement" | "offset"> {
  "aria-label"?: string;
}

/**
 * 过渡提示词编辑浮层：放在 <Popover> 里，触发器是 <CreationFrameTransition>；默认在卡片右侧 4px、垂直居中（Figma 生成页 3.2.5）。
 */
export function CreationFramePromptPopover({ placement = "right", offset = 4, "aria-label": ariaLabel = "Transition prompt", ...rest }: CreationFramePromptPopoverProps) {
  return (
    <HeroPopover.Content placement={placement} offset={offset} className="domo-settings-popover">
      <HeroPopover.Dialog aria-label={ariaLabel} className="outline-none">
        <CreationFramePrompt {...rest} />
      </HeroPopover.Dialog>
    </HeroPopover.Content>
  );
}
