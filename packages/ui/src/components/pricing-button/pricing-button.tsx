"use client";

import type { ReactNode } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { tv } from "../../lib/cn.ts";

/**
 * PricingButton — Figma: PricingButton 组件集 #3508:32930（state default / hover / current / disabled）。
 * 价格卡专用的购买按钮：44px 高、12px 圆角、白底黑字；与通用 Button（胶囊形）不同。
 */
export const pricingButtonStyles = tv({
  base: "flex h-11 w-full cursor-pointer items-center justify-center gap-1 rounded-lg px-4 typo-body-16-500 outline-none transition-colors data-[focus-visible]:focus-ring",
  variants: {
    state: {
      default:
        "bg-extended-white text-extended-white-foreground data-[hovered]:bg-extended-white-hover data-[pressed]:bg-extended-white-hover data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
      // 当前套餐：中性底 + 50% 透明白字，不可点
      current: "cursor-default bg-default text-foreground [&>span]:opacity-50",
    },
  },
  defaultVariants: { state: "default" },
});

export interface PricingButtonProps extends Omit<AriaButtonProps, "className" | "children" | "style"> {
  /** 是否为用户当前套餐（Figma state=current），此时按钮不可点。 */
  isCurrent?: boolean;
  children: ReactNode;
  /** 仅用于布局。 */
  className?: string;
}

/**
 * @example
 * <PricingButton onPress={checkout}>Get Pro</PricingButton>
 * <PricingButton isCurrent>Current</PricingButton>
 */
export function PricingButton({ isCurrent, children, className, isDisabled, ...rest }: PricingButtonProps) {
  return (
    <AriaButton
      {...rest}
      isDisabled={isDisabled || isCurrent}
      aria-current={isCurrent ? "true" : undefined}
      className={pricingButtonStyles({ state: isCurrent ? "current" : "default", className })}
    >
      <span>{children}</span>
    </AriaButton>
  );
}
