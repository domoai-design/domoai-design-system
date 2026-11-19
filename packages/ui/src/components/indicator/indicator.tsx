"use client";

import type { HTMLAttributes } from "react";
import { Button as AriaButton } from "react-aria-components";
import { tv, type VariantProps } from "../../lib/cn.ts";

/**
 * Indicator — Figma: Indicator 页 / IndicatorBottom 组件集 #949:6458（variant primary / secondary × hover on / off）。
 * 轮播图 / 横滑卡片底部的分页指示器。HeroUI 没有对应组件，点位用 react-aria-components Button 实现（键盘可达）。
 * - primary：圆点，当前项为白点。
 * - secondary：当前项为 32px 进度条（底轨 surface-secondary + 白色进度），用于自动播放的轮播。
 * - hover：鼠标移入时外扩为带 surface 底色的胶囊（padding 4 → 8）。
 */
export const indicatorStyles = tv({
  slots: {
    base: [
      "domo-indicator inline-flex shrink-0 items-center gap-1 rounded-full p-1 backdrop-blur-4xl",
      "transition-[padding,background-color] duration-150 ease-out motion-reduce:transition-none",
      "hover:bg-surface hover:p-2 data-[hovered=true]:bg-surface data-[hovered=true]:p-2",
    ],
    dot: [
      "relative block h-1.5 shrink-0 overflow-hidden rounded-full outline-none",
      "transition-[width,background-color] duration-250 ease-out motion-reduce:transition-none",
      "data-[focus-visible]:focus-ring cursor-(--cursor-interactive)",
    ],
    progress: "absolute inset-y-0 left-0 rounded-full bg-foreground",
  },
  variants: {
    variant: { primary: {}, secondary: {} },
    isSelected: { true: {}, false: { dot: "w-1.5 bg-surface-secondary" } },
  },
  compoundVariants: [
    { variant: "primary", isSelected: true, class: { dot: "w-1.5 bg-foreground" } },
    { variant: "secondary", isSelected: true, class: { dot: "w-8 bg-surface-secondary" } },
  ],
  defaultVariants: { variant: "primary", isSelected: false },
});

type IndicatorStyleProps = VariantProps<typeof indicatorStyles>;
export type IndicatorVariant = NonNullable<IndicatorStyleProps["variant"]>;

export interface IndicatorProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "className" | "children"> {
  /** 样式，对应 Figma `variant`：primary 圆点 / secondary 当前项为进度条。默认 `primary`。 */
  variant?: IndicatorVariant;
  /** 总页数（点的数量）。 */
  total: number;
  /** 当前页（从 0 开始）。 */
  selectedIndex: number;
  /** 点击某个点时回调（传入页码）。不传时点位仅展示、不可交互。 */
  onChange?: (index: number) => void;
  /** secondary 当前项的进度（0–1），通常随自动播放计时更新。默认 1（填满）。 */
  progress?: number;
  /** 强制显示 hover 外观（对应 Figma `hover=on`），例如触屏设备上常显。默认跟随鼠标悬停。 */
  isHovered?: boolean;
  /** 每个点的无障碍名称，默认 `Go to slide N`。 */
  getItemLabel?: (index: number) => string;
  /** 仅用于布局（定位等）。 */
  className?: string;
}

/**
 * 轮播分页指示器。
 *
 * @example
 * <Indicator total={4} selectedIndex={index} onChange={setIndex} />
 * <Indicator variant="secondary" total={4} selectedIndex={index} progress={elapsed / duration} onChange={setIndex} />
 */
export function Indicator({
  variant,
  total,
  selectedIndex,
  onChange,
  progress = 1,
  isHovered,
  getItemLabel = (i) => `Go to slide ${i + 1}`,
  className,
  ...rest
}: IndicatorProps) {
  const s = indicatorStyles({ variant });
  const ratio = Math.min(1, Math.max(0, progress));
  return (
    <div role="group" aria-label={onChange ? "Slides" : `Slide ${selectedIndex + 1} of ${total}`} {...rest} data-hovered={isHovered || undefined} className={s.base({ className })}>
      {Array.from({ length: total }, (_, i) => {
        const isSelected = i === selectedIndex;
        const dotClass = indicatorStyles({ variant, isSelected }).dot();
        const fill =
          variant === "secondary" && isSelected ? <span className={s.progress()} style={{ width: `${ratio * 100}%` }} /> : null;
        return onChange ? (
          <AriaButton key={i} aria-label={getItemLabel(i)} aria-current={isSelected || undefined} onPress={() => onChange(i)} className={dotClass}>
            {fill}
          </AriaButton>
        ) : (
          <span key={i} aria-hidden className={dotClass}>
            {fill}
          </span>
        );
      })}
    </div>
  );
}
