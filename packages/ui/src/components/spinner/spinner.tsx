"use client";

import { tv, type VariantProps } from "../../lib/cn.ts";

/**
 * Spinner — Figma: Spinner 页 / 组件集 #15871:68（size=sm|md|lg）。
 * 底环 surface/tertiary 整圆 + 前景四分之一弧（12 点 → 3 点方向，圆头），整体顺时针匀速旋转，一圈 800ms；
 * 系统开启「减少动态效果」时一圈 2400ms（旋转动画写在 spinner.css）。
 * 弧线颜色用 currentColor：默认跟随父元素文字色（页面里就是 foreground），需要弱化时在父元素上设 text-*。
 */
export const spinnerStyles = tv({
  slots: {
    base: "domo-spinner inline-flex shrink-0",
    svg: "domo-spinner__svg block size-full",
    track: "stroke-surface-tertiary",
  },
  variants: {
    size: {
      sm: { base: "size-4" },
      md: { base: "size-6" },
      lg: { base: "size-8" },
    },
  },
  defaultVariants: { size: "sm" },
});

export type SpinnerSize = NonNullable<VariantProps<typeof spinnerStyles>["size"]>;

/**
 * 每档几何（px）：box 外框边长；diameter 圆环外径（Figma 描边在内侧，按图标比例四周留 1 / 1.5 / 2）；stroke 线宽。
 * 描边中线半径 = diameter / 2 − stroke / 2。
 */
const GEOMETRY: Record<SpinnerSize, { box: number; diameter: number; stroke: number }> = {
  sm: { box: 16, diameter: 14, stroke: 1.5 },
  md: { box: 24, diameter: 21, stroke: 2 },
  lg: { box: 32, diameter: 28, stroke: 2.5 },
};

export interface SpinnerProps {
  /** 尺寸，对应 Figma `size`：sm 16 / md 24 / lg 32（px 外框）。默认 `sm`。 */
  size?: SpinnerSize;
  /** 读屏文字，默认 "Loading"。 */
  "aria-label"?: string;
  /** 仅用于布局（margin、flex 等）。弧线颜色请在父元素上用 text-* 设置。 */
  className?: string;
}

/**
 * 标准加载动画：底环 + 旋转的四分之一弧。
 *
 * @example
 * <Spinner />
 * <Spinner size="lg" aria-label="Uploading" />
 * <span className="text-foreground-tertiary"><Spinner /></span>  // 弱化的弧线
 */
export function Spinner({ size = "sm", className, "aria-label": ariaLabel = "Loading" }: SpinnerProps) {
  const s = spinnerStyles({ size });
  const { box, diameter, stroke } = GEOMETRY[size];
  const c = box / 2;
  const r = diameter / 2 - stroke / 2;
  return (
    <span role="status" aria-label={ariaLabel} className={s.base({ className })}>
      <svg
        className={s.svg()}
        viewBox={`0 0 ${box} ${box}`}
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <circle className={s.track()} cx={c} cy={c} r={r} strokeWidth={stroke} />
        <path
          d={`M ${c} ${c - r} A ${r} ${r} 0 0 1 ${c + r} ${c}`}
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
