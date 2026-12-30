"use client";

import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";
import { cn } from "./cn.ts";

/** 内容很长时滑块也不小于这个高度，方便抓住 */
const MIN_THUMB = 24;

/**
 * 设计系统的滚动条（组件内部用）：4px 宽、全圆角、default/default，内容放不下时一直显示，可以拖。
 * 自己画而不用系统滚动条：各浏览器长得不一样，iPhone 的 Safari 和 macOS 的 Firefox 也不会一直显示。
 *
 * 用法：滚动容器加 `domo-scroll-area`（隐藏系统滚动条），本组件和它放在同一个 `position: relative` 的父元素里；
 * 横向位置用 `className` 调（默认贴父元素右边外侧 8px）。
 */
export function ScrollThumb({
  scrollerRef,
  contentRef,
  className,
}: {
  scrollerRef: RefObject<HTMLElement | null>;
  /** 内容元素：高度变化时更新滑块。文本框不用传，输入和重新渲染时会更新。 */
  contentRef?: RefObject<HTMLElement | null>;
  className?: string;
}) {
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
    const size = Math.max(MIN_THUMB, (clientHeight / scrollHeight) * clientHeight);
    const progress = Math.min(1, Math.max(0, el.scrollTop / (scrollHeight - clientHeight))); // iOS 回弹时会超出范围
    thumb.style.height = `${size}px`;
    thumb.style.transform = `translateY(${el.offsetTop + progress * (clientHeight - size)}px)`;
  }, [scrollerRef]);

  // 文本框内容变化不会触发 ResizeObserver：每次渲染后和输入时重新量
  useLayoutEffect(update);
  useLayoutEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    el.addEventListener("input", update);
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    ro?.observe(el);
    if (contentRef?.current) ro?.observe(contentRef.current);
    return () => {
      el.removeEventListener("scroll", update);
      el.removeEventListener("input", update);
      ro?.disconnect();
    };
  }, [scrollerRef, contentRef, update]);

  const stop = () => {
    drag.current = null;
  };
  return (
    <div
      ref={thumbRef}
      hidden
      aria-hidden
      className={cn("domo-scroll-thumb", className)}
      // 不让文本框失去焦点
      onMouseDown={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (!isPrimaryPress(e) || !scrollerRef.current) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { y: e.clientY, top: scrollerRef.current.scrollTop };
      }}
      onPointerMove={(e) => {
        const el = scrollerRef.current;
        if (!drag.current || !el) return;
        if (e.buttons === 0) return stop();
        const track = el.clientHeight - e.currentTarget.offsetHeight;
        el.scrollTop = drag.current.top + ((e.clientY - drag.current.y) / track) * (el.scrollHeight - el.clientHeight);
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
    />
  );
}

/** 按下的是主键。Mac 上 Ctrl + 点按等于右键：会弹出菜单、收不到松开，不能当成开始拖动。 */
export const isPrimaryPress = (e: { button: number; ctrlKey: boolean; pointerType: string }) => e.button === 0 && !(e.ctrlKey && e.pointerType === "mouse");
