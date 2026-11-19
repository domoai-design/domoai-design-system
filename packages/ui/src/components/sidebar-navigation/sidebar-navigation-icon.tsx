"use client";

import {
  AgentBotFillIcon,
  AgentBotLineIcon,
  AssetsFillIcon,
  AssetsLineIcon,
  HomeFillIcon,
  HomeLineIcon,
  ImageFillIcon,
  ImageLineIcon,
  ImageToVideoFillIcon,
  ImageToVideoLineIcon,
  QuickAppsFillIcon,
  QuickAppsLineIcon,
  type IconProps,
} from "@domoai/icons";
import { use } from "react";
import { cn } from "../../lib/cn.ts";
import { NavigationItemContext } from "./sidebar-navigation-context.ts";

/**
 * SidebarNavigationIcon — Figma: Navigation 页 / SidebarNavigationIcon #13216:80253
 * （variant home / agent / video / image / quickapps / assets × isFull off / on）。
 * Figma 里每个变体就是 Icons 库里一对 Line / Fill 图标的实例（off：Line + foreground/secondary；on：Fill + accent/soft-foreground），
 * 所以这里只做映射，不重复导出图形。
 */
const ICONS = {
  home: [HomeLineIcon, HomeFillIcon],
  agent: [AgentBotLineIcon, AgentBotFillIcon],
  video: [ImageToVideoLineIcon, ImageToVideoFillIcon],
  image: [ImageLineIcon, ImageFillIcon],
  quickapps: [QuickAppsLineIcon, QuickAppsFillIcon],
  assets: [AssetsLineIcon, AssetsFillIcon],
} as const;

export type SidebarNavigationIconVariant = keyof typeof ICONS;

/** 侧栏一级入口与图标的对应关系 `[Line, Fill]`，需要直接拿图标组件时使用。 */
export const sidebarNavigationIcons = ICONS;

export interface SidebarNavigationIconProps extends IconProps {
  /** 入口，对应 Figma `variant`：home / agent / video / image / quickapps / assets。 */
  variant: SidebarNavigationIconVariant;
  /**
   * 是否用实心（Fill）图标，对应 Figma `isFull`。
   * 放在 NavigationItem 的 `icon` 里时默认跟随选中态（选中 = Fill），一般不用传。
   */
  isFull?: boolean;
}

/**
 * 侧栏一级入口图标（默认 24px；放进 NavigationItem 时自动为 18px，颜色跟随导航项状态）。
 *
 * @example
 * <NavigationItem href="/" isSelected icon={<SidebarNavigationIcon variant="home" />}>Home</NavigationItem>
 */
export function SidebarNavigationIcon({ variant, isFull, className, ...rest }: SidebarNavigationIconProps) {
  const item = use(NavigationItemContext);
  const full = isFull ?? item?.isSelected ?? false;
  const Icon = ICONS[variant][full ? 1 : 0];
  // 单独使用时按 Figma 着色；在 NavigationItem 里继承导航项的文字色（两者取值一致）
  const color = item ? undefined : full ? "text-accent-soft-foreground" : "text-foreground-secondary";
  return <Icon {...rest} className={cn(color, className)} />;
}
