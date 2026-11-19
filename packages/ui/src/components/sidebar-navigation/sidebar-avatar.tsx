"use client";

import { LogInLineIcon } from "@domoai/icons";
import type { PressEvent } from "react-aria-components";
import { cn } from "../../lib/cn.ts";
import { Avatar } from "../avatar/avatar.tsx";
import { Button } from "../button/button.tsx";
import { NavPressable, type NavPressableProps } from "./nav-pressable.tsx";
import { useSidebarNavigation } from "./sidebar-navigation-context.ts";

/**
 * SidebarAvatar — 侧栏底部的账户入口。Figma: Navigation 页的两个同名 .Avatar 组件集：
 * - #1666:2874（侧栏展开）：已登录 = 36px 头像 + 用户名的整行（236×52，hover 底色 surface/tertiary、圆角 radius/lg）；
 *   未登录 = outline-accent 大按钮「Sign In」（撑满宽度，高 40）
 * - #1666:3104（侧栏收起）：已登录 = 40px 头像；未登录 = 40×40 outline-accent 纯图标按钮（LogInLine 18px）
 * 注意：Figma 两个组件集的 `state` 名称都与画面相反（signed in 画的是登录按钮），这里按画面实现。
 */
export interface SidebarAvatarProps extends NavPressableProps {
  /** 是否已登录。已登录显示头像（与用户名），未登录显示「Sign In」按钮。默认 `true`。 */
  isSignedIn?: boolean;
  /** 展开（头像 + 用户名 / 宽按钮）或收起（40px 圆形）。放在 SidebarNavigation 里时默认跟随侧栏。 */
  isExpanded?: boolean;
  /** 头像图片地址。 */
  src?: string;
  /** 用户名：展开时显示在头像右侧，同时作为入口的读屏名称。 */
  name?: string;
  /** 已登录入口的链接地址（如个人中心）。不传则渲染为按钮，配合 `onPress` 或 Dropdown 打开账户菜单。 */
  href?: string;
  /** 未登录时点击「Sign In」的回调。 */
  onSignIn?: (e: PressEvent) => void;
  /** 登录按钮文字（收起时作为读屏名称）。默认 "Sign In"。 */
  signInLabel?: string;
  /** 仅用于布局。 */
  className?: string;
}

/**
 * 侧栏账户入口：登录后点开账户菜单，未登录时引导登录。
 *
 * @example
 * <SidebarAvatar src={user.avatar} name={user.name} onPress={openAccountMenu} />
 * <SidebarAvatar isSignedIn={false} onSignIn={signIn} />
 */
export function SidebarAvatar({ isSignedIn = true, isExpanded, src, name, onSignIn, signInLabel = "Sign In", className, ...rest }: SidebarAvatarProps) {
  const sidebar = useSidebarNavigation();
  const expanded = isExpanded ?? sidebar?.isExpanded ?? true;

  if (!isSignedIn) {
    return expanded ? (
      <Button variant="outline-accent" size="lg" fullWidth startIcon={<LogInLineIcon />} onPress={onSignIn} className={cn("domo-sidebar-avatar__sign-in", className)}>
        {signInLabel}
      </Button>
    ) : (
      <Button variant="outline-accent" size="md" isIconOnly aria-label={signInLabel} onPress={onSignIn} className={cn("domo-sidebar-avatar__sign-in", className)}>
        <LogInLineIcon />
      </Button>
    );
  }

  if (!expanded) {
    return (
      <NavPressable
        aria-label={name}
        {...rest}
        className={cn("domo-sidebar-avatar flex size-10 shrink-0 cursor-pointer rounded-full outline-none data-[focus-visible]:focus-ring", className)}
      >
        <Avatar src={src} name={name} alt="" size="lg" />
      </NavPressable>
    );
  }

  return (
    <NavPressable
      {...rest}
      className={cn(
        "domo-sidebar-avatar flex h-[52px] w-full shrink-0 cursor-pointer items-center gap-2 rounded-lg px-1.5 py-2 outline-none",
        "data-[hovered]:bg-surface-tertiary data-[focus-visible]:ring-2 data-[focus-visible]:ring-focus data-[focus-visible]:ring-inset",
        className,
      )}
    >
      <Avatar src={src} name={name} alt="" size="md" />
      <span className="min-w-0 flex-1 truncate text-start typo-body-14-400 text-foreground-secondary">{name}</span>
    </NavPressable>
  );
}
