"use client";

import { Link as HeroLink } from "@heroui/react";
import type { ComponentProps, ReactNode } from "react";
import { tv, type VariantProps } from "../../lib/cn.ts";

/**
 * Link — Figma: Button 页 / Link 组件集 #6474:51455
 * （color default / blue × state default / hover / disabled × size xs / sm / md / lg × isIconOnly）。
 * 基于 HeroUI v3 Link（React Aria Link），样式见 link.css。
 */
export const linkStyles = tv({
  base: "domo-link",
  variants: {
    color: {
      default: "domo-link--default",
      blue: "domo-link--blue",
    },
    size: {
      xs: "domo-link--xs",
      sm: "domo-link--sm",
      md: "domo-link--md",
      lg: "domo-link--lg",
    },
    isIconOnly: { true: "domo-link--icon-only" },
  },
  defaultVariants: { color: "default", size: "md" },
});

type LinkStyleProps = VariantProps<typeof linkStyles>;
export type LinkColor = NonNullable<LinkStyleProps["color"]>;
export type LinkSize = NonNullable<LinkStyleProps["size"]>;

type HeroLinkProps = ComponentProps<typeof HeroLink>;

export interface LinkProps extends Omit<HeroLinkProps, "children" | "className" | "color"> {
  /** 颜色，对应 Figma `color`：default（60% 白，hover 变白）/ blue（链接蓝）。默认 `default`。 */
  color?: LinkColor;
  /** 尺寸，对应 Figma `size`：xs 10px / sm 12px / md 14px / lg 16px 字号。默认 `md`。 */
  size?: LinkSize;
  /** 纯图标链接，children 传图标，必须提供 `aria-label`。图标 10 / 14 / 18 / 22px。对应 Figma `isIconOnly`。 */
  isIconOnly?: boolean;
  /** 文字左侧图标（对应 Figma `showStartIcon`），尺寸随 size 自动为 10 / 14 / 16 / 20px。 */
  startIcon?: ReactNode;
  /** 文字右侧图标（对应 Figma `showEndIcon`）。 */
  endIcon?: ReactNode;
  /** 链接地址。站内地址配合 `RouterProvider` 走 Next.js 客户端路由；外链请同时传 `target="_blank"`。 */
  href?: string;
  /** 禁用（整体 50% 透明度，不可点击）。对应 Figma `state=disabled`。 */
  isDisabled?: boolean;
  children?: ReactNode;
  /** 仅用于布局（margin、flex 等）。不要用它改颜色、字号。 */
  className?: string;
}

/**
 * 文字链接。站内跳转、查看更多、协议条款等。
 *
 * Next.js 路由：在应用根部包一层 `RouterProvider`（见 link.meta.ts），之后 `<Link href="/pricing">` 自动走客户端路由；
 * 需要 next/link 的预加载时，用 `render` 把 `<a>` 换成 `NextLink`。
 *
 * @example
 * <Link href="/pricing">Pricing</Link>
 * <Link color="blue" size="sm" endIcon={<RightSmallLineIcon />} href="/docs">Learn more</Link>
 */
export function Link({ color, size, isIconOnly, startIcon, endIcon, children, className, ...rest }: LinkProps) {
  return (
    <HeroLink {...rest} className={linkStyles({ color, size, isIconOnly, className })}>
      {isIconOnly ? (
        children
      ) : (
        <>
          {startIcon}
          {children != null && children !== false ? <span className="domo-link__label">{children}</span> : null}
          {endIcon}
        </>
      )}
    </HeroLink>
  );
}

/**
 * React Aria 路由适配器：让 Link、BreadcrumbsItem、Tab（带 href）等组件走框架路由。
 * Next.js App Router 用法见 Link 文档。
 */
export { RouterProvider } from "@heroui/react";
