"use client";

import { CloseLineIcon, HelpFillIcon, ResizerLineIcon } from "@domoai/icons";
import { FieldError, Label, TextArea as HeroTextArea, TextField, type TextFieldProps } from "@heroui/react";
import { useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { cn, tv, type VariantProps } from "../../lib/cn.ts";
import { ScrollThumb, isPrimaryPress } from "../../lib/scroll-thumb.tsx";
import { Button, type ButtonProps } from "../button/button.tsx";

export const textAreaStyles = tv({
  base: "domo-textarea__box",
  variants: {
    variant: {
      default: "domo-textarea__box--default",
      speech: "domo-textarea__box--speech",
    },
    isFilled: {
      true: "domo-textarea__box--filled",
    },
  },
  defaultVariants: { variant: "default" },
});

export type TextAreaVariant = NonNullable<VariantProps<typeof textAreaStyles>["variant"]>;

/** Figma 组件高度 160px；拖动缩放时在 MIN_HEIGHT–MAX_HEIGHT 之间（初始 height 更高时以初始值为上限）。 */
const DEFAULT_HEIGHT = 160;
const MIN_HEIGHT = 120;
const MAX_HEIGHT = 400;

export interface TextAreaProps extends Omit<TextFieldProps, "children" | "className" | "variant"> {
  /** 外观，对应 Figma `variant`：default（标题 + 输入 + 底部操作栏）/ speech（配音段落：顶部说话人选择 + 关闭，无底部栏）。 */
  variant?: TextAreaVariant;
  /** 占位文字。 */
  placeholder?: string;
  /** 标题（Figma `showTitle`），Body/14-700。传了标题时会作为输入框的可见 label；不传时必须提供 `aria-label`。 */
  title?: ReactNode;
  /** 标题后的帮助图标说明文字（Figma `showTip`），显示为 14px HelpFill 图标，悬停显示原生 title 提示。 */
  tip?: string;
  /** 必填（Figma `showRequired`）：标题后显示红色「*」，并设置原生 required。 */
  isRequired?: boolean;
  /** 替换左侧标题区的内容（speech 变体放说话人选择按钮）。传入后不再渲染 title / isRequired 星号 / tip。 */
  headerStart?: ReactNode;
  /** 头部右侧内容（Figma `showTutorial`）：default 放 <TextAreaAction>Tutorial</TextAreaAction>，speech 放关闭按钮。 */
  headerEnd?: ReactNode;
  /**
   * 底色改为 default/default，与 Input filled 一致（Figma Form 组件集里的 TextArea 实例）。默认 surface/inverse。
   * 放进 FormField 与 Input 并列时使用。
   */
  isFilled?: boolean;
  /** 底部左侧插槽（Figma `footerSlot`），如「AI optimize」按钮。只在 default 变体渲染。 */
  footer?: ReactNode;
  /** 底部右侧插槽（字数之后），如生成面板提示词框的放大按钮 <CreationPanelExpandButton>。只在 default 变体渲染。 */
  footerEnd?: ReactNode;
  /**
   * 字数上限（Figma「字数上限」注释）：写到上限的 90% 才在底部右侧显示「当前/上限」，不到时只保留底栏高度。
   * 超出后仍可继续输入和粘贴、不截断，字数变红；提交按钮由使用方按 `value.length > maxLength` 禁用。
   */
  maxLength?: number;
  /** 自定义字数文案，默认「13,640/15,000」（千位用逗号）。 */
  counterFormatter?: (length: number, maxLength: number) => ReactNode;
  /**
   * 显示右下角缩放手柄（ResizerLine），用于表单里的多行输入（创作面板的提示词框用放大按钮，不用手柄），拖动调整高度 120–400（初始高度更高时以初始值为上限）。只在 default 变体生效。
   * 配合 height="fill" 时先占满剩余高度，拖动后改为拖到的高度（上限取 400 和拖动前高度中较大的）。
   */
  isResizable?: boolean;
  /**
   * 初始高度（px），默认 160（Figma）。传 "fill" 时占满父容器剩余高度（父容器需为纵向 flex，如 CreationPanel 内容区）。
   */
  height?: number | "fill";
  /** 错误提示，配合 `isInvalid` 或表单校验使用（Figma 未设计，样式沿用 Input）。 */
  errorMessage?: ReactNode | ((validation: unknown) => ReactNode);
  /** 仅用于布局（宽度、margin）。 */
  className?: string;
}

/** 写到上限的多少才显示字数 */
const COUNTER_THRESHOLD = 0.9;
const formatCount = (n: number) => n.toLocaleString("en-US");

/** 底栏右侧的字数（TextArea、MentionTextArea 共用）：不到 90% 只占位，超出变红。 */
export function TextAreaCounter({ length, maxLength, formatter }: { length: number; maxLength?: number; formatter?: (length: number, maxLength: number) => ReactNode }) {
  const isShown = maxLength != null && length >= maxLength * COUNTER_THRESHOLD;
  return (
    <span className="domo-textarea__counter" data-over-limit={(maxLength != null && length > maxLength) || undefined}>
      {isShown ? (formatter ? formatter(length, maxLength) : `${formatCount(length)}/${formatCount(maxLength)}`) : null}
    </span>
  );
}

/**
 * DomoAI TextArea（多行输入框，如生成提示词）。
 * 底部栏（Figma `showFooter`）在 default 变体且传了 footer / maxLength / isResizable 任一项时显示。
 *
 * @example
 * <TextArea
 *   title="Prompt" isRequired tip="Describe what you want to see"
 *   headerEnd={<TextAreaAction icon={<HelpFillIcon />}>Tutorial</TextAreaAction>}
 *   footer={<Button variant="outline" size="xs" startIcon={<OptimizeLineIcon />}>AI optimize</Button>}
 *   maxLength={1000} placeholder="Describe your video…"
 * />
 */
export function TextArea({
  variant = "default",
  isFilled,
  placeholder,
  title,
  tip,
  isRequired,
  headerStart,
  headerEnd,
  footer,
  footerEnd,
  maxLength,
  counterFormatter,
  isResizable,
  height: initialHeight = DEFAULT_HEIGHT,
  errorMessage,
  className,
  onChange,
  ...rest
}: TextAreaProps) {
  const [innerLength, setInnerLength] = useState(() => (rest.defaultValue ?? "").length);
  const length = rest.value !== undefined ? rest.value.length : innerLength;
  const [height, setHeight] = useState(initialHeight === "fill" ? DEFAULT_HEIGHT : initialHeight);
  // height="fill" 且拖动过：改用拖到的高度
  const [resized, setResized] = useState(false);
  const fill = initialHeight === "fill" && !resized;
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; h: number; max: number } | null>(null);

  const hasTitle = title != null || isRequired || tip != null;
  const hasHeader = headerStart != null || headerEnd != null || hasTitle;
  const hasFooter = variant === "default" && (footer != null || footerEnd != null || maxLength != null || isResizable);

  // 点击框内空白处（标题栏、底部栏之间）聚焦输入框
  const focusOnBlank = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      e.preventDefault();
      textareaRef.current?.focus();
    }
  };

  const onResizeStart = (e: PointerEvent<HTMLDivElement>) => {
    if (!isPrimaryPress(e)) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const h = fill ? Math.round(boxRef.current?.getBoundingClientRect().height ?? height) : height;
    drag.current = { y: e.clientY, h, max: Math.max(MAX_HEIGHT, typeof initialHeight === "number" ? initialHeight : h) };
    if (fill) {
      setHeight(h);
      setResized(true);
    }
  };
  const onResizeMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    if (e.buttons === 0) return onResizeEnd(); // 没收到松开事件时不继续跟着鼠标
    setHeight(Math.min(drag.current.max, Math.max(MIN_HEIGHT, drag.current.h + e.clientY - drag.current.y)));
  };
  const onResizeEnd = () => {
    drag.current = null;
  };

  return (
    <TextField
      {...rest}
      isRequired={isRequired}
      onChange={(v) => {
        setInnerLength(v.length);
        onChange?.(v);
      }}
      className={cn("domo-textarea", fill && "domo-textarea--fill", className)}
    >
      <div ref={boxRef} className={textAreaStyles({ variant, isFilled })} style={fill ? undefined : { height }} onMouseDown={focusOnBlank}>
        {hasHeader ? (
          <div className="domo-textarea__header" onMouseDown={focusOnBlank}>
            {headerStart ??
              (hasTitle ? (
                <div className="domo-textarea__title-group">
                  {title != null ? <Label className="domo-textarea__title">{title}</Label> : null}
                  {isRequired ? (
                    <span className="domo-textarea__required" aria-hidden>
                      *
                    </span>
                  ) : null}
                  {tip != null ? (
                    <span className="domo-textarea__tip" title={tip}>
                      <HelpFillIcon title={tip} />
                    </span>
                  ) : null}
                </div>
              ) : null)}
            {headerEnd != null ? <div className="domo-textarea__header-end">{headerEnd}</div> : null}
          </div>
        ) : null}
        <div className="domo-textarea__field">
          <HeroTextArea ref={textareaRef} className="domo-textarea__input domo-scroll-area" placeholder={placeholder} />
          <ScrollThumb scrollerRef={textareaRef} className="domo-textarea__scroll-thumb" />
        </div>
        {hasFooter ? (
          <div
            className={`domo-textarea__footer${footer == null && footerEnd == null && maxLength == null ? " domo-textarea__footer--compact" : ""}`}
            onMouseDown={focusOnBlank}
          >
            {footer}
            <TextAreaCounter length={length} maxLength={maxLength} formatter={counterFormatter} />
            {footerEnd}
            {isResizable ? (
              <div
                className="domo-textarea__resizer"
                aria-hidden
                onPointerDown={onResizeStart}
                onPointerMove={onResizeMove}
                onPointerUp={onResizeEnd}
                onPointerCancel={onResizeEnd}
              >
                <ResizerLineIcon />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
      <FieldError className="domo-textarea__error">{errorMessage as never}</FieldError>
    </TextField>
  );
}

export interface TextAreaActionProps extends Omit<AriaButtonProps, "className" | "children"> {
  /** 文字左侧 14px 图标（foreground-secondary），如 HelpFill。 */
  icon?: ReactNode;
  children: ReactNode;
}

/**
 * TextArea 头部的轻量文字按钮（Figma 中为 24px 高的 ghost 按钮「Tutorial」，Button 组件没有该尺寸）。
 * 图标和文字都是 foreground/secondary，悬停变 foreground/default，同上传区的 Tutorial。
 */
export function TextAreaAction({ icon, children, ...rest }: TextAreaActionProps) {
  return (
    <AriaButton {...rest} className="domo-textarea-action">
      {icon}
      {children}
    </AriaButton>
  );
}

export interface TextAreaRemoveButtonProps extends Omit<ButtonProps, "variant" | "size" | "isIconOnly" | "children"> {
  /** 读屏名称，默认 "Remove"；多人对话里写 "Remove dialog"。 */
  "aria-label"?: string;
}

/**
 * speech 头部右侧的删除按钮（Figma CloseButton，ghost xs 纯图标 CloseLine，foreground/secondary，悬停变 foreground/default）。
 * 放在 `headerEnd` 里。
 */
export function TextAreaRemoveButton({ "aria-label": ariaLabel = "Remove", className, ...rest }: TextAreaRemoveButtonProps) {
  return (
    <Button {...rest} variant="ghost" size="xs" isIconOnly aria-label={ariaLabel} className={cn("domo-prompt-action", className)}>
      <CloseLineIcon />
    </Button>
  );
}
