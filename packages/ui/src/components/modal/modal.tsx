"use client";

import type { ReactNode } from "react";
import { Dialog, Modal as AriaModal, ModalOverlay } from "react-aria-components";
import { tv } from "../../lib/cn.ts";

/**
 * Modal — Figma: Modal 组件集（DomoAI Design System V3.0，实例 Web UI #14194:67339「通知弹窗」）。
 * 遮罩 surface/backdrop；面板 surface/tertiary + blur/md + border/secondary 1px + 24px 圆角，内容自行排版。
 * 基于 react-aria ModalOverlay：Esc 关闭、焦点锁定、关闭后焦点回到触发元素。
 */
export const modalStyles = tv({
  slots: {
    overlay:
      "fixed inset-0 z-50 flex items-center justify-center bg-backdrop p-3 data-[entering]:animate-[domo-fade-in_200ms_ease-out] data-[exiting]:animate-[domo-fade-in_150ms_ease-in_reverse] motion-reduce:animate-none",
    panel:
      "relative flex max-h-full w-full flex-col overflow-clip rounded-2xl border border-border-secondary bg-surface-tertiary backdrop-blur-md outline-none data-[entering]:animate-[domo-pop-in_220ms_ease-out] motion-reduce:animate-none",
    dialog: "flex min-h-0 flex-col outline-none",
  },
  variants: {
    size: {
      sm: { panel: "max-w-[400px]" },
      md: { panel: "max-w-[480px]" },
      lg: { panel: "max-w-[640px]" },
    },
  },
  defaultVariants: { size: "md" },
});

export interface ModalProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** 点遮罩关闭。默认 true。 */
  isDismissable?: boolean;
  /** 面板宽度 sm 400 / md 480（Figma 通知弹窗）/ lg 640px */
  size?: "sm" | "md" | "lg";
  /** 对话框没有可见标题时必填 */
  "aria-label"?: string;
  /** 有可见标题时传标题元素的 id */
  "aria-labelledby"?: string;
  children: ReactNode;
}

/**
 * @example
 * <Modal isOpen={open} onOpenChange={setOpen} aria-label="Black Friday sale">…</Modal>
 */
export function Modal({ isOpen, onOpenChange, isDismissable = true, size, children, ...aria }: ModalProps) {
  const s = modalStyles({ size });
  return (
    <ModalOverlay isOpen={isOpen} onOpenChange={onOpenChange} isDismissable={isDismissable} className={s.overlay()}>
      <AriaModal className={s.panel()}>
        <Dialog {...aria} className={s.dialog()}>
          {children}
        </Dialog>
      </AriaModal>
    </ModalOverlay>
  );
}
