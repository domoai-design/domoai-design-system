"use client";

import type { ReactNode } from "react";
import { tv } from "../../lib/cn.ts";
import { NavPressable, type NavPressableProps } from "../sidebar-navigation/nav-pressable.tsx";

/**
 * Tabber — Figma: Navigation 页 / Tabber #1413:258（移动端底部标签栏，375×54）
 * 与 .TabberItem #1412:4207（showBadge × active × only icon）。
 * 容器：内边距 8px，底色 surface/inverse，顶部 1px border/secondary 内描边，背景模糊 blur/xl；标签项等分宽度。
 */
export const tabberStyles = tv({
  base: [
    "domo-tabber flex h-[54px] w-full items-center bg-surface-inverse p-2 backdrop-blur-xl",
    // Figma 顶部 1px INSIDE 描边：用内阴影实现，不占高度
    "shadow-[inset_0_1px_0_0_var(--border-secondary)]",
  ],
});

export interface TabberProps {
  /** 若干 `<TabberItem>`（Figma `content` 插槽），自动等分宽度。 */
  children: ReactNode;
  /** 导航地标的读屏名称。默认 "Main"。 */
  "aria-label"?: string;
  /** 仅用于布局（定位、安全区留白等）。 */
  className?: string;
}

/**
 * 移动端底部标签栏。
 *
 * @example
 * <Tabber>
 *   <TabberItem href="/" isActive icon={<HomeLineIcon />} activeIcon={<HomeFillIcon />}>Home</TabberItem>
 *   <TabberItem isIconOnly icon={<PlusLineIcon />} onPress={create}>Create</TabberItem>
 *   <TabberItem href="/inbox" showBadge badgeLabel="New messages" icon={<InboxLineIcon />}>Inbox</TabberItem>
 * </Tabber>
 */
export function Tabber({ children, "aria-label": ariaLabel = "Main", className }: TabberProps) {
  return (
    <nav aria-label={ariaLabel} className={tabberStyles({ className })}>
      {children}
    </nav>
  );
}

/**
 * .TabberItem：高 38px，左右内边距 16px，图标 18px + 文字 Body/10（上下 2px）；纯图标时图标 38px。
 * 未选中 foreground/tertiary + Body/10-400；选中 accent/soft-foreground + Body/10-700。
 * 徽标是 6px 品牌色圆点，位于图标右上方（图标右侧 5px、顶部下移 2px）。
 */
export const tabberItemStyles = tv({
  slots: {
    base: [
      "domo-tabber-item relative flex h-[38px] min-w-0 flex-1 basis-0 cursor-pointer flex-col items-center justify-center rounded-md px-4 outline-none transition-colors",
      "data-[focus-visible]:focus-ring data-[disabled]:cursor-default data-[disabled]:opacity-(--disabled-opacity)",
    ],
    icon: "relative flex shrink-0 items-center justify-center",
    label: "max-w-full truncate text-center [width:calc-size(max-content,round(up,size,1px))]",
    badge: "absolute top-0.5 left-[calc(100%+5px)] size-1.5 rounded-full bg-accent",
  },
  variants: {
    isActive: {
      true: { base: "text-accent-soft-foreground", label: "typo-body-10-700" },
      false: { base: "text-foreground-tertiary", label: "typo-body-10-400" },
    },
    isIconOnly: {
      true: { base: "py-0", icon: "size-[38px] [&>svg]:size-[38px]" },
      false: { base: "py-0.5", icon: "size-[18px] [&>svg]:size-[18px]" },
    },
  },
  defaultVariants: { isActive: false, isIconOnly: false },
});

export interface TabberItemProps extends NavPressableProps {
  /** 标签文字（Body/10）。`isIconOnly` 时不显示，但仍作为读屏名称。 */
  children: ReactNode;
  /** 图标：普通 18px，纯图标 38px，颜色跟随状态。 */
  icon: ReactNode;
  /** 选中时换用的图标（如 Fill 图标）。不传则选中时仍显示 `icon`。 */
  activeIcon?: ReactNode;
  /** 是否为当前页，对应 Figma `active`（与 `default` 互斥）。为 true 时输出 `aria-current="page"`。 */
  isActive?: boolean;
  /**
   * 纯图标大按钮（38px 图标，不显示文字），对应 Figma `only icon`，用于中间的创作入口等操作。
   * Figma 中该变体始终为 foreground/tertiary，没有选中样式。
   */
  isIconOnly?: boolean;
  /** 图标右上角显示品牌色小圆点，对应 Figma `showBadge`。 */
  showBadge?: boolean;
  /** 圆点的读屏文字（如 "New messages"）。不传则圆点仅作装饰。 */
  badgeLabel?: string;
  /** 链接地址：传入时渲染为 `<a>`，否则渲染为按钮，用 `onPress` 处理。 */
  href?: string;
  /** 仅用于布局。 */
  className?: string;
}

/**
 * 底部标签栏中的一项。
 *
 * @example
 * <TabberItem href="/assets" isActive={path === "/assets"} icon={<AssetsLineIcon />} activeIcon={<AssetsFillIcon />}>Assets</TabberItem>
 */
export function TabberItem({ children, icon, activeIcon, isActive = false, isIconOnly = false, showBadge = false, badgeLabel, className, ...rest }: TabberItemProps) {
  // 纯图标项（only icon）在 Figma 中没有选中样式
  const s = tabberItemStyles({ isActive: isActive && !isIconOnly, isIconOnly });
  const shownIcon = isActive && activeIcon !== undefined ? activeIcon : icon;
  return (
    <NavPressable {...rest} aria-current={isActive ? "page" : undefined} data-active={isActive || undefined} className={s.base({ className })}>
      <span className={s.icon()}>
        {shownIcon}
        {showBadge ? (
          <span className={s.badge()} aria-hidden={badgeLabel ? undefined : true}>
            {badgeLabel ? <span className="sr-only">{badgeLabel}</span> : null}
          </span>
        ) : null}
      </span>
      {isIconOnly ? <span className="sr-only">{children}</span> : <span className={s.label()}>{children}</span>}
    </NavPressable>
  );
}
