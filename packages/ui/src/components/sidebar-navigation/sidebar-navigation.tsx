"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import { tv } from "../../lib/cn.ts";
import { SidebarLogo } from "./sidebar-logo.tsx";
import { SidebarNavigationContext } from "./sidebar-navigation-context.ts";

/**
 * SidebarNavigation — Figma: Navigation 页 / SidebarNavigation #956:8802（expand on 240px / off 68px）。
 * 结构（从上到下，间距 16px，上下内边距 16px）：
 * - Logo 区（.Logo）：展开 = 完整 Logo + 收起按钮；收起 = 圆形 Logo，悬停显示展开按钮
 * - primary area 插槽：主导航，占满剩余高度，项间距 2px，内容过多时滚动
 * - secondary area 插槽：次级导航（MCP、API、Help…），项间距 2px
 * - footer：积分 / 升级按钮与账户入口（展开时间距 8px，收起时 16px）
 * 展开状态通过 context 下发，NavigationItem / SidebarAvatar / SidebarLogo 自动切换形态。
 */
export const sidebarNavigationStyles = tv({
  slots: {
    base: "domo-sidebar-navigation flex h-full shrink-0 flex-col gap-4 bg-background py-4",
    primary: "flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto",
    secondary: "flex shrink-0 flex-col gap-0.5",
    footer: "flex shrink-0 flex-col",
  },
  variants: {
    isExpanded: {
      true: { base: "w-[240px] px-3", primary: "w-full", secondary: "w-full", footer: "w-full gap-2" },
      false: { base: "w-[68px] items-center", footer: "items-center gap-4" },
    },
  },
  defaultVariants: { isExpanded: true },
});

export interface SidebarNavigationProps {
  /** 是否展开（受控），对应 Figma `expand`：展开 240px（图标 + 文字）/ 收起 68px（仅图标）。 */
  isExpanded?: boolean;
  /** 初始是否展开（非受控）。默认 `true`。 */
  defaultExpanded?: boolean;
  /** 展开状态变化（点击 Logo 区的收起 / 展开按钮）。 */
  onExpandedChange?: (isExpanded: boolean) => void;
  /** 主导航（Figma `primary area` 插槽），放若干 `<NavigationItem>`。 */
  primaryArea?: ReactNode;
  /** 次级导航（Figma `secondary area` 插槽），贴在主导航下方。 */
  secondaryArea?: ReactNode;
  /** 底部内容：积分 / 升级入口与 `<SidebarAvatar>`。 */
  footer?: ReactNode;
  /** 默认 Logo 的跳转地址（通常是首页）。 */
  logoHref?: string;
  /** 替换顶部 Logo 区（默认 `<SidebarLogo href={logoHref} />`）。 */
  logo?: ReactNode;
  /** 导航地标的读屏名称。默认 "Main"。 */
  "aria-label"?: string;
  /** 仅用于布局（高度、定位等）。默认高度为 100%。 */
  className?: string;
}

/**
 * Web 端左侧导航栏。
 *
 * @example
 * <SidebarNavigation
 *   logoHref="/"
 *   primaryArea={<NavigationItem href="/" isSelected icon={<SidebarNavigationIcon variant="home" />}>Home</NavigationItem>}
 *   secondaryArea={<NavigationItem href="/help" icon={<HelpLineIcon />}>Help</NavigationItem>}
 *   footer={<SidebarAvatar src={user.avatar} name={user.name} onPress={openMenu} />}
 * />
 */
export function SidebarNavigation({
  isExpanded: isExpandedProp,
  defaultExpanded = true,
  onExpandedChange,
  primaryArea,
  secondaryArea,
  footer,
  logoHref,
  logo,
  "aria-label": ariaLabel = "Main",
  className,
}: SidebarNavigationProps) {
  const [uncontrolled, setUncontrolled] = useState(defaultExpanded);
  const isExpanded = isExpandedProp ?? uncontrolled;
  const isControlled = isExpandedProp !== undefined;
  const setExpanded = useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolled(next);
      onExpandedChange?.(next);
    },
    [isControlled, onExpandedChange],
  );
  const context = useMemo(() => ({ isExpanded, setExpanded }), [isExpanded, setExpanded]);
  const s = sidebarNavigationStyles({ isExpanded });

  return (
    <SidebarNavigationContext value={context}>
      <nav aria-label={ariaLabel} data-expanded={isExpanded || undefined} className={s.base({ className })}>
        {logo ?? <SidebarLogo href={logoHref} />}
        <div className={s.primary()}>{primaryArea}</div>
        {secondaryArea != null ? <div className={s.secondary()}>{secondaryArea}</div> : null}
        {footer != null ? <div className={s.footer()}>{footer}</div> : null}
      </nav>
    </SidebarNavigationContext>
  );
}
