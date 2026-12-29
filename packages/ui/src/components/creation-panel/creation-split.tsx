"use client";

import { motionSpring } from "@domoai/tokens";
import { FillScreenLineIcon, ResetLineIcon } from "@domoai/icons";
import { animate, useReducedMotion } from "motion/react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { cn } from "../../lib/cn.ts";
import { useMediaQuery } from "../../lib/use-media-query.ts";
import { Button, type ButtonProps } from "../button/button.tsx";
import { Tooltip } from "../tooltip/tooltip.tsx";

/**
 * 上传区 + 提示词（Figma CreationPanel 页「提示词区」「手机端把手」注释，示例稿 2.0.0 区块 16617:1497）：
 * - 上传区最多露出 3 行，超出的在内部滚动；底边直接切、不加渐隐，还有素材没露出来时右侧滚动条一直显示。
 * - 面板太矮放不下时，提示词至少留 120。
 * - 上传区有内容、且超过 1 行时才能拖：最少 1 行、最多 3 行。为空或只有 1 行时不能拖，也不显示分界线和把手。
 * - 电脑端拖两块之间的间隙，悬停显示 2px 的线；手机端和触屏平板拖提示词卡片顶部的把手或标题这一条，松手停在整行，点一下把手在 1 行和最多行之间切换。
 */

/** 两块之间的间隙 = 内容区 gap space/8 */
const GAP = 8;
const KEY_STEP = 16;
/** 移动超过这么多才算拖动，否则算点击 */
const DRAG_THRESHOLD = 4;
const SNAP = motionSpring("snappy");

/** 主要靠手指操作的设备（手机、触屏平板） */
const COARSE = "(pointer: coarse)";

/** 素材网格每一行的底边（相对上传区顶部）；没有网格（空状态、单个素材）时返回空数组。 */
function measureRows(inner: HTMLElement): number[] {
  const grid = inner.querySelector<HTMLElement>("[data-upload-grid]");
  if (!grid) return [];
  const style = getComputedStyle(grid);
  const rowGap = Number.parseFloat(style.rowGap) || 0;
  const heights = style.gridTemplateRows.split(" ").map(Number.parseFloat).filter((n) => n > 0);
  let y = grid.getBoundingClientRect().top - inner.getBoundingClientRect().top;
  return heights.map((h, i) => {
    y += h + (i > 0 ? rowGap : 0);
    return Math.round(y);
  });
}

interface Metrics {
  /** 每行底边 */
  rows: number[];
  /** 容器放得下的上限：容器高 − 间隙 − 提示词最小高度 */
  available: number;
}

export interface CreationPanelSplitProps {
  /** 上方区域（上传区）。素材网格超过 `maxRows` 行时在内部滚动。 */
  top: ReactNode;
  /** 下方区域（提示词，<TextArea height="fill"> 或 <MentionTextArea height="fill">）。 */
  bottom: ReactNode;
  /** 上传区最多露出几行，默认 3。 */
  maxRows?: number;
  /** 提示词最小高度，默认 120。 */
  minBottomHeight?: number;
  /**
   * 拖动方式：line 电脑端的分界线；grip 手机端和触屏平板的把手（提示词卡片顶部）；
   * auto（默认）按设备自动选，主要靠手指操作的设备用 grip。
   */
  resizeHandle?: "auto" | "line" | "grip";
  /** 分界线 / 把手的读屏名称，默认 "Resize upload area"。 */
  handleLabel?: string;
  className?: string;
}

/**
 * 面板里的上传区 + 提示词组合，替代直接并排放 Upload 和 TextArea：素材多时上传区内部滚动、提示词不被挤压，两者高度可拖。
 *
 * @example
 * <CreationPanel …>
 *   <CreationModelRow … />
 *   <CreationPanelSplit
 *     top={<Upload media="r2v" files={files} onFilesChange={setFiles} />}
 *     bottom={<MentionTextArea title="Prompt" height="fill" footerEnd={prompt ? <CreationPanelExpandButton onPress={openPromptModal} /> : null} />}
 *   />
 * </CreationPanel>
 */
export function CreationPanelSplit({
  top,
  bottom,
  maxRows = 3,
  minBottomHeight = 120,
  resizeHandle = "auto",
  handleLabel = "Resize upload area",
  className,
}: CreationPanelSplitProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const coarse = useMediaQuery(COARSE);
  const isGrip = resizeHandle === "grip" || (resizeHandle === "auto" && coarse);
  const reduceMotion = useReducedMotion() ?? false;

  const [{ rows, available }, setMetrics] = useState<Metrics>({ rows: [], available: Number.POSITIVE_INFINITY });
  /** 拖动后的上方高度；null = 没拖过，露出最多能露出的行数 */
  const [topHeight, setTopHeight] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ id: number; y: number; h: number; onGrip: boolean; moved: boolean } | null>(null);
  /** 松手 / 点把手后从哪个高度弹到新高度 */
  const snapFrom = useRef<number | null>(null);
  const snapAnimation = useRef<{ stop: () => void } | null>(null);

  useLayoutEffect(() => {
    const update = () => {
      const container = containerRef.current;
      const inner = innerRef.current;
      if (!container || !inner) return;
      const next: Metrics = { rows: measureRows(inner), available: Math.max(0, container.clientHeight - GAP - minBottomHeight) };
      setMetrics((m) => (m.available === next.available && m.rows.length === next.rows.length && m.rows.every((r, i) => r === next.rows[i]) ? m : next));
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    if (innerRef.current) ro.observe(innerRef.current);
    return () => ro.disconnect();
  }, [minBottomHeight]);

  /* 高度范围：最少 1 行，最多 maxRows 行，且不超过容器放得下的上限 */
  const limit = rows[Math.min(maxRows, rows.length) - 1] ?? 0;
  const max = Math.min(limit, available);
  const min = Math.min(max, rows[0] ?? 0);
  const resizable = rows.length > 1 && max > min;
  /** 能停的整行（把手松手、键盘用） */
  const stops = rows.slice(0, maxRows).filter((r) => r <= max);
  const restHeight = isGrip ? (stops.at(-1) ?? max) : max;
  const height = rows.length === 0 ? undefined : topHeight == null ? restHeight : Math.min(max, Math.max(min, topHeight));

  // 清空素材或只剩 1 行：下次重新按默认高度显示
  const isSingle = rows.length <= 1;
  useEffect(() => {
    if (isSingle) setTopHeight(null);
  }, [isSingle]);

  /** 停到某个高度；等于默认高度时回到「没拖过」，之后加素材会自动多露出几行 */
  const settle = (next: number) => {
    snapFrom.current = topRef.current?.clientHeight ?? null;
    setTopHeight(next >= restHeight ? null : next);
  };
  useLayoutEffect(() => {
    const from = snapFrom.current;
    snapFrom.current = null;
    if (from == null || height == null || from === height || reduceMotion || !isGrip || !topRef.current) return;
    snapAnimation.current?.stop();
    snapAnimation.current = animate(topRef.current, { height: [from, height] }, SNAP);
  });
  useEffect(() => () => snapAnimation.current?.stop(), []);

  const nearestStop = (h: number) => stops.reduce((best, s) => (Math.abs(s - h) < Math.abs(best - h) ? s : best), stops[0] ?? h);

  const startDrag = (e: PointerEvent<HTMLElement>, onGrip: boolean) => {
    snapAnimation.current?.stop();
    // 按下就捕获：甩得快时，第一次移动的指针可能已经离开 8px 的间隙
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, y: e.clientY, h: topRef.current?.clientHeight ?? 0, onGrip, moved: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dy = e.clientY - d.y;
    if (!d.moved) {
      if (isGrip && Math.abs(dy) < DRAG_THRESHOLD) return;
      d.moved = true;
      setDragging(true);
    }
    setTopHeight(Math.round(Math.min(max, Math.max(min, d.h + dy))));
  };
  const onPointerUp = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    setDragging(false);
    const current = topRef.current?.clientHeight ?? 0;
    if (!d.moved) {
      // 点一下把手：不在最多行时露出最多行，已经最多时收到 1 行
      if (isGrip && d.onGrip) toggle();
      return;
    }
    if (isGrip) settle(nearestStop(current));
    else if (current >= max) setTopHeight(null);
  };
  const toggle = () => settle((topRef.current?.clientHeight ?? 0) < restHeight - 1 ? restHeight : min);

  const lineHandlers = resizable
    ? {
        onPointerDown: (e: PointerEvent<HTMLElement>) => {
          if (e.button !== 0) return;
          e.preventDefault();
          startDrag(e, false);
        },
        onPointerMove,
        onPointerUp,
        onPointerCancel: onPointerUp,
      }
    : undefined;
  /** 把手和提示词标题这一条都能拖；标题里的按钮（Tutorial 等）照常点 */
  const gripHandlers =
    isGrip && resizable
      ? {
          onPointerDown: (e: PointerEvent<HTMLElement>) => {
            if (e.button !== 0) return;
            const target = e.target as Element;
            const onGrip = target.closest(".domo-creation-split__grip") != null;
            if (!onGrip && (!target.closest(".domo-textarea__header") || target.closest("button, a, input"))) return;
            startDrag(e, onGrip);
          },
          onPointerMove,
          onPointerUp,
          onPointerCancel: onPointerUp,
        }
      : undefined;

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const current = topRef.current?.clientHeight ?? 0;
    if (isGrip && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      toggle();
      return;
    }
    const step = (dir: 1 | -1) => (isGrip ? ((dir > 0 ? stops.find((s) => s > current + 1) : stops.findLast((s) => s < current - 1)) ?? current) : current + dir * KEY_STEP);
    const next = e.key === "ArrowUp" ? step(-1) : e.key === "ArrowDown" ? step(1) : e.key === "Home" ? min : e.key === "End" ? max : null;
    if (next == null) return;
    e.preventDefault();
    settle(Math.min(max, Math.max(min, next)));
  };
  const separator = resizable
    ? ({
        role: "separator",
        "aria-orientation": "horizontal",
        "aria-label": handleLabel,
        "aria-valuemin": Math.round(min),
        "aria-valuemax": Math.round(max),
        "aria-valuenow": Math.round(height ?? 0),
        tabIndex: 0,
        onKeyDown,
      } as const)
    : undefined;

  return (
    <div
      ref={containerRef}
      className={cn("domo-creation-split relative flex min-h-0 w-full flex-1 flex-col", className)}
      data-handle={isGrip ? "grip" : "line"}
      data-resizable={resizable || undefined}
      data-dragging={dragging || undefined}
    >
      <div ref={topRef} className={cn("domo-creation-split__top min-h-0", height == null ? "shrink" : "flex-none")} style={{ height }}>
        <div ref={innerRef}>{top}</div>
      </div>
      <SplitScrollbar scrollerRef={topRef} contentRef={innerRef} />
      <div className="domo-creation-split__gap" {...(isGrip ? undefined : { ...separator, ...lineHandlers })} />
      <div className="domo-creation-split__bottom relative flex min-h-0 w-full flex-1 flex-col" style={{ minHeight: minBottomHeight }} {...gripHandlers}>
        {isGrip && resizable ? <div className="domo-creation-split__grip" {...separator} /> : null}
        {bottom}
      </div>
    </div>
  );
}

/**
 * 上传区的滚动条：4px 宽、全圆角、default/default，在面板右侧 8px 留白里（距内容和面板边各 2px）。
 * 自己画：iPhone 的 Safari 和 macOS 的 Firefox 不会一直显示系统滚动条。内容都露出来时不显示。
 */
function SplitScrollbar({ scrollerRef, contentRef }: { scrollerRef: RefObject<HTMLDivElement | null>; contentRef: RefObject<HTMLDivElement | null> }) {
  const thumbRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; top: number } | null>(null);

  const update = useCallback(() => {
    const el = scrollerRef.current;
    const thumb = thumbRef.current;
    if (!el || !thumb) return;
    const { clientHeight, scrollHeight } = el;
    const overflows = scrollHeight > clientHeight + 1;
    thumb.hidden = !overflows;
    if (!overflows) return;
    const size = (clientHeight / scrollHeight) * clientHeight;
    const scrollTop = Math.min(scrollHeight - clientHeight, Math.max(0, el.scrollTop)); // iOS 回弹时会超出范围
    thumb.style.height = `${size}px`;
    thumb.style.transform = `translateY(${(scrollTop / scrollHeight) * clientHeight}px)`;
  }, [scrollerRef]);

  useLayoutEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    ro?.observe(el);
    if (contentRef.current) ro?.observe(contentRef.current);
    return () => {
      el.removeEventListener("scroll", update);
      ro?.disconnect();
    };
  }, [scrollerRef, contentRef, update]);

  return (
    <div
      ref={thumbRef}
      hidden
      aria-hidden
      className="domo-creation-split__scrollbar"
      onPointerDown={(e) => {
        if (e.button !== 0 || !scrollerRef.current) return;
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { y: e.clientY, top: scrollerRef.current.scrollTop };
      }}
      onPointerMove={(e) => {
        const el = scrollerRef.current;
        if (drag.current && el) el.scrollTop = drag.current.top + ((e.clientY - drag.current.y) / el.clientHeight) * el.scrollHeight;
      }}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
    />
  );
}

/* ── 提示词框底部按钮 ─────────────────────────────────────────────────── */

export interface CreationPanelExpandButtonProps extends Omit<ButtonProps, "variant" | "size" | "isIconOnly" | "children"> {
  /** 读屏名称，默认 "Expand prompt"。 */
  "aria-label"?: string;
}

/**
 * 提示词框右下角的放大按钮（Figma ExpandButton，ghost xs 纯图标 FillScreenLine）：点击打开 <PromptModal>。
 * 放在 TextArea / MentionTextArea 的 `footerEnd` 里，提示词有内容后才渲染。
 */
export function CreationPanelExpandButton({ "aria-label": ariaLabel = "Expand prompt", className, ...rest }: CreationPanelExpandButtonProps) {
  return (
    <Button {...rest} variant="ghost" size="xs" isIconOnly aria-label={ariaLabel} aria-haspopup="dialog" className={cn("domo-prompt-action", className)}>
      <FillScreenLineIcon />
    </Button>
  );
}

export interface CreationPanelClearButtonProps extends Omit<ButtonProps, "variant" | "size" | "isIconOnly" | "children"> {
  /** 尺寸：面板提示词框里 xs 28（默认），提示词弹窗里电脑端 sm 32、手机端 md 36。 */
  size?: "xs" | "sm" | "md";
  /** 悬停提示和读屏名称，默认 "Clear all inputs"。 */
  label?: string;
}

/**
 * 清空按钮（↻，secondary 纯图标 ResetLine）：清掉面板里已输入的图片、视频、音频和文字，悬停提示 Clear all inputs。
 * 放在提示词框的 `footer` 里，面板有内容后才渲染。
 */
export function CreationPanelClearButton({ size = "xs", label = "Clear all inputs", className, ...rest }: CreationPanelClearButtonProps) {
  return (
    <Tooltip content={label}>
      <Button {...rest} variant="secondary" size={size} isIconOnly aria-label={label} className={cn("domo-prompt-action", className)}>
        <ResetLineIcon />
      </Button>
    </Tooltip>
  );
}
