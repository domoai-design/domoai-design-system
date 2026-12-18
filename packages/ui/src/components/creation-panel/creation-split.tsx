"use client";

import { FillScreenLineIcon, SmallScreenLineIcon } from "@domoai/icons";
import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "../../lib/cn.ts";
import { Button } from "../button/button.tsx";
import { CreationPanelContext } from "./creation-panel.tsx";

/**
 * 上传区 + 提示词（Web UI A018「拖拽交互」#12428:178684）：
 * - 提示词占满剩余高度，最小 120（TextArea 最小高度）；上传区按内容撑高，放不下时在内部滚动（滚动条在面板右侧留白里）。
 * - 上传区出现滚动后，两者之间 8px 的间隙可以上下拖：悬停 / 拖动时显示 2px 的线（foreground/muted）和上下移动光标；
 *   往下拖露出更多素材、提示词变矮（不小于 120），往上拖提示词变高（上传区不小于 120 或内容高度）。
 * - 键盘：Tab 聚焦分界线后 ↑ / ↓ 每次 16px，Home / End 到最小 / 最大。
 */

/** 两块之间的间隙 = 内容区 gap space/8 */
const GAP = 8;
const KEY_STEP = 16;

export interface CreationPanelSplitProps {
  /** 上方区域（上传区）。内容超出时在内部滚动。 */
  top: ReactNode;
  /** 下方区域（提示词，<TextArea height="fill"> 或 MentionTextArea）。放大提示词时只显示这一块。 */
  bottom: ReactNode;
  /** 下方最小高度，默认 120（TextArea 最小高度）。 */
  minBottomHeight?: number;
  /** 上方最小高度（内容更矮时取内容高度），默认 120。 */
  minTopHeight?: number;
  /** 分界线的读屏名称，默认 "Resize upload area"。 */
  handleLabel?: string;
  className?: string;
}

/**
 * 面板里的上传区 + 提示词组合，替代直接并排放 Upload 和 TextArea：素材多时上传区内部滚动、提示词不被挤压，分界线可拖。
 *
 * @example
 * <CreationPanel …>
 *   <CreationPanelItem … />
 *   <CreationPanelSplit
 *     top={<Upload media="r2v" files={files} onFilesChange={setFiles} />}
 *     bottom={<TextArea title="Prompt" height="fill" />}
 *   />
 * </CreationPanel>
 */
export function CreationPanelSplit({ top, bottom, minBottomHeight = 120, minTopHeight = 120, handleLabel = "Resize upload area", className }: CreationPanelSplitProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  /** 拖动后的上方高度；null = 按内容（放不下时被提示词最小高度压缩） */
  const [topHeight, setTopHeight] = useState<number | null>(null);
  const [overflowing, setOverflowing] = useState(false);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ y: number; h: number } | null>(null);

  /** 上方可取的高度范围：最小 min(内容, minTop)，最大 min(内容, 容器 − 间隙 − 提示词最小高度) */
  const bounds = useCallback(() => {
    const natural = innerRef.current?.offsetHeight ?? 0;
    const container = containerRef.current?.clientHeight ?? 0;
    const max = Math.max(0, Math.min(natural, container - GAP - minBottomHeight));
    const min = Math.min(max, natural, minTopHeight);
    return { min, max, natural };
  }, [minBottomHeight, minTopHeight]);

  // 内容或容器尺寸变化：判断是否溢出；拖动过的高度夹回范围（素材删光后自动回到按内容）
  useLayoutEffect(() => {
    const update = () => {
      const el = topRef.current;
      if (!el) return;
      const { min, max, natural } = bounds();
      setOverflowing(natural > el.clientHeight + 1);
      setTopHeight((h) => (h == null ? h : natural <= max && h >= natural ? null : Math.min(max, Math.max(min, h))));
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    if (innerRef.current) ro.observe(innerRef.current);
    return () => ro.disconnect();
  }, [bounds]);

  const resizable = overflowing || topHeight != null;

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!resizable || e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, h: topRef.current?.clientHeight ?? 0 };
    setDragging(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const { min, max } = bounds();
    setTopHeight(Math.round(Math.min(max, Math.max(min, drag.current.h + e.clientY - drag.current.y))));
  };
  const onPointerEnd = () => {
    drag.current = null;
    setDragging(false);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!resizable) return;
    const { min, max } = bounds();
    const current = topRef.current?.clientHeight ?? 0;
    const next =
      e.key === "ArrowUp" ? current - KEY_STEP : e.key === "ArrowDown" ? current + KEY_STEP : e.key === "Home" ? min : e.key === "End" ? max : null;
    if (next == null) return;
    e.preventDefault();
    setTopHeight(Math.min(max, Math.max(min, next)));
  };

  const { min, max } = resizable ? bounds() : { min: 0, max: 0 };
  return (
    <div ref={containerRef} className={cn("domo-creation-split flex min-h-0 w-full flex-1 flex-col", className)}>
      <div
        ref={topRef}
        className={cn("domo-creation-split__top min-h-0", topHeight == null && "shrink")}
        style={topHeight == null ? undefined : { height: topHeight, flex: "none" }}
      >
        <div ref={innerRef}>{top}</div>
      </div>
      {/* 间隙即分界线：只有上传区出现滚动（或拖动过）时可拖 */}
      <div
        className="domo-creation-split__handle"
        data-resizable={resizable || undefined}
        data-dragging={dragging || undefined}
        role={resizable ? "separator" : undefined}
        aria-orientation={resizable ? "horizontal" : undefined}
        aria-label={resizable ? handleLabel : undefined}
        aria-valuemin={resizable ? Math.round(min) : undefined}
        aria-valuemax={resizable ? Math.round(max) : undefined}
        aria-valuenow={resizable ? Math.round(topRef.current?.clientHeight ?? 0) : undefined}
        tabIndex={resizable ? 0 : undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
      />
      <CreationPanelPrompt className="domo-creation-split__bottom" style={{ minHeight: minBottomHeight }}>
        {bottom}
      </CreationPanelPrompt>
    </div>
  );
}

export interface CreationPanelPromptProps {
  /** 提示词输入框（<TextArea height="fill">）。 */
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/**
 * 标记面板里的提示词区：占满剩余高度；提示词放大（<CreationPanelExpandButton>）时内容区只保留这一块。
 * 用 <CreationPanelSplit> 时它的下方已经是提示词区，不用再包。
 */
export function CreationPanelPrompt({ children, className, style }: CreationPanelPromptProps) {
  return (
    <div className={cn("domo-creation-panel__prompt flex min-h-0 w-full flex-1 flex-col", className)} style={style}>
      {children}
    </div>
  );
}

export interface CreationPanelExpandButtonProps {
  /** 读屏名称：[放大时, 还原时]，默认 ["Expand prompt", "Collapse prompt"]。 */
  labels?: [expand: string, collapse: string];
  className?: string;
}

/**
 * 提示词右下角的放大 / 还原按钮（Figma CreationPanel omni-reference 提示词右下角，ghost xs 纯图标）：
 * 点一下提示词放大占满内容区（盖住模型行和上传区），图标换成 SmallScreenLine；再点还原。
 * 只在有内容（素材或文字）时显示——由使用方按内容决定是否渲染；清空时记得收起（CreationPanel `isPromptExpanded`）。
 * 必须放在 <CreationPanel> 里。
 */
export function CreationPanelExpandButton({ labels = ["Expand prompt", "Collapse prompt"], className }: CreationPanelExpandButtonProps) {
  const panel = useContext(CreationPanelContext);
  const expanded = Boolean(panel?.promptExpanded);
  // 卸载（内容被清空、按钮隐藏）时收起，避免停在放大状态却没有还原按钮
  const setRef = useRef(panel?.setPromptExpanded);
  setRef.current = panel?.setPromptExpanded;
  useEffect(() => () => setRef.current?.(false), []);
  return (
    <Button
      variant="ghost"
      size="xs"
      isIconOnly
      aria-label={expanded ? labels[1] : labels[0]}
      aria-pressed={expanded}
      onPress={() => panel?.setPromptExpanded?.(!expanded)}
      className={className}
    >
      {expanded ? <SmallScreenLineIcon /> : <FillScreenLineIcon />}
    </Button>
  );
}
