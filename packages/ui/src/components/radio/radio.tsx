"use client";

import {
  Radio as HeroRadio,
  RadioGroup as HeroRadioGroup,
  type RadioGroupProps as HeroRadioGroupProps,
  type RadioProps as HeroRadioProps,
} from "@heroui/react";
import type { ReactNode } from "react";
import { cn, tv, type VariantProps } from "../../lib/cn.ts";

/**
 * Radio — Figma: Radio 页 / RadioItem #6023:128004（圆点本体）+ Radio #6024:372（圆点 + 文字）。
 * 包装 HeroUI v3 Radio / RadioGroup（React Aria），样式覆盖见 radio.css。Radio 必须放在 RadioGroup 里。
 */
export const radioStyles = tv({
  base: "domo-radio",
  variants: {
    size: {
      sm: "domo-radio--sm",
      md: "domo-radio--md",
    },
  },
  defaultVariants: { size: "sm" },
});

export type RadioSize = NonNullable<VariantProps<typeof radioStyles>["size"]>;

export interface RadioProps extends Omit<HeroRadioProps, "children" | "className" | "style"> {
  /** 选项取值（RadioGroup 的 value 与之对应）。 */
  value: string;
  /** 尺寸，对应 Figma `size`：sm 16px（默认）/ md 20px。 */
  size?: RadioSize;
  /** 右侧文字（Figma `Radio` 组件，Body/14-400，间距 8px）。不传时只渲染圆点，此时必须提供 `aria-label`。 */
  children?: ReactNode;
  /** 仅用于布局。 */
  className?: string;
}

/**
 * 单选项。选中为 accent 描边 + accent 实心圆点。
 *
 * @example
 * <RadioGroup aria-label="Quality" value={quality} onChange={setQuality}>
 *   <Radio value="standard">Standard</Radio>
 *   <Radio value="high">High</Radio>
 * </RadioGroup>
 */
export function Radio({ size, children, className, ...rest }: RadioProps) {
  return (
    <HeroRadio {...rest} className={radioStyles({ size, className })}>
      <HeroRadio.Content className="domo-radio__content">
        <HeroRadio.Control className="domo-radio__control">
          <HeroRadio.Indicator className="domo-radio__indicator">
            <span className="domo-radio__dot" />
          </HeroRadio.Indicator>
        </HeroRadio.Control>
        {children != null ? <span className="domo-radio__label">{children}</span> : null}
      </HeroRadio.Content>
    </HeroRadio>
  );
}

export interface RadioGroupProps extends Omit<HeroRadioGroupProps, "variant" | "className" | "style"> {
  /** 排列方向：horizontal（默认，Figma SelectionGroup type=Radio，间距 24px）/ vertical（间距 12px）。 */
  orientation?: "horizontal" | "vertical";
  /** 仅用于布局。 */
  className?: string;
}

/** 单选组（HeroUI RadioGroup）：方向键切换，value 为选中项的 value。 */
export function RadioGroup({ orientation = "horizontal", className, ...rest }: RadioGroupProps) {
  return <HeroRadioGroup {...rest} orientation={orientation} className={cn("domo-radio-group", className)} />;
}
