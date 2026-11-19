"use client";

import { ExpandLeftLineIcon, FoldLeftLineIcon } from "@domoai/icons";
import { DomoAILogo } from "@domoai/icons/brand";
import { Button as AriaButton, Link as AriaLink } from "react-aria-components";
import { cn } from "../../lib/cn.ts";
import { Button } from "../button/button.tsx";
import { useSidebarNavigation } from "./sidebar-navigation-context.ts";

/**
 * SidebarLogo — Figma: Navigation 页 / .Logo #1083:6194（state expand / fold / fold-hover）。
 * - expand：DomoAI 完整 Logo + 右侧收起按钮（ghost 36px 纯图标按钮，FoldLeftLine，图标 foreground/secondary）
 * - fold：36px 圆形 Logo；悬停或键盘聚焦时换成 ExpandLeftLine（fold-hover），点击展开侧栏
 * Logo 复用 `@domoai/icons/brand` 的 DomoAILogo。
 */
export interface SidebarLogoProps {
  /** 是否展开，对应 Figma `state` expand / fold。放在 SidebarNavigation 里时默认跟随侧栏。 */
  isExpanded?: boolean;
  /** 点击收起 / 展开按钮的回调。放在 SidebarNavigation 里时默认切换侧栏。 */
  onToggle?: () => void;
  /** 展开时点击 Logo 跳转的地址（通常是首页）。不传则 Logo 不可点击。 */
  href?: string;
  /** 收起按钮的读屏名称。默认 "Collapse sidebar"。 */
  collapseLabel?: string;
  /** 展开按钮的读屏名称。默认 "Expand sidebar"。 */
  expandLabel?: string;
  /** 仅用于布局。 */
  className?: string;
}

/**
 * 侧栏顶部 Logo 区（一般由 SidebarNavigation 自动渲染，不需要单独使用）。
 *
 * @example
 * <SidebarLogo isExpanded={expanded} onToggle={() => setExpanded(!expanded)} href="/" />
 */
export function SidebarLogo({ isExpanded, onToggle, href, collapseLabel = "Collapse sidebar", expandLabel = "Expand sidebar", className }: SidebarLogoProps) {
  const sidebar = useSidebarNavigation();
  const expanded = isExpanded ?? sidebar?.isExpanded ?? true;
  const toggle = onToggle ?? (sidebar ? () => sidebar.setExpanded(!sidebar.isExpanded) : undefined);

  if (!expanded) {
    return (
      <div className={cn("domo-sidebar-logo flex h-10 w-9 shrink-0 items-center", className)}>
        <AriaButton
          aria-label={expandLabel}
          onPress={toggle}
          className="group/logo relative flex size-9 cursor-pointer items-center justify-center rounded-full outline-none data-[focus-visible]:focus-ring"
        >
          <DomoAILogo variant="icon" height={36} alt="" className="block group-data-[focus-visible]/logo:invisible group-data-[hovered]/logo:invisible" />
          <ExpandLeftLineIcon className="invisible absolute size-[18px] text-foreground-secondary group-data-[focus-visible]/logo:visible group-data-[hovered]/logo:visible" />
        </AriaButton>
      </div>
    );
  }

  const logo = <DomoAILogo variant="full" alt="DomoAI" className="block" />;
  return (
    <div className={cn("domo-sidebar-logo flex h-10 w-full shrink-0 items-center justify-between", className)}>
      {href !== undefined ? (
        <AriaLink href={href} className="rounded-sm outline-none data-[focus-visible]:focus-ring">
          {logo}
        </AriaLink>
      ) : (
        logo
      )}
      <Button variant="ghost" size="md" isIconOnly aria-label={collapseLabel} onPress={toggle} className="domo-sidebar-logo__toggle">
        <FoldLeftLineIcon />
      </Button>
    </div>
  );
}
