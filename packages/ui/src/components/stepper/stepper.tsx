"use client";

import { MinusLineIcon, PlusLineIcon } from "@domoai/icons";
import type { ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components";
import { tv } from "../../lib/cn.ts";

/**
 * Stepper — 数量加减器。Figma：Pricing 组件 Team 卡片中的 UploadPlan（DomoAI Web UI V3.0 #14208:80834）。
 * 设计系统中暂无独立组件，Figma 需要补一个组件集（见 COMPONENTS.md 待办）。
 */
export const stepperStyles = tv({
  slots: {
    base: "flex h-10 w-full items-center justify-between overflow-hidden rounded-lg border border-border-secondary bg-default",
    button:
      "flex h-full w-11 shrink-0 cursor-pointer items-center justify-center text-foreground outline-none transition-colors data-[hovered]:bg-default-hover data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[focus-visible]:focus-ring",
    value: "typo-body-14-500 text-foreground tabular-nums",
  },
});

export interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** 中间显示的文字，默认显示数字。例：(v) => `${v} Seats` */
  formatValue?: (value: number) => ReactNode;
  /** 无障碍名称，例如 "Seats" */
  "aria-label": string;
  /** 仅用于布局。 */
  className?: string;
}

/**
 * @example
 * <Stepper aria-label="Seats" value={seats} min={3} onChange={setSeats} formatValue={(v) => `${v} Seats`} />
 */
export function Stepper({ value, onChange, min = 0, max = Number.POSITIVE_INFINITY, step = 1, formatValue, className, ...rest }: StepperProps) {
  const s = stepperStyles();
  return (
    <div role="group" aria-label={rest["aria-label"]} className={s.base({ className })}>
      <AriaButton aria-label="Decrease" className={s.button()} isDisabled={value - step < min} onPress={() => onChange(Math.max(min, value - step))}>
        <MinusLineIcon size={14} />
      </AriaButton>
      <output aria-live="polite" className={s.value()}>
        {formatValue ? formatValue(value) : value}
      </output>
      <AriaButton aria-label="Increase" className={s.button()} isDisabled={value + step > max} onPress={() => onChange(Math.min(max, value + step))}>
        <PlusLineIcon size={14} />
      </AriaButton>
    </div>
  );
}
