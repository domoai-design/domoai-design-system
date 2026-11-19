"use client";

import { RightSmallLineIcon } from "@domoai/icons";
import { Breadcrumbs as HeroBreadcrumbs } from "@heroui/react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "../../lib/cn.ts";

/**
 * Breadcrumbs — Figma: Breadcrumbs 页 / Breadcrumbs 组件集 #9721:142865
 * 基于 HeroUI v3 Breadcrumbs（React Aria）。链接沿用 Link（color=default, size=md）的外观，
 * 分隔符为 14px RightSmallLine，最后一项是当前页（白色、字重 500，不可点击）。样式见 breadcrumbs.css。
 */

type HeroRootProps = ComponentProps<typeof HeroBreadcrumbs>;
type HeroItemProps = ComponentProps<typeof HeroBreadcrumbs.Item>;

export interface BreadcrumbsProps extends Omit<HeroRootProps, "className" | "separator" | "children"> {
  /** 一组 <BreadcrumbsItem>。最后一项自动成为当前页（aria-current="page"）。 */
  children: ReactNode;
  /** 仅用于布局（margin 等）。 */
  className?: string;
}

/**
 * 面包屑导航。
 *
 * @example
 * <Breadcrumbs>
 *   <BreadcrumbsItem href="/">Home</BreadcrumbsItem>
 *   <BreadcrumbsItem href="/projects">Projects</BreadcrumbsItem>
 *   <BreadcrumbsItem>Untitled</BreadcrumbsItem>
 * </Breadcrumbs>
 */
export function Breadcrumbs({ children, className, ...rest }: BreadcrumbsProps) {
  return (
    <HeroBreadcrumbs {...rest} separator={<RightSmallLineIcon />} className={cn("domo-breadcrumbs", className)}>
      {children}
    </HeroBreadcrumbs>
  );
}

export interface BreadcrumbsItemProps extends Omit<HeroItemProps, "className" | "children"> {
  /** 显示文字。 */
  children: ReactNode;
  /** 跳转地址。站内地址配合 RouterProvider 走 Next.js 客户端路由（同 Link）。当前页（最后一项）可省略。 */
  href?: string;
}

/** 面包屑中的一项。 */
export function BreadcrumbsItem({ children, ...rest }: BreadcrumbsItemProps) {
  return (
    <HeroBreadcrumbs.Item {...rest}>
      <span className="domo-breadcrumbs__label">{children}</span>
    </HeroBreadcrumbs.Item>
  );
}
