"use client";

import type { ReactNode } from "react";
import { Button as AriaButton, Link as AriaLink, type ButtonProps as AriaButtonProps, type LinkProps as AriaLinkProps } from "react-aria-components";

/**
 * 导航类组件（NavigationItem、TabberItem、SidebarAvatar）共用的交互属性：
 * 传 `href` 时渲染为链接 `<a>`（站内地址配合 RouterProvider 走客户端路由），否则渲染为 `<button>`（用 onPress 处理）。
 */
export type NavPressableProps = Omit<AriaLinkProps, "className" | "style" | "children" | "render">;

/** 内部组件：有 href 用 React Aria Link，没有用 React Aria Button。键盘、悬停、焦点状态由 React Aria 给出（data-hovered / data-focus-visible …）。 */
export function NavPressable({ href, className, children, ...rest }: NavPressableProps & { className?: string; children?: ReactNode }) {
  if (href !== undefined) {
    return (
      <AriaLink {...rest} href={href} className={className}>
        {children}
      </AriaLink>
    );
  }
  // Link 专属属性（target、rel、routerOptions…）会被 Button 的 DOM 属性过滤掉
  return (
    <AriaButton {...(rest as AriaButtonProps)} className={className}>
      {children}
    </AriaButton>
  );
}
