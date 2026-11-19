"use client";

import { Tabs as HeroTabs } from "@heroui/react";
import { createContext, use, type ComponentProps, type ReactNode } from "react";
import { SelectionIndicator, Tab as AriaTab, type TabProps as AriaTabProps } from "react-aria-components";
import { cn, tv } from "../../lib/cn.ts";
import { Badge } from "../badge/badge.tsx";

/**
 * Tabs — Figma: Tabs 页
 * - Tabs 组件集 #1202:3129：variant primary / secondary / modal × density web / mobile
 * - .TabsElement 组件集 #7444:115230：单个标签，variant primary / secondary / tertiary × state × size sm / md，可带 badge
 * 根、列表、面板包装 HeroUI v3 Tabs；单个标签直接用 React Aria Tab + SelectionIndicator（切换时指示条带滑动动画），
 * 避免继承 HeroUI 默认的胶囊 / hover 半透明样式。样式见 tabs.css。
 */

export type TabsVariant = "primary" | "secondary" | "modal";
export type TabsDensity = "web" | "mobile";
/** .TabsElement 的样式：primary（品牌色下划线）/ secondary（胶囊）/ tertiary（白色下划线，用于弹窗）。 */
export type TabsElementVariant = "primary" | "secondary" | "tertiary";
export type TabsElementSize = "sm" | "md";

const TabsContext = createContext<{ variant: TabsVariant; density: TabsDensity }>({ variant: "primary", density: "web" });

/** Tabs variant + density → 单个标签（.TabsElement）的 variant / size，与 Figma Tabs 组件集里的实例一致。 */
function resolveElement(variant: TabsVariant, density: TabsDensity): { variant: TabsElementVariant; size: TabsElementSize } {
  if (variant === "modal") return { variant: "tertiary", size: "sm" };
  return { variant, size: density === "web" ? "md" : "sm" };
}

type HeroRootProps = ComponentProps<typeof HeroTabs>;

export interface TabsProps extends Omit<HeroRootProps, "variant" | "align" | "orientation" | "className" | "children"> {
  /** 样式，对应 Figma `variant`：primary（品牌色下划线）/ secondary（胶囊分段）/ modal（弹窗内，白色下划线）。默认 `primary`。 */
  variant?: TabsVariant;
  /** 密度，对应 Figma `density`：web（大字号 md 标签）/ mobile（sm 标签）。modal 只有一种尺寸。默认 `web`。 */
  density?: TabsDensity;
  /** <TabList> 与若干 <TabPanel>。 */
  children: ReactNode;
  /** 仅用于布局。 */
  className?: string;
}

/**
 * 标签页。受控用 `selectedKey` + `onSelectionChange`，非受控用 `defaultSelectedKey`。
 *
 * @example
 * <Tabs variant="primary" density="web" selectedKey={tab} onSelectionChange={setTab}>
 *   <TabList aria-label="Assets">
 *     <Tab id="images" badge={9}>Images</Tab>
 *     <Tab id="videos">Videos</Tab>
 *   </TabList>
 *   <TabPanel id="images">…</TabPanel>
 *   <TabPanel id="videos">…</TabPanel>
 * </Tabs>
 */
export function Tabs({ variant = "primary", density = "web", children, className, ...rest }: TabsProps) {
  return (
    <TabsContext value={{ variant, density }}>
      <HeroTabs {...rest} className={cn("domo-tabs", className)}>
        {children}
      </HeroTabs>
    </TabsContext>
  );
}

const tabListStyles = tv({
  base: "domo-tabs__list",
  variants: {
    variant: {
      primary: "domo-tabs__list--primary",
      modal: "domo-tabs__list--modal",
      secondary: "domo-tabs__list--secondary",
    },
    density: { web: "domo-tabs__list--web", mobile: "domo-tabs__list--mobile" },
  },
});

type HeroListProps = ComponentProps<typeof HeroTabs.List>;

export interface TabListProps extends Omit<HeroListProps, "className" | "children"> {
  /** 一组 <Tab>。 */
  children: ReactNode;
  /** 仅用于布局。 */
  className?: string;
}

/** 标签栏（Figma Tabs 的 TabItem 插槽容器）。必须提供 `aria-label`。 */
export function TabList({ children, className, ...rest }: TabListProps) {
  const { variant, density } = use(TabsContext);
  return (
    <HeroTabs.List {...rest} className={tabListStyles({ variant, density, className })}>
      {children}
    </HeroTabs.List>
  );
}

export interface TabProps extends Omit<AriaTabProps, "className" | "children" | "style"> {
  /** 标签文字。 */
  children: ReactNode;
  /** 文字后的计数徽标（neutral Badge），对应 Figma `showBadge`。secondary 样式不显示。 */
  badge?: ReactNode;
  /** 左侧图标，仅 secondary（胶囊）样式，尺寸 14 / 16px（Figma 中默认隐藏的 CubeLine 位）。 */
  startIcon?: ReactNode;
  /** 右侧图标，仅 secondary（胶囊）样式（Figma 中默认隐藏的 DownSmallLine 位）。 */
  endIcon?: ReactNode;
  /** 单个标签的样式（Figma .TabsElement `variant`）。默认由 <Tabs variant> 推导，一般不需要传。 */
  variant?: TabsElementVariant;
  /** 单个标签的尺寸（Figma .TabsElement `size`）。默认由 <Tabs density> 推导，一般不需要传。 */
  size?: TabsElementSize;
  /** 仅用于布局。 */
  className?: string;
}

/**
 * 单个标签（Figma .TabsElement）。状态 default / hover / selected / disabled 由 React Aria 自动给出；
 * 禁用某个标签用 `isDisabled` 或 Tabs 的 `disabledKeys`。
 */
export function Tab({ children, badge, startIcon, endIcon, variant, size, className, ...rest }: TabProps) {
  const ctx = use(TabsContext);
  const resolved = resolveElement(ctx.variant, ctx.density);
  const v = variant ?? resolved.variant;
  const s = size ?? resolved.size;
  return (
    <AriaTab {...rest} className={cn("domo-tab", `domo-tab--${v}`, `domo-tab--${s}`, className)}>
      {v === "secondary" ? (
        <>
          <SelectionIndicator className="domo-tab__indicator" />
          {startIcon}
          <span className="domo-tab__label">{children}</span>
          {endIcon}
        </>
      ) : (
        <>
          <span className="domo-tab__content">
            <span className="domo-tab__label">{children}</span>
            {badge != null && badge !== false ? (
              <Badge variant="neutral" size="sm">
                {badge}
              </Badge>
            ) : null}
          </span>
          <SelectionIndicator className="domo-tab__indicator" />
        </>
      )}
    </AriaTab>
  );
}

type HeroPanelProps = ComponentProps<typeof HeroTabs.Panel>;

export interface TabPanelProps extends Omit<HeroPanelProps, "className"> {
  /** 仅用于布局。 */
  className?: string;
}

/** 标签对应的内容面板，`id` 与 <Tab id> 一致。 */
export function TabPanel({ className, ...rest }: TabPanelProps) {
  return <HeroTabs.Panel {...rest} className={cn("domo-tabs__panel", className)} />;
}
