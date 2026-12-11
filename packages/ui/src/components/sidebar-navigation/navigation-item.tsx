"use client";

import type { ReactNode } from "react";
import { tv, type VariantProps } from "../../lib/cn.ts";
import { NavPressable, type NavPressableProps } from "./nav-pressable.tsx";
import { NavigationItemContext, useSidebarNavigation } from "./sidebar-navigation-context.ts";

/**
 * NavigationItem — Figma: Navigation 页 / .NavigationItem #1043:514
 * （state default / hover / selected × size rounded 216×36 / circle 36×36）。
 * hover 由 React Aria 的 data-hovered 触发；selected 由 `isSelected` 控制，同时输出 aria-current="page"。
 */
export const navigationItemStyles = tv({
  slots: {
    base: [
      "domo-navigation-item relative flex h-9 shrink-0 cursor-pointer items-center rounded-full outline-none transition-colors",
      // 侧栏主区域可滚动，焦点环画在内侧，避免被裁切
      "data-[focus-visible]:ring-2 data-[focus-visible]:ring-focus data-[focus-visible]:ring-inset",
      "data-[disabled]:cursor-default data-[disabled]:opacity-(--disabled-opacity)",
    ],
    icon: "flex size-[18px] shrink-0 items-center justify-center *:size-[18px]",
    label: "min-w-0 flex-1 truncate text-start typo-body-14-500",
    end: "flex size-4 shrink-0 items-center justify-center *:size-4",
  },
  variants: {
    size: {
      /** 侧栏展开：216×36，左右 12px，图标与文字间距 8px */
      rounded: { base: "w-full gap-2 px-3" },
      /** 侧栏收起：36×36 圆形，仅图标 */
      circle: { base: "size-9 justify-center" },
    },
    isSelected: {
      true: { base: "bg-accent-soft text-accent-soft-foreground" },
      false: { base: "text-foreground-secondary data-[hovered]:bg-default" },
    },
  },
  defaultVariants: { size: "rounded", isSelected: false },
});

type NavigationItemStyleProps = VariantProps<typeof navigationItemStyles>;
export type NavigationItemSize = NonNullable<NavigationItemStyleProps["size"]>;

export interface NavigationItemProps extends NavPressableProps {
  /** 导航文字。`size="circle"` 时不显示，但仍作为读屏名称。 */
  children: ReactNode;
  /** 图标（18px，颜色跟随状态）。侧栏一级入口用 `<SidebarNavigationIcon variant="home" />`，会随选中自动切换 Line / Fill。 */
  icon?: ReactNode;
  /** 选中时换用的图标（例如 Line 图标对应的 Fill 图标）。不传则选中时仍显示 `icon`。 */
  selectedIcon?: ReactNode;
  /** 是否为当前页，对应 Figma `state=selected`。为 true 时输出 `aria-current="page"`。 */
  isSelected?: boolean;
  /**
   * 尺寸，对应 Figma `size`：rounded（216×36，图标 + 文字）/ circle（36×36，仅图标）。
   * 放在 SidebarNavigation 里时默认跟随侧栏：展开 rounded、收起 circle。
   */
  size?: NavigationItemSize;
  /** 文字右侧 16px 内容，例如可展开分组的 DownSmallLine / UpSmallLine（Figma 中默认隐藏的图层）。仅 rounded 显示。 */
  endContent?: ReactNode;
  /** 链接地址：传入时渲染为 `<a>`，站内地址配合 RouterProvider 走客户端路由；不传则渲染为按钮，用 `onPress` 处理。 */
  href?: string;
  /** 仅用于布局（margin 等）。不要用它改颜色、高度、圆角。 */
  className?: string;
}

/**
 * 侧栏导航项。
 *
 * @example
 * <NavigationItem href="/" isSelected icon={<SidebarNavigationIcon variant="home" />}>Home</NavigationItem>
 * <NavigationItem href="/help" icon={<HelpLineIcon />}>Help</NavigationItem>
 */
export function NavigationItem({ children, icon, selectedIcon, isSelected = false, size, endContent, className, ...rest }: NavigationItemProps) {
  const sidebar = useSidebarNavigation();
  const resolvedSize: NavigationItemSize = size ?? (sidebar && !sidebar.isExpanded ? "circle" : "rounded");
  const s = navigationItemStyles({ size: resolvedSize, isSelected });
  const shownIcon = isSelected && selectedIcon !== undefined ? selectedIcon : icon;
  return (
    <NavigationItemContext value={{ isSelected }}>
      <NavPressable {...rest} aria-current={isSelected ? "page" : undefined} data-selected={isSelected || undefined} className={s.base({ className })}>
        {shownIcon != null ? <span className={s.icon()}>{shownIcon}</span> : null}
        {resolvedSize === "circle" ? <span className="sr-only">{children}</span> : <span className={s.label()}>{children}</span>}
        {resolvedSize === "rounded" && endContent != null ? <span className={s.end()}>{endContent}</span> : null}
      </NavPressable>
    </NavigationItemContext>
  );
}
