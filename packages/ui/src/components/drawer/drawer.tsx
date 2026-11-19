"use client";

import { Drawer as HeroDrawer } from "@heroui/react";
import type { ReactNode } from "react";
import { UNSAFE_PortalProvider } from "react-aria/PortalProvider";
import { Heading } from "react-aria-components";
import { tv } from "../../lib/cn.ts";

/**
 * Drawer — Figma: Drawer 页 #1780:2677 / Drawer #1782:3130（插槽 `Drawer`：Indicator / Header / Content / Footer）。
 *
 * - 遮罩 surface/backdrop；面板 surface/default，顶部两角 radius/2xl，无描边无阴影，宽度撑满视口（Figma 为 375 移动端画板）。
 * - Indicator：padding 8/4，36×4 radius/full surface/secondary 拖拽条。
 * - Header：左右 12、高 28，标题 Body/16-700 foreground/default。
 * - Content：padding 4/12/12/12、gap 12，Body/14-400 foreground/secondary。
 * - Footer：padding 12/12/24/12、gap 4，按钮撑满（Figma 为 primary md「OK」）。
 *
 * 包装 HeroUI `Drawer`：拖拽条 / 头部 / 底部可下拉关闭，Esc、点遮罩关闭，焦点锁定等交互沿用 HeroUI / React Aria。
 */
export const drawerStyles = tv({
  slots: {
    backdrop: "domo-drawer__backdrop",
    content: "domo-drawer__content",
    dialog: "domo-drawer__dialog",
    handle: "domo-drawer__handle",
    header: "flex min-h-[28px] shrink-0 items-center gap-2 px-3",
    title: "min-w-0 flex-1 typo-body-16-700 text-foreground",
    body: "flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 pt-1 pb-3 typo-body-14-400 text-foreground-secondary",
    footer: "flex shrink-0 items-center justify-end gap-1 px-3 pt-3 pb-6 *:flex-1",
  },
});

/** 抽屉滑出方向。Figma 只设计了 bottom（移动端底部抽屉）。 */
export type DrawerPlacement = "bottom" | "top" | "left" | "right";

export interface DrawerProps {
  /** 是否打开（受控）。 */
  isOpen?: boolean;
  /** 打开状态变化回调（下拉、Esc、点遮罩都会触发 `false`）。 */
  onOpenChange?: (isOpen: boolean) => void;
  /** 初始是否打开（非受控）。 */
  defaultOpen?: boolean;
  /** 滑出方向，默认 bottom（Figma 规格）。其他方向沿用同样的面板样式，圆角在朝向页面内容的一侧。 */
  placement?: DrawerPlacement;
  /** 点遮罩 / 下拉关闭。默认 true。 */
  isDismissable?: boolean;
  /** 禁止 Esc 关闭。默认 false。 */
  isKeyboardDismissDisabled?: boolean;
  /** 浮层渲染到的容器，默认 document.body。用于在文档 / 预览区域内嵌展示。 */
  portalContainer?: HTMLElement | null;
  /** 抽屉没有可见标题时必填 */
  "aria-label"?: string;
  /** 标题元素的 id。使用 `<DrawerHeader title>` 时会自动关联，无需再传。 */
  "aria-labelledby"?: string;
  /** 内容：`DrawerHeader` / `DrawerBody` / `DrawerFooter`。 */
  children: ReactNode;
}

/**
 * DomoAI Drawer（移动端底部抽屉）。
 *
 * @example
 * <Drawer isOpen={open} onOpenChange={setOpen}>
 *   <DrawerHeader title="Header Title" />
 *   <DrawerBody>This is the body text.</DrawerBody>
 *   <DrawerFooter><Button slot="close">OK</Button></DrawerFooter>
 * </Drawer>
 */
export function Drawer({
  isOpen,
  onOpenChange,
  defaultOpen,
  placement = "bottom",
  isDismissable = true,
  isKeyboardDismissDisabled,
  portalContainer,
  children,
  ...aria
}: DrawerProps) {
  const s = drawerStyles();
  const overlay = (
    <HeroDrawer.Backdrop
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      defaultOpen={defaultOpen}
      isDismissable={isDismissable}
      isKeyboardDismissDisabled={isKeyboardDismissDisabled}
      variant="opaque"
      className={s.backdrop()}
    >
      <HeroDrawer.Content placement={placement} className={s.content()}>
        <HeroDrawer.Dialog {...aria} className={s.dialog()}>
          {placement === "bottom" ? <HeroDrawer.Handle className={s.handle()} /> : null}
          {children}
        </HeroDrawer.Dialog>
      </HeroDrawer.Content>
    </HeroDrawer.Backdrop>
  );
  return portalContainer ? <UNSAFE_PortalProvider getContainer={() => portalContainer}>{overlay}</UNSAFE_PortalProvider> : overlay;
}

export interface DrawerHeaderProps {
  /** 标题（Body/16-700）。自动作为抽屉名称（aria-labelledby）。 */
  title: ReactNode;
  /** 标题右侧内容（如纯图标按钮）。 */
  endContent?: ReactNode;
  /** 仅用于布局。 */
  className?: string;
}

/** 抽屉头部（Figma Header）。 */
export function DrawerHeader({ title, endContent, className }: DrawerHeaderProps) {
  const s = drawerStyles();
  return (
    <div className={s.header({ className })} data-slot="drawer-header">
      <Heading slot="title" className={s.title()}>
        {title}
      </Heading>
      {endContent}
    </div>
  );
}

export interface DrawerBodyProps {
  children: ReactNode;
  /** 仅用于布局。 */
  className?: string;
}

/** 抽屉内容区（Figma Content）。内容过长时内部滚动；在这里拖动不会触发下拉关闭。 */
export function DrawerBody({ children, className }: DrawerBodyProps) {
  const s = drawerStyles();
  return (
    <div className={s.body({ className })} data-slot="drawer-body" style={{ touchAction: "pan-y" }}>
      {children}
    </div>
  );
}

export interface DrawerFooterProps {
  /** 操作按钮（自动平分宽度）。 */
  children: ReactNode;
  /** 仅用于布局。 */
  className?: string;
}

/** 抽屉底部操作区（Figma Footer）。 */
export function DrawerFooter({ children, className }: DrawerFooterProps) {
  const s = drawerStyles();
  return (
    <div className={s.footer({ className })} data-slot="drawer-footer">
      {children}
    </div>
  );
}
