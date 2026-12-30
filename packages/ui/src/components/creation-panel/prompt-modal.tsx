"use client";

import { CloseLineIcon, ResizerLineIcon } from "@domoai/icons";
import { motionSpring } from "@domoai/tokens";
import { Modal as HeroModal } from "@heroui/react";
import { animate, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { UNSAFE_PortalProvider } from "react-aria/PortalProvider";
import { Heading } from "react-aria-components";
import { cn } from "../../lib/cn.ts";
import { isPrimaryPress } from "../../lib/scroll-thumb.tsx";
import { useMediaQuery } from "../../lib/use-media-query.ts";
import { Button } from "../button/button.tsx";
import { MentionButton, MentionTextArea, type MentionReference, type MentionTextAreaHandle } from "../mention-textarea/mention-textarea.tsx";
import { modalStyles } from "../modal/modal.tsx";
import { TextArea } from "../textarea/textarea.tsx";
import { Tooltip, TooltipTrigger } from "../tooltip/tooltip.tsx";
import { CreationPanelClearButton } from "./creation-split.tsx";

/** 电脑端尺寸（Figma「改大小」注释）：默认 640×560，最小 480×320，最大到视口四周各留 12 */
const DEFAULT_SIZE = { width: 640, height: 560 };
const MIN_SIZE = { width: 480, height: 320 };
const VIEWPORT_MARGIN = 12;
const STORAGE_KEY = "domo-prompt-modal-size";
/** 可见区域比窗口矮这么多，说明键盘弹出来了 */
const KEYBOARD_MIN_HEIGHT = 120;

type Size = typeof DEFAULT_SIZE;

/** 边和角的拖动方向：-1 左 / 上，1 右 / 下，0 不改这个方向。右下角是带图标的 resizer，单独渲染 */
const EDGES = {
  n: { x: 0, y: -1 },
  e: { x: 1, y: 0 },
  s: { x: 0, y: 1 },
  w: { x: -1, y: 0 },
  nw: { x: -1, y: -1 },
  ne: { x: 1, y: -1 },
  sw: { x: -1, y: 1 },
  se: { x: 1, y: 1 },
} as const;
type Edge = keyof typeof EDGES;
const PLAIN_EDGES = (Object.keys(EDGES) as Edge[]).filter((edge) => edge !== "se");

function readSize(): Size {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null") as Partial<Size> | null;
    if (saved && Number.isFinite(saved.width) && Number.isFinite(saved.height)) return { width: saved.width!, height: saved.height! };
  } catch {
    // 读不到（隐私模式、内容损坏）就用默认大小
  }
  return DEFAULT_SIZE;
}
function saveSize(size: Size) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(size));
  } catch {
    // 存不了就只在这次生效
  }
}
function forgetSize() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // 同上
  }
}
/** 取偶数：弹窗居中，奇数会让边缘落在半个像素上 */
const clampEven = (value: number, min: number, max: number) => Math.round(Math.max(min, Math.min(max, value)) / 2) * 2;

export interface PromptModalProps {
  /** 是否打开（受控）。 */
  isOpen: boolean;
  /** 打开状态变化（Done、×、点遮罩、Esc 都会触发 `false`）。文字随输入写回，关闭时不需要另外保存。 */
  onOpenChange: (isOpen: boolean) => void;
  /** 提示词，与面板里的提示词框用同一个值。 */
  value: string;
  /** 内容变化。 */
  onChange: (value: string) => void;
  /** 可 @ 引用的素材。传入后（所选模型能放多张图时）支持 @ 引用，数组里有素材时才显示 @ 按钮；不传时是普通文本框。 */
  references?: MentionReference[];
  /** 占位文字，与面板里的提示词框一致。 */
  placeholder?: string;
  /** 字数上限，规则同 TextArea：到 90% 才显示，超出不截断、变红。 */
  maxLength?: number;
  /** 自定义字数文案。 */
  counterFormatter?: (length: number, maxLength: number) => ReactNode;
  /** 清空面板里的图片、视频、音频和文字。传入后显示 ↻；面板没有内容时不要传。 */
  onClear?: () => void;
  /** 标题，默认 "Prompt"。 */
  title?: string;
  /** 完成按钮文字，默认 "Done"。 */
  doneLabel?: string;
  /** ↻ 的悬停提示和读屏名称，默认 "Clear all inputs"。 */
  clearLabel?: string;
  /** @ 按钮的读屏名称，默认 "Mention"。 */
  mentionLabel?: string;
  /** 关闭按钮的读屏文字，默认 "Close"。 */
  closeLabel?: string;
  /** 改过大小后，悬停右下角的提示，默认 "Double-click to reset size"。 */
  resetSizeLabel?: string;
  /** web 居中弹窗、mobile 全屏编辑；auto（默认）在宽度小于 768 时用 mobile。 */
  platform?: "auto" | "web" | "mobile";
  /** 浮层渲染到的容器，默认 document.body。用于在文档 / 预览区域内嵌展示。 */
  portalContainer?: HTMLElement | null;
}

/**
 * 提示词弹窗（Figma PromptModal）：点提示词框右下角的放大按钮（<CreationPanelExpandButton>）打开，写长提示词用。
 * - 电脑端：居中弹窗，拖四条边或四个角改大小（始终居中，下次打开沿用上次的大小），双击边或角回到默认大小；点 Done、×、遮罩或按 Esc 关闭。
 * - 手机端：全屏编辑，没有关闭按钮，底栏贴在键盘上方，点 Done 回到面板。
 *
 * @example
 * <PromptModal
 *   isOpen={open} onOpenChange={setOpen}
 *   value={prompt} onChange={setPrompt}
 *   references={modelTakesMultipleImages ? references : undefined}
 *   maxLength={model.promptLimit}
 *   onClear={hasInputs ? clearAll : undefined}
 * />
 */
export function PromptModal({ isOpen, onOpenChange, platform = "auto", portalContainer, title = "Prompt", ...rest }: PromptModalProps) {
  const isNarrow = useMediaQuery("(max-width: 767px)");
  const isMobile = platform === "mobile" || (platform === "auto" && isNarrow);
  const s = modalStyles({ type: "custom" });

  const overlay = (
    <HeroModal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange} isDismissable variant="opaque" className={s.backdrop()}>
      <HeroModal.Container
        placement="center"
        scroll="inside"
        className={s.container({ className: isMobile ? "domo-prompt-modal__container--mobile" : undefined })}
      >
        {/* 每次打开重新挂载：读取上次的大小、光标放到末尾 */}
        <PromptModalDialog {...rest} title={title} isMobile={isMobile} onDone={() => onOpenChange(false)} />
      </HeroModal.Container>
    </HeroModal.Backdrop>
  );
  return portalContainer ? <UNSAFE_PortalProvider getContainer={() => portalContainer}>{overlay}</UNSAFE_PortalProvider> : overlay;
}

type PromptModalDialogProps = Omit<PromptModalProps, "isOpen" | "onOpenChange" | "platform" | "portalContainer" | "title"> & {
  title: string;
  isMobile: boolean;
  onDone: () => void;
};

function PromptModalDialog({
  value,
  onChange,
  references,
  placeholder,
  maxLength,
  counterFormatter,
  onClear,
  title,
  doneLabel = "Done",
  clearLabel,
  mentionLabel,
  closeLabel = "Close",
  resetSizeLabel = "Double-click to reset size",
  isMobile,
  onDone,
}: PromptModalDialogProps) {
  const bodyRef = useRef<HTMLDivElement>(null);
  const mentionRef = useRef<MentionTextAreaHandle>(null);
  const [size, setSize] = useState<Size>(readSize);
  const drag = useRef<{ x: number; y: number; edge: Edge; size: Size } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const cornerRef = useRef<HTMLDivElement>(null);
  /** 双击后从哪个大小弹回默认 */
  const resetFrom = useRef<Size | null>(null);
  const resetAnimation = useRef<{ stop: () => void } | null>(null);
  const reduceMotion = useReducedMotion() ?? false;
  const isResized = size.width !== DEFAULT_SIZE.width || size.height !== DEFAULT_SIZE.height;
  const isKeyboardOpen = useKeyboardOpen(isMobile);

  // 打开后光标放到文字末尾，直接接着写
  useEffect(() => {
    if (mentionRef.current) {
      mentionRef.current.focus();
      return;
    }
    const textarea = bodyRef.current?.querySelector("textarea");
    if (!textarea) return;
    textarea.focus({ preventScroll: true });
    textarea.setSelectionRange(textarea.value.length, textarea.value.length);
    textarea.scrollTop = textarea.scrollHeight;
  }, []);

  const getDialog = () => cornerRef.current?.closest<HTMLElement>(".domo-prompt-modal") ?? null;
  const onResizeStart = (e: PointerEvent<HTMLDivElement>, edge: Edge) => {
    if (!isPrimaryPress(e)) return;
    e.preventDefault();
    resetAnimation.current?.stop();
    e.currentTarget.setPointerCapture(e.pointerId);
    const dialog = getDialog()!;
    drag.current = { x: e.clientX, y: e.clientY, edge, size: { width: dialog.offsetWidth, height: dialog.offsetHeight } };
  };
  const onResizeMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    // 松开时没收到事件（在窗口外松手、弹出右键菜单等）：鼠标已经没按着，不能继续跟着走
    if (e.buttons === 0) return onResizeEnd();
    setIsDragging(true);
    // 弹窗始终居中：边移动 1，宽或高变 2，被拖的边跟着指针走；拖左右边只改宽，拖上下边只改高
    const dir = EDGES[d.edge];
    setSize((prev) => ({
      width: dir.x ? clampEven(d.size.width + (e.clientX - d.x) * 2 * dir.x, MIN_SIZE.width, window.innerWidth - VIEWPORT_MARGIN * 2) : prev.width,
      height: dir.y ? clampEven(d.size.height + (e.clientY - d.y) * 2 * dir.y, MIN_SIZE.height, window.innerHeight - VIEWPORT_MARGIN * 2) : prev.height,
    }));
  };
  const onResizeEnd = () => {
    if (!drag.current) return;
    drag.current = null;
    setIsDragging(false);
    if (isResized) saveSize(size);
    else forgetSize();
  };
  /** 双击边或角（键盘：聚焦右下角后按回车）回到默认大小，下次打开也用默认大小 */
  const resetSize = () => {
    const dialog = getDialog();
    if (!isResized || !dialog) return;
    resetFrom.current = { width: dialog.offsetWidth, height: dialog.offsetHeight };
    setSize(DEFAULT_SIZE);
    forgetSize();
  };
  useLayoutEffect(() => {
    const from = resetFrom.current;
    resetFrom.current = null;
    const dialog = getDialog();
    if (!from || !dialog || reduceMotion) return;
    resetAnimation.current = animate(dialog, { width: [from.width, dialog.offsetWidth], height: [from.height, dialog.offsetHeight] }, motionSpring("snappy"));
  }, [size, reduceMotion]);
  useEffect(() => () => resetAnimation.current?.stop(), []);

  const resizeProps = (edge: Edge) => ({
    "data-edge": edge,
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => onResizeStart(e, edge),
    onPointerMove: onResizeMove,
    onPointerUp: onResizeEnd,
    onPointerCancel: onResizeEnd,
    onLostPointerCapture: onResizeEnd,
    onDoubleClick: resetSize,
  });

  const buttonSize = isMobile ? "md" : "sm";
  const field = {
    "aria-label": title,
    height: "fill",
    value,
    onChange,
    placeholder,
    maxLength,
    counterFormatter,
    footer:
      references || onClear ? (
        <div className="domo-prompt-modal__tools">
          {references ? <MentionButton size={buttonSize} aria-label={mentionLabel} /> : null}
          {onClear ? <CreationPanelClearButton size={buttonSize} label={clearLabel} onPress={onClear} /> : null}
        </div>
      ) : undefined,
    footerEnd: (
      <Button variant="primary" size={buttonSize} onPress={onDone}>
        {doneLabel}
      </Button>
    ),
  } as const;

  return (
    <HeroModal.Dialog
      className={cn(modalStyles({ type: "custom" }).dialog(), "domo-prompt-modal", isMobile && "domo-prompt-modal--mobile")}
      style={isMobile ? undefined : size}
      data-keyboard-open={isKeyboardOpen || undefined}
    >
      <div className="domo-prompt-modal__header">
        <Heading slot="title" className="domo-prompt-modal__title">
          {title}
        </Heading>
        {isMobile ? null : (
          <Button variant="ghost" size="sm" isIconOnly slot="close" aria-label={closeLabel}>
            <CloseLineIcon />
          </Button>
        )}
      </div>
      <div ref={bodyRef} className="flex min-h-0 flex-1 flex-col">
        {references ? <MentionTextArea ref={mentionRef} references={references} {...field} /> : <TextArea {...field} />}
      </div>
      {/* 看不见的感应区：外 5、内 3；在里面点一下不算点弹窗外面 */}
      {isMobile ? null : PLAIN_EDGES.map((edge) => <div key={edge} aria-hidden className="domo-prompt-modal__edge" {...resizeProps(edge)} />)}
      {isMobile ? null : (
        <div
          ref={cornerRef}
          className="domo-prompt-modal__resizer"
          {...resizeProps("se")}
          onKeyDown={(e: KeyboardEvent) => {
            if (e.key !== "Enter" && e.key !== " ") return;
            e.preventDefault();
            resetSize();
          }}
        >
          {/* 改过大小才需要恢复：默认大小时不提示、也不能聚焦 */}
          {isResized ? (
            <Tooltip content={resetSizeLabel} placement="left" crossOffset={8} isDisabled={isDragging}>
              <TooltipTrigger aria-label={resetSizeLabel} className="domo-prompt-modal__resizer-icon">
                <ResizerLineIcon />
              </TooltipTrigger>
            </Tooltip>
          ) : (
            <span aria-hidden className="domo-prompt-modal__resizer-icon">
              <ResizerLineIcon />
            </span>
          )}
        </div>
      )}
    </HeroModal.Dialog>
  );
}

/** 手机键盘是否弹出：可见区域明显比窗口矮。 */
function useKeyboardOpen(isEnabled: boolean): boolean {
  const [isOpen, setIsOpen] = useState(false);
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!isEnabled || !viewport) return;
    const update = () => setIsOpen(window.innerHeight - viewport.height * viewport.scale > KEYBOARD_MIN_HEIGHT);
    update();
    viewport.addEventListener("resize", update);
    return () => viewport.removeEventListener("resize", update);
  }, [isEnabled]);
  return isEnabled && isOpen;
}
