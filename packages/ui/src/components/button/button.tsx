"use client";

import { Button as HeroButton, type ButtonProps as HeroButtonProps } from "@heroui/react";
import type { ReactNode } from "react";
import { tv, type VariantProps } from "../../lib/cn.ts";

/**
 * 样式类生成器。类名对应 button.css 中的定义；颜色与尺寸全部来自设计 Token。
 */
export const buttonStyles = tv({
  base: "domo-button",
  variants: {
    variant: {
      primary: "domo-button--primary",
      secondary: "domo-button--secondary",
      outline: "domo-button--outline",
      ghost: "domo-button--ghost",
      "primary-white": "domo-button--primary-white",
      "primary-danger": "domo-button--primary-danger",
      "secondary-black": "domo-button--secondary-black",
      "outline-accent": "domo-button--outline-accent",
      "outline-danger": "domo-button--outline-danger",
      "ghost-danger": "domo-button--ghost-danger",
    },
    size: {
      xs: "domo-button--xs",
      sm: "domo-button--sm",
      md: "domo-button--md",
      lg: "domo-button--lg",
    },
    isIconOnly: { true: "domo-button--icon-only" },
    fullWidth: { true: "domo-button--full-width" },
  },
  defaultVariants: { variant: "primary", size: "md" },
});

type ButtonStyleProps = VariantProps<typeof buttonStyles>;

export type ButtonVariant = NonNullable<ButtonStyleProps["variant"]>;
export type ButtonSize = NonNullable<ButtonStyleProps["size"]>;

export interface ButtonProps extends Omit<HeroButtonProps, "variant" | "size" | "isIconOnly" | "fullWidth" | "children" | "className"> {
  /** 视觉样式，对应 Figma `variant`。默认 `primary`。 */
  variant?: ButtonVariant;
  /** 尺寸，对应 Figma `size`：xs 28 / sm 32 / md 36 / lg 44（px 高）。默认 `md`。 */
  size?: ButtonSize;
  /** 纯图标按钮（正方形）。此时 children 传图标，并且必须提供 `aria-label`。对应 Figma `isIconOnly`。 */
  isIconOnly?: boolean;
  /** 撑满父容器宽度。 */
  fullWidth?: boolean;
  /** 文字左侧图标（对应 Figma `showStartIcon`）。传 @domoai/icons 中的图标，尺寸由按钮自动控制。 */
  startIcon?: ReactNode;
  /** 文字右侧图标（对应 Figma `showEndIcon`）。 */
  endIcon?: ReactNode;
  children?: ReactNode;
  /** 仅用于布局（margin、flex 等）。不要用它改颜色、圆角、尺寸——那样会偏离设计规范。 */
  className?: string;
}

/**
 * DomoAI Button。
 *
 * @example
 * <Button variant="primary" startIcon={<CubeLineIcon />} onPress={submit}>生成</Button>
 * <Button variant="ghost" size="sm" isIconOnly aria-label="更多"><MoreIcon /></Button>
 */
export function Button({ variant, size, isIconOnly, fullWidth, startIcon, endIcon, children, className, ...rest }: ButtonProps) {
  return (
    <HeroButton
      {...rest}
      isIconOnly={isIconOnly}
      fullWidth={fullWidth}
      className={buttonStyles({ variant, size, isIconOnly, fullWidth, className })}
    >
      {isIconOnly ? (
        children
      ) : (
        <>
          {startIcon}
          {children}
          {endIcon}
        </>
      )}
    </HeroButton>
  );
}
