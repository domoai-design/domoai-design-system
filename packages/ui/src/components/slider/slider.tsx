"use client";

import type { ReactNode } from "react";
import { Slider as AriaSlider, SliderThumb, SliderTrack } from "react-aria-components";
import { tv } from "../../lib/cn.ts";

/**
 * Slider（分档滑块）— Figma：Slider 手柄 #7464:116703；分档样式取自 Pricing 组件 Pro 卡片（DomoAI Web UI V3.0 #14208:80833）。
 * 值是档位序号 0…n-1，`marks` 决定档位数量和下方标签。
 */
export const sliderStyles = tv({
  slots: {
    base: "flex w-full flex-col gap-2",
    // SliderTrack 本身就是控件区（RAC 会给它加 position: relative 行内样式）
    control: "relative h-1.5 w-full cursor-pointer",
    bar: "absolute inset-0 rounded-full bg-surface-tertiary",
    fill: "absolute inset-y-0 left-0 rounded-full bg-accent",
    // 手柄活动区左右各缩进 8px，让手柄（16px）在两端时刚好贴边，与 Figma 一致
    thumbArea: "pointer-events-none absolute inset-y-0 left-2 right-2",
    thumb:
      "pointer-events-auto top-1/2 size-4 cursor-grab rounded-full bg-foreground shadow-100 outline-none data-[dragging]:cursor-grabbing data-[focus-visible]:focus-ring",
    marks: "flex w-full items-center justify-between",
    mark: "flex items-center gap-0.5 typo-body-12-500 text-foreground-muted",
    markActive: "flex items-center gap-0.5 typo-body-12-700 text-foreground",
  },
});

export interface SliderMark {
  label: ReactNode;
  /** 选中时标签前的图标（如 CreditLine） */
  activeIcon?: ReactNode;
}

export interface SliderProps {
  marks: SliderMark[];
  /** 当前档位序号（受控） */
  value: number;
  onChange: (index: number) => void;
  "aria-label": string;
  isDisabled?: boolean;
  /** 仅用于布局。 */
  className?: string;
}

/**
 * @example
 * <Slider aria-label="Monthly credits" marks={[{ label: "8,000" }, { label: "16,000" }, { label: "24,000" }]} value={tier} onChange={setTier} />
 */
export function Slider({ marks, value, onChange, isDisabled, className, ...rest }: SliderProps) {
  const s = sliderStyles();
  const max = Math.max(0, marks.length - 1);
  const pct = max === 0 ? 0 : value / max;
  return (
    <AriaSlider
      aria-label={rest["aria-label"]}
      minValue={0}
      maxValue={max}
      step={1}
      value={value}
      onChange={(v) => onChange(v)}
      isDisabled={isDisabled}
      className={s.base({ className })}
    >
      <SliderTrack className={s.control()}>
        <div className={s.bar()} />
        <div className={s.fill()} style={{ width: `calc(${pct} * (100% - 16px) + 16px)` }} />
        <div className={s.thumbArea()}>
          <SliderThumb className={s.thumb()} />
        </div>
      </SliderTrack>
      <div className={s.marks()} aria-hidden>
        {marks.map((m, i) => (
          <span key={i} className={i === value ? s.markActive() : s.mark()}>
            {i === value ? m.activeIcon : null}
            {m.label}
          </span>
        ))}
      </div>
    </AriaSlider>
  );
}
