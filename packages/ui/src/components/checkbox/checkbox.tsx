"use client";

import { CheckSmallLineIcon } from "@domoai/icons";
import {
  Checkbox as HeroCheckbox,
  CheckboxGroup as HeroCheckboxGroup,
  type CheckboxGroupProps as HeroCheckboxGroupProps,
  type CheckboxProps as HeroCheckboxProps,
} from "@heroui/react";
import type { ReactNode } from "react";
import { cn, tv, type VariantProps } from "../../lib/cn.ts";

/**
 * Checkbox — Figma: Radio 页 / CheckboxItem #683:1046（方框本体）+ Checkbox #683:1075（方框 + 文字）。
 * 包装 HeroUI v3 Checkbox（React Aria CheckboxField），样式覆盖见 checkbox.css。
 */
export const checkboxStyles = tv({
  base: "domo-checkbox",
  variants: {
    variant: {
      default: "domo-checkbox--default",
      assets: "domo-checkbox--assets",
    },
    size: {
      sm: "domo-checkbox--sm",
      md: "domo-checkbox--md",
    },
  },
  defaultVariants: { variant: "default", size: "sm" },
});

type CheckboxStyleProps = VariantProps<typeof checkboxStyles>;
export type CheckboxVariant = NonNullable<CheckboxStyleProps["variant"]>;
export type CheckboxSize = NonNullable<CheckboxStyleProps["size"]>;

export interface CheckboxProps extends Omit<HeroCheckboxProps, "variant" | "children" | "className" | "style"> {
  /**
   * 外观，对应 Figma `variant`：
   * - `default`（默认）：透明底 + 20% 白描边，用于表单、列表。
   * - `assets`：黑 40% 底 + 白描边、尺寸大一号（18 / 26px），叠在图片 / 视频缩略图上做多选。
   */
  variant?: CheckboxVariant;
  /** 尺寸，对应 Figma `size`：sm（默认，default 16px / assets 18px）/ md（default 20px / assets 26px）。 */
  size?: CheckboxSize;
  /** 右侧文字（Figma `Checkbox` 组件，Body/14-400，间距 8px）。不传时只渲染方框，此时必须提供 `aria-label`。 */
  children?: ReactNode;
  /** 仅用于布局（margin、flex 等）。 */
  className?: string;
}

/**
 * DomoAI Checkbox（圆形勾选框）。选中 / 半选为 accent 实心底 + 黑色图标。
 *
 * @example
 * <Checkbox isSelected={agree} onChange={setAgree}>I agree to the Terms</Checkbox>
 * <Checkbox variant="assets" size="md" aria-label="Select image" />
 * <Checkbox isIndeterminate aria-label="Select all" />
 */
export function Checkbox({ variant, size, children, className, ...rest }: CheckboxProps) {
  return (
    <HeroCheckbox {...rest} className={checkboxStyles({ variant, size, className })}>
      <HeroCheckbox.Content className="domo-checkbox__content">
        <HeroCheckbox.Control className="domo-checkbox__control">
          <HeroCheckbox.Indicator className="domo-checkbox__indicator">
            {({ isSelected, isIndeterminate }) =>
              isIndeterminate ? <span className="domo-checkbox__bar" /> : isSelected ? <CheckSmallLineIcon /> : null
            }
          </HeroCheckbox.Indicator>
        </HeroCheckbox.Control>
        {children != null ? <span className="domo-checkbox__label">{children}</span> : null}
      </HeroCheckbox.Content>
    </HeroCheckbox>
  );
}

export interface CheckboxGroupProps extends Omit<HeroCheckboxGroupProps, "variant" | "className" | "style"> {
  /** 排列方向：horizontal（默认，Figma SelectionGroup type=Checkbox，间距 24px）/ vertical（间距 12px）。 */
  orientation?: "horizontal" | "vertical";
  /** 仅用于布局。 */
  className?: string;
}

/**
 * 多选组（HeroUI CheckboxGroup）。value 为选中项的 value 数组；子元素放 <Checkbox value="…">。
 * 需要可见标题时用 aria-labelledby 关联，或直接传 aria-label。
 *
 * @example
 * <CheckboxGroup aria-label="Output" value={formats} onChange={setFormats}>
 *   <Checkbox value="mp4">MP4</Checkbox>
 *   <Checkbox value="gif">GIF</Checkbox>
 * </CheckboxGroup>
 */
export function CheckboxGroup({ orientation = "horizontal", className, ...rest }: CheckboxGroupProps) {
  return (
    <HeroCheckboxGroup {...rest} className={cn("domo-checkbox-group", `domo-checkbox-group--${orientation}`, className)} />
  );
}
