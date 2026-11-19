"use client";

import { Separator as HeroSeparator } from "@heroui/react";
import type { ReactNode } from "react";
import { cn } from "../../lib/cn.ts";

/**
 * Separator — Figma: Separator 页 / Separator 组件集 #9608:136704
 * （variant primary / secondary / tertiary × orientation horizontal / vertical，可带中间文字 showText / text）。
 * 基于 HeroUI v3 Separator，样式见 separator.css。
 */

export type SeparatorVariant = "primary" | "secondary" | "tertiary";
export type SeparatorOrientation = "horizontal" | "vertical";

const HERO_VARIANT = { primary: "default", secondary: "secondary", tertiary: "tertiary" } as const;

export interface SeparatorProps {
  /** 线条强度，对应 Figma `variant`：primary（border，20% 白）/ secondary（border-secondary，10%）/ tertiary（border-tertiary，5%）。默认 `primary`。 */
  variant?: SeparatorVariant;
  /** 方向，对应 Figma `orientation`。horizontal 撑满父容器宽度；vertical 撑满父容器（flex 行）高度。默认 `horizontal`。 */
  orientation?: SeparatorOrientation;
  /** 中间文字（如 "OR"），对应 Figma `showText` + `text`。不传则只显示线条。 */
  children?: ReactNode;
  /** 纯装饰（对辅助技术隐藏）。只对不带文字的分割线生效。 */
  isDecorative?: boolean;
  /** 仅用于布局（margin、宽高约束）。 */
  className?: string;
}

/**
 * 分割线。
 *
 * @example
 * <Separator />
 * <Separator variant="secondary">OR</Separator>
 * <div className="flex h-6 items-center gap-3">A<Separator orientation="vertical" />B</div>
 */
export function Separator({ variant = "primary", orientation = "horizontal", children, isDecorative, className }: SeparatorProps) {
  const line = cn("domo-separator", `domo-separator--${variant}`);
  if (children == null || children === false) {
    return <HeroSeparator orientation={orientation} variant={HERO_VARIANT[variant]} isDecorative={isDecorative} className={cn(line, className)} />;
  }
  return (
    <div className={cn("domo-separator-text", `domo-separator-text--${orientation}`, className)} data-orientation={orientation}>
      <HeroSeparator isDecorative orientation={orientation} variant={HERO_VARIANT[variant]} className={cn(line, "domo-separator__line")} />
      <span className="domo-separator__text">{children}</span>
      <HeroSeparator isDecorative orientation={orientation} variant={HERO_VARIANT[variant]} className={cn(line, "domo-separator__line")} />
    </div>
  );
}
