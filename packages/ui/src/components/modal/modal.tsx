"use client";

import { CheckCircleFillIcon, CloseCircleFillIcon, CloseLineIcon } from "@domoai/icons";
import { Modal as HeroModal } from "@heroui/react";
import { createContext, use, type ReactNode } from "react";
import { UNSAFE_PortalProvider } from "react-aria/PortalProvider";
import { Heading } from "react-aria-components";
import { cn, tv } from "../../lib/cn.ts";
import { Button } from "../button/button.tsx";

/**
 * Modal — Figma: Modal 页 #666:107 / Modal 组件集 #692:2182（type = default / secondary / tertiary / tutorial；
 * 插槽 header / content / footer / textArea，布尔 image）。
 *
 * - 面板：surface/default 底、1px border/secondary 内描边、radius/2xl、shadow/200。宽度 default / secondary 480、tertiary 620、tutorial 420。
 * - 关闭按钮：ghost md 纯图标 CloseLine（foreground/secondary）。default / secondary 距右上 8px；tertiary 在头部右侧（距右上 24px）；tutorial 没有。
 * - 面板默认实色（Figma 组件集）；`appearance="glass"` 为毛玻璃面板（活动页通知弹窗 Web UI #14194:67339），Figma 待补 glass 变体。
 * - 不传 `type` = 自定义内容：宽度由 `size` 决定，不自动加关闭按钮。
 *
 * 包装 HeroUI `Modal`（Backdrop / Container / Dialog）：Esc 关闭、点遮罩关闭、焦点锁定、关闭后焦点回到触发元素、进出场动画都沿用 HeroUI / React Aria。
 */
export const modalStyles = tv({
  slots: {
    backdrop: "domo-modal__backdrop",
    container: "domo-modal__container",
    dialog: "domo-modal__dialog",
    close: "domo-modal__close",
  },
  variants: {
    type: {
      default: { dialog: "domo-modal--default" },
      secondary: { dialog: "domo-modal--secondary" },
      tertiary: { dialog: "domo-modal--tertiary" },
      tutorial: { dialog: "domo-modal--tutorial" },
      custom: { dialog: "domo-modal--custom" },
    },
    appearance: {
      solid: {},
      glass: { dialog: "domo-modal--glass" },
    },
    size: {
      sm: { dialog: "domo-modal--sm" },
      md: { dialog: "domo-modal--md" },
      lg: { dialog: "domo-modal--lg" },
    },
  },
});

/** 弹窗类型，对应 Figma `type`。 */
export type ModalType = "default" | "secondary" | "tertiary" | "tutorial";
type ModalLayout = ModalType | "custom";

const ModalLayoutContext = createContext<{ type: ModalLayout; isClosable: boolean }>({ type: "custom", isClosable: false });

export interface ModalProps {
  /** 是否打开（受控）。 */
  isOpen?: boolean;
  /** 打开状态变化回调（关闭按钮、Esc、点遮罩都会触发 `false`）。 */
  onOpenChange?: (isOpen: boolean) => void;
  /** 初始是否打开（非受控）。 */
  defaultOpen?: boolean;
  /**
   * 弹窗类型，对应 Figma `type`：决定面板宽度（480 / 480 / 620 / 420px）、关闭按钮位置和各插槽的内边距。
   * 不传时为自定义内容（宽度见 `size`）。
   */
  type?: ModalType;
  /** 是否显示右上角关闭按钮。默认：default / secondary / tertiary 显示，tutorial 与自定义内容不显示。 */
  isClosable?: boolean;
  /** 关闭按钮的读屏文字。默认 "Close"。 */
  closeLabel?: string;
  /** 点遮罩关闭。默认 true。 */
  isDismissable?: boolean;
  /** 禁止 Esc 关闭。默认 false。 */
  isKeyboardDismissDisabled?: boolean;
  /**
   * 面板外观。默认 "solid"（Figma 组件集：surface 底 + 描边 + shadow/200）；
   * "glass" 为毛玻璃面板（surface/tertiary + blur/md + 描边、无阴影），用于活动 / 公告类弹窗。
   */
  appearance?: "solid" | "glass";
  /** 仅自定义内容（不传 `type`）时生效：面板最大宽度 sm 400 / md 480 / lg 640px。默认 md。 */
  size?: "sm" | "md" | "lg";
  /** 浮层渲染到的容器，默认 document.body。用于在文档 / 预览区域内嵌展示。 */
  portalContainer?: HTMLElement | null;
  /** 对话框没有可见标题时必填 */
  "aria-label"?: string;
  /** 标题元素的 id。使用 `<ModalHeader title>` 时会自动关联，无需再传。 */
  "aria-labelledby"?: string;
  children: ReactNode;
}

/**
 * DomoAI Modal。内容用 `ModalHeader` / `ModalBody` / `ModalFooter`（以及 tutorial 的 `ModalImage`、`ModalChecklist`）组合。
 *
 * @example
 * <Modal type="default" isOpen={open} onOpenChange={setOpen}>
 *   <ModalHeader title="Stop Generation" />
 *   <ModalBody>This task is already in progress…</ModalBody>
 *   <ModalFooter>
 *     <Button variant="outline" size="lg" slot="close">Cancel</Button>
 *     <Button variant="primary-danger" size="lg" onPress={stop}>Stop Generation</Button>
 *   </ModalFooter>
 * </Modal>
 */
export function Modal({
  isOpen,
  onOpenChange,
  defaultOpen,
  type,
  isClosable,
  closeLabel = "Close",
  isDismissable = true,
  isKeyboardDismissDisabled,
  appearance = "solid",
  size = "md",
  portalContainer,
  children,
  ...aria
}: ModalProps) {
  const layout: ModalLayout = type ?? "custom";
  const closable = isClosable ?? (type !== undefined && type !== "tutorial");
  const s = modalStyles({ type: layout, appearance, size: layout === "custom" ? size : undefined });

  const overlay = (
    <HeroModal.Backdrop
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      defaultOpen={defaultOpen}
      isDismissable={isDismissable}
      isKeyboardDismissDisabled={isKeyboardDismissDisabled}
      variant="opaque"
      className={s.backdrop()}
    >
      <HeroModal.Container placement="center" scroll="inside" className={s.container()}>
        <HeroModal.Dialog {...aria} className={s.dialog()}>
          <ModalLayoutContext value={{ type: layout, isClosable: closable }}>
            {children}
            {closable ? (
              <span className={s.close()}>
                <Button variant="ghost" size="md" isIconOnly slot="close" aria-label={closeLabel}>
                  <CloseLineIcon className="text-foreground-secondary" />
                </Button>
              </span>
            ) : null}
          </ModalLayoutContext>
        </HeroModal.Dialog>
      </HeroModal.Container>
    </HeroModal.Backdrop>
  );

  return portalContainer ? <UNSAFE_PortalProvider getContainer={() => portalContainer}>{overlay}</UNSAFE_PortalProvider> : overlay;
}

/* ── 插槽 ─────────────────────────────────────────────────────────────── */

const headerStyles = tv({
  slots: {
    root: "domo-modal__header flex shrink-0 items-center",
    start: "flex min-w-0 flex-1 items-center gap-1",
    title: "text-foreground",
    end: "flex shrink-0 items-center gap-4",
  },
  variants: {
    type: {
      // Figma header：padding 24/24/16/24，标题 Heading/20-700
      default: { root: "px-6 pt-6 pb-4", title: "typo-heading-20-700" },
      secondary: { root: "px-6 pt-6 pb-4", title: "typo-heading-20-700" },
      custom: { root: "px-6 pt-6 pb-4", title: "typo-heading-20-700" },
      // Figma header：padding 24/24/12/24、gap 12、底部 1px border/secondary（内描边，不占高度，见 modal.css）
      tertiary: { root: "domo-modal__header--divider gap-3 px-6 pt-6 pb-3", title: "typo-heading-20-700" },
      // Figma「1」：padding 16/0、居中标题 Body/16-700、底部 1px border/secondary
      tutorial: { root: "domo-modal__header--divider justify-center gap-1 py-4", start: "flex-none", title: "typo-body-16-700" },
    },
    // 有关闭按钮时给右上角的按钮让位（default 8+36+4，tertiary 24+36+16）
    isClosable: { true: {}, false: {} },
  },
  compoundVariants: [
    { type: ["default", "secondary", "custom"], isClosable: true, class: { root: "pr-12" } },
    { type: "tertiary", isClosable: true, class: { root: "pr-[76px]" } },
  ],
});

export interface ModalHeaderProps {
  /** 标题。自动作为对话框名称（aria-labelledby）。 */
  title: ReactNode;
  /** 标题后的内容，如信息图标按钮（Figma tertiary：ghost md 纯图标 InfoCircleLine）。 */
  startContent?: ReactNode;
  /** 头部右侧内容（关闭按钮左边），如 Figma tertiary 的「Upgrade Plan」按钮。 */
  endContent?: ReactNode;
  /** 仅用于布局。 */
  className?: string;
}

/** 弹窗头部（Figma `header` 插槽）。内边距、标题样式、分割线随 Modal `type` 自动变化。 */
export function ModalHeader({ title, startContent, endContent, className }: ModalHeaderProps) {
  const { type, isClosable } = use(ModalLayoutContext);
  const s = headerStyles({ type, isClosable });
  return (
    <div className={s.root({ className })} data-slot="header">
      <div className={s.start()}>
        <Heading slot="title" className={s.title()}>
          {title}
        </Heading>
        {startContent}
      </div>
      {endContent ? <div className={s.end()}>{endContent}</div> : null}
    </div>
  );
}

const bodyStyles = tv({
  base: "flex min-h-0 flex-col overflow-y-auto",
  variants: {
    type: {
      // Figma content：padding 0/24/8/24、gap 24、Body/16-400
      default: "gap-6 px-6 pb-2 typo-body-16-400 text-foreground",
      // Figma content：padding 40/24/24/24、gap 16、居中
      secondary: "items-center gap-4 px-6 pt-10 pb-6 text-center typo-body-16-400 text-foreground",
      // Figma content：padding 24、gap 24
      tertiary: "gap-6 p-6 typo-body-16-400 text-foreground",
      // Figma「2」：padding 16/16/24/16、gap 16
      tutorial: "gap-4 px-4 pt-4 pb-6 typo-body-14-400 text-foreground-secondary",
      custom: "",
    },
  },
});

export interface ModalBodyProps {
  children: ReactNode;
  /** 仅用于布局。 */
  className?: string;
}

/** 弹窗内容区（Figma `content` 插槽）。内容较长时在内部滚动。 */
export function ModalBody({ children, className }: ModalBodyProps) {
  const { type } = use(ModalLayoutContext);
  return (
    <div className={bodyStyles({ type, className })} data-slot="content">
      {children}
    </div>
  );
}

const footerStyles = tv({
  // Figma footer：padding 16/24/24/24，按钮平分宽度；default / secondary gap 8，tertiary gap 4
  base: "flex shrink-0 items-center gap-2 px-6 pt-4 pb-6 *:flex-1",
  variants: {
    type: { default: "", secondary: "", tertiary: "gap-1", tutorial: "", custom: "" },
  },
});

export interface ModalFooterProps {
  /** 操作按钮（通常是 size="lg" 的 Button，自动平分宽度）。 */
  children: ReactNode;
  /** 仅用于布局。 */
  className?: string;
}

/** 弹窗底部操作区（Figma `footer` 插槽）。 */
export function ModalFooter({ children, className }: ModalFooterProps) {
  const { type } = use(ModalLayoutContext);
  return (
    <div className={footerStyles({ type, className })} data-slot="footer">
      {children}
    </div>
  );
}

export interface ModalImageProps {
  /** 图片地址（Figma tutorial 的 ImgVideo，16:9、radius/md）。 */
  src: string;
  /** 替代文字；纯装饰图传空字符串。 */
  alt: string;
  /** 仅用于布局。 */
  className?: string;
}

/** 教程弹窗的配图（Figma `image`）。放在 `ModalBody` 中。 */
export function ModalImage({ src, alt, className }: ModalImageProps) {
  return <img src={src} alt={alt} className={cn("aspect-video w-full rounded-md object-cover", className)} />;
}

export interface ModalChecklistProps {
  /** 每条说明文字（Body/14-400，foreground/secondary），前面带 12px CheckCircleFill 图标。 */
  items: ReactNode[];
  /** 不支持 / 不要这样做的条目，排在最后，前面带 12px CloseCircleFill 图标（Figma 生成页教程物料 Multi-Frame Mode Guide）。 */
  excludedItems?: ReactNode[];
  /** 仅用于布局。 */
  className?: string;
}

/** 教程弹窗的要点列表（Figma `textArea` 插槽）。放在 `ModalBody` 中。 */
export function ModalChecklist({ items, excludedItems = [], className }: ModalChecklistProps) {
  const rows = [...items.map((content) => ({ content, excluded: false })), ...excludedItems.map((content) => ({ content, excluded: true }))];
  return (
    <ul className={cn("flex flex-col gap-2 typo-body-14-400 text-foreground-secondary", className)} data-slot="textArea">
      {rows.map(({ content, excluded }, i) => (
        <li key={i} className="flex items-start gap-2">
          <span className="flex shrink-0 py-1" aria-hidden>
            {excluded ? <CloseCircleFillIcon size={12} /> : <CheckCircleFillIcon size={12} />}
          </span>
          <span className="min-w-0 flex-1">{content}</span>
        </li>
      ))}
    </ul>
  );
}
