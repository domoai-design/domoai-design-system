"use client";

import { createContext, use } from "react";

export interface SidebarNavigationContextValue {
  /** 侧栏是否展开（Figma SidebarNavigation `expand`）。 */
  isExpanded: boolean;
  /** 切换展开 / 收起。 */
  setExpanded: (isExpanded: boolean) => void;
}

/** SidebarNavigation 向内部的 Logo、导航项、账户入口下发展开状态。 */
export const SidebarNavigationContext = createContext<SidebarNavigationContextValue | null>(null);

/** 读取所在侧栏的展开状态；不在 SidebarNavigation 里时返回 null。 */
export function useSidebarNavigation() {
  return use(SidebarNavigationContext);
}

/** NavigationItem 向图标下发选中态，让 SidebarNavigationIcon 自动切换 Line / Fill。 */
export const NavigationItemContext = createContext<{ isSelected: boolean } | null>(null);
