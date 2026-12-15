"use client";

import { DomoAILogo } from "@domoai/icons/brand";
import type { ReactNode } from "react";
import { Link as AriaLink } from "react-aria-components";
import { cn, tv } from "../../lib/cn.ts";
import { Button, type ButtonProps } from "../button/button.tsx";

/**
 * TopBarMobile — Figma: Navigation 页 / TopBarMobile #6764:108028（variant LoggedIn / NotLoggedIn，Content 插槽）。
 * 375×52，上下 8px、左右 12px，背景模糊 blur/xl（无底色）。Content 插槽 = 左侧 DomoAI Logo + 右侧操作组（间距 8px）。
 * 两个 variant 只是插槽内容不同（已登录：积分 / 通知 / 头像；未登录：语言 / Get Started），代码里由 `actions` 决定。
 */
export const topBarMobileStyles = tv({
  slots: {
    base: "domo-top-bar-mobile flex h-[52px] w-full items-center px-3 py-2 backdrop-blur-xl",
    content: "flex min-w-0 flex-1 items-center justify-between gap-2",
    actions: "flex shrink-0 items-center justify-end gap-2",
  },
});

export interface TopBarMobileProps {
  /** 右侧操作组（间距 8px）：已登录放积分入口、`<TopBarMobileAction>`、`<Avatar size="sm">`；未登录放语言切换与「Get Started」按钮。 */
  actions?: ReactNode;
  /** 替换左侧 Logo（默认 `<DomoAILogo variant="white" />`）。 */
  logo?: ReactNode;
  /** 默认 Logo 的跳转地址（通常是首页）。 */
  logoHref?: string;
  /** 完全自定义 Content 插槽（传入后忽略 logo / actions）。 */
  children?: ReactNode;
  /** 仅用于布局（定位、吸顶等）。 */
  className?: string;
}

/**
 * 移动端顶栏。
 *
 * @example
 * <TopBarMobile
 *   logoHref="/"
 *   actions={
 *     <>
 *       <TopBarMobileAction aria-label="Inbox" onPress={openInbox}><InboxLineIcon /></TopBarMobileAction>
 *       <Avatar src={user.avatar} name={user.name} size="sm" />
 *     </>
 *   }
 * />
 */
export function TopBarMobile({ actions, logo, logoHref, children, className }: TopBarMobileProps) {
  const s = topBarMobileStyles();
  const defaultLogo = <DomoAILogo variant="white" alt="DomoAI" className="block" />;
  const logoNode =
    logo ??
    (logoHref !== undefined ? (
      <AriaLink href={logoHref} className="rounded-sm outline-none data-[focus-visible]:focus-ring">
        {defaultLogo}
      </AriaLink>
    ) : (
      defaultLogo
    ));
  return (
    <header className={s.base({ className })}>
      {children ?? (
        <div className={s.content()}>
          {logoNode}
          {actions != null ? <div className={s.actions()}>{actions}</div> : null}
        </div>
      )}
    </header>
  );
}

export interface TopBarMobileActionProps extends Omit<ButtonProps, "variant" | "size" | "isIconOnly" | "startIcon" | "endIcon" | "fullWidth"> {
  /** 图标（18px，foreground/secondary）。 */
  children: ReactNode;
  /** 读屏名称（必填，纯图标按钮）。 */
  "aria-label": string;
}

/**
 * 顶栏里的纯图标操作（通知、语言切换等）：ghost 36px 纯图标按钮，图标为 foreground/secondary（Figma 中的实例覆盖）。
 *
 * @example
 * <TopBarMobileAction aria-label="Language" onPress={openLanguage}><LanguageLineIcon /></TopBarMobileAction>
 */
export function TopBarMobileAction({ className, ...rest }: TopBarMobileActionProps) {
  return <Button {...rest} variant="ghost" size="md" isIconOnly className={cn("domo-top-bar-mobile__action", className)} />;
}
