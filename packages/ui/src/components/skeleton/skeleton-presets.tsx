"use client";

import type { CSSProperties, ReactNode } from "react";
import { cn } from "../../lib/cn.ts";
import { Skeleton, type SkeletonAnimation } from "./skeleton.tsx";

interface PresetBaseProps {
  /** 动画方式，传给内部每个色块。默认 `shimmer`。 */
  animationType?: SkeletonAnimation;
  /** 读屏文字，默认 "Loading"。 */
  "aria-label"?: string;
  /** 仅用于布局（宽度、margin、flex）。 */
  className?: string;
}

/** 文本行宽度：按 Figma 中每行宽度 ÷ 容器宽度换算成百分比，容器变宽时比例不变。 */
const pct = (w: number, of: number): CSSProperties => ({ width: `${(w / of) * 100}%` });

function Root({ className, label, children }: { className?: string; label?: string; children: ReactNode }) {
  return (
    <div role="status" aria-busy="true" aria-label={label ?? "Loading"} className={className}>
      {children}
    </div>
  );
}

/* ── SkeletonCard（#11063:228408）：130 × 120，内边距 8、间距 8；图片 66px 高 + 3 行胶囊文本 ── */
const CARD_LINES = [65, 80, 51];
export interface SkeletonCardProps extends PresetBaseProps {}

/**
 * 卡片骨架：上图下文。宽度跟随父容器（Figma 130px）。
 * @example <SkeletonCard className="w-[130px]" />
 */
export function SkeletonCard({ animationType, className, "aria-label": label }: SkeletonCardProps) {
  return (
    <Root label={label} className={cn("flex w-full flex-col gap-2 overflow-clip rounded-md p-2", className)}>
      <Skeleton animationType={animationType} radius="md" className="h-[66px] w-full" />
      <div className="flex flex-col gap-1.5">
        {CARD_LINES.map((w, i) => (
          <Skeleton key={i} animationType={animationType} radius="full" className="h-1.5" style={pct(w, 114)} />
        ))}
      </div>
    </Root>
  );
}

/* ── SkeletonTextContent（#11063:228425）：5 行，6px 高、间距 6、圆角 2 ── */
const TEXT_LINES = [149, 121, 90, 149, 66];
export interface SkeletonTextContentProps extends PresetBaseProps {
  /** 行数，默认 5（按 Figma 的 5 行长度循环）。 */
  lines?: number;
}

/**
 * 段落骨架。宽度跟随父容器（Figma 149px）。
 * @example <SkeletonTextContent lines={3} />
 */
export function SkeletonTextContent({ animationType, className, lines = 5, "aria-label": label }: SkeletonTextContentProps) {
  return (
    <Root label={label} className={cn("flex w-full flex-col gap-1.5", className)}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} animationType={animationType} radius="xs" className="h-1.5" style={pct(TEXT_LINES[i % TEXT_LINES.length]!, 149)} />
      ))}
    </Root>
  );
}

/* ── SkeletonUserProfile（#11063:228456）：24px 圆形头像 + 两行胶囊文本（65 / 47px） ── */
export interface SkeletonUserProfileProps extends PresetBaseProps {}

/**
 * 用户信息骨架：头像 + 名字 + 副标题。
 * @example <SkeletonUserProfile />
 */
export function SkeletonUserProfile({ animationType, className, "aria-label": label }: SkeletonUserProfileProps) {
  return (
    <Root label={label} className={cn("flex items-center gap-2", className)}>
      <Skeleton animationType={animationType} radius="full" className="size-6 shrink-0" />
      <div className="flex flex-col gap-1">
        <Skeleton animationType={animationType} radius="full" className="h-1.5 w-[65px]" />
        <Skeleton animationType={animationType} radius="full" className="h-1.5 w-[47px]" />
      </div>
    </Root>
  );
}

/* ── SkeletonListItems（#11063:228481）：3 行，每行 24px 方形图标 + 两行文本（圆角 2），行距 8 ── */
export interface SkeletonListItemsProps extends PresetBaseProps {
  /** 行数，默认 3。 */
  rows?: number;
}

/**
 * 列表骨架。宽度跟随父容器（Figma 239px）。
 * @example <SkeletonListItems rows={5} />
 */
export function SkeletonListItems({ animationType, className, rows = 3, "aria-label": label }: SkeletonListItemsProps) {
  return (
    <Root label={label} className={cn("flex w-full flex-col gap-2", className)}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-2">
          <Skeleton animationType={animationType} radius="md" className="size-6 shrink-0" />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Skeleton animationType={animationType} radius="xs" className="h-1.5 w-full" />
            <Skeleton animationType={animationType} radius="xs" className="h-1.5" style={pct(168, 207)} />
          </div>
        </div>
      ))}
    </Root>
  );
}
