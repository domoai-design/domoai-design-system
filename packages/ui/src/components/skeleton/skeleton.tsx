"use client";

import { Skeleton as HeroSkeleton } from "@heroui/react";
import type { CSSProperties } from "react";
import { tv, type VariantProps } from "../../lib/cn.ts";

/**
 * Skeleton — Figma: Skeleton 页 #11063:228333
 * （SkeletonCard #11063:228408 / SkeletonTextContent #11063:228425 / SkeletonUserProfile #11063:228456 / SkeletonListItems #11063:228481）。
 *
 * - 色块：surface/tertiary（白 10%），无描边。
 * - 动画：Figma 每个组件集的 `type=start / end` 是同一段扫光动画的首尾两帧——一条白 0 → 5% → 0 的线性渐变高光，
 *   从左侧外面（start）扫到右侧外面（end），只在色块范围内可见。代码用 HeroUI `shimmer` 动画实现（高光色改为 surface/muted 白 5%）。
 *   静止时（start 帧 / 关闭动画）只显示色块。
 * - 包装 HeroUI `Skeleton`（.skeleton / .skeleton--shimmer / --pulse / --none），覆盖见 skeleton.css。
 */
export const skeletonStyles = tv({
  base: "domo-skeleton",
  variants: {
    radius: {
      /** radius/xs 2px：文本行（SkeletonTextContent、SkeletonListItems） */
      xs: "domo-skeleton--radius-xs",
      /** radius/md 8px：图片、图标块 */
      md: "domo-skeleton--radius-md",
      /** 全圆：头像、胶囊形文本行（SkeletonCard、SkeletonUserProfile） */
      full: "domo-skeleton--radius-full",
    },
  },
  defaultVariants: { radius: "md" },
});

export type SkeletonRadius = NonNullable<VariantProps<typeof skeletonStyles>["radius"]>;
export type SkeletonAnimation = "shimmer" | "pulse" | "none";

export interface SkeletonProps {
  /** 动画方式。默认 `shimmer`（扫光，对应 Figma type=start → end）；`pulse` 呼吸；`none` 静止（对应 start 帧）。 */
  animationType?: SkeletonAnimation;
  /** 圆角：`xs` 2px 文本行 / `md` 8px 图片与图标（默认）/ `full` 头像与胶囊行。 */
  radius?: SkeletonRadius;
  /** 仅用于布局：宽高（如 `h-[66px] w-full`）、margin、flex。不要改颜色。 */
  className?: string;
  /** 动态宽度等布局样式（如按百分比设置宽度）。 */
  style?: CSSProperties;
}

/**
 * 基础骨架块。尺寸由 className 决定。
 *
 * @example
 * <Skeleton className="h-[66px] w-full" />
 * <Skeleton radius="full" className="size-6" />
 */
export function Skeleton({ animationType = "shimmer", radius, className, style }: SkeletonProps) {
  return <HeroSkeleton aria-hidden animationType={animationType} className={skeletonStyles({ radius, className })} style={style} />;
}
