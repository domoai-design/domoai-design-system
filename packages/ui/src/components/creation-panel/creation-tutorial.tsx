"use client";

import { useContext, useRef, type ReactNode } from "react";
import { Dialog, Popover as AriaPopover } from "react-aria-components";
import { cn } from "../../lib/cn.ts";
import { ModalChecklist, ModalImage } from "../modal/modal.tsx";
import { CreationPanelContext } from "./creation-panel.tsx";

/**
 * 教程浮窗 — Figma：生成页教程物料（8478:38031），外观同 Modal type=tutorial（420 宽、标题居中 + 分割线、演示图、要点）。
 * 点上传区 / 提示词框 / 多帧模式的 Tutorial 打开；没有遮罩，点别处或 Esc 关闭。
 * 在 CreationPanel 里：浮窗放在面板右侧 8px，顶部与被点的 Tutorial 按钮对齐；不在面板里时贴着按钮右侧弹出。
 * 多帧模式的「?」例外（attachTo="button"）：贴着「?」右侧 8px 弹出，和它垂直居中，会盖住一部分面板（与线上一致）。
 */
export interface CreationTutorialPopoverProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  /** 被点的 Tutorial 按钮，即 onTutorialPress / TextAreaAction onPress 事件的 `e.target`。浮窗顶部与它对齐。 */
  anchor: Element | null;
  /**
   * 浮窗贴着谁：panel（默认）放在面板右侧、顶部对齐按钮；button 贴着按钮右侧 8px、垂直居中，用于多帧模式的「?」。
   */
  attachTo?: "panel" | "button";
  /** 标题（Body/16-700），如 "Image to Video Guide"。 */
  title: string;
  /** 演示图（或演示视频的封面），16:9。 */
  image: string;
  imageAlt?: string;
  /** 要点（CheckCircleFill）。 */
  items: ReactNode[];
  /** 不支持 / 不要这样做的要点（CloseCircleFill），排在最后。 */
  excludedItems?: ReactNode[];
  /** 仅用于布局。 */
  className?: string;
}

export function CreationTutorialPopover({ isOpen, onOpenChange, anchor, attachTo = "panel", title, image, imageAlt = "", items, excludedItems, className }: CreationTutorialPopoverProps) {
  const panel = useContext(CreationPanelContext);
  const anchorRef = useRef<Element | null>(null);
  anchorRef.current = anchor;
  const card = panel?.cardRef.current ?? null;
  const inPanel = attachTo === "panel" && card != null && anchor != null && card.contains(anchor);
  // 以面板卡片为锚点放在右侧；crossOffset 把浮窗顶部移到按钮顶部
  const crossOffset = inPanel ? anchor.getBoundingClientRect().top - card.getBoundingClientRect().top : 0;
  return (
    <AriaPopover
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      triggerRef={inPanel ? panel!.cardRef : anchorRef}
      placement={attachTo === "button" ? "right" : "right top"}
      offset={8}
      crossOffset={crossOffset}
      className={cn("popover domo-tutorial-popover", attachTo === "panel" && "domo-tutorial-popover--panel", className)}
    >
      <Dialog aria-label={title} className="flex flex-col outline-none">
        <div className="domo-tutorial-popover__header flex justify-center px-4 py-4 text-center typo-body-16-700 text-foreground">{title}</div>
        <div className="flex flex-col gap-4 px-4 pt-4 pb-6">
          <ModalImage src={image} alt={imageAlt} />
          <ModalChecklist items={items} excludedItems={excludedItems} />
        </div>
      </Dialog>
    </AriaPopover>
  );
}
