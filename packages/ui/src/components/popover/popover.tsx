"use client";

import { CloseLineIcon } from "@domoai/icons";
import { Popover as HeroPopover } from "@heroui/react";
import type { ComponentProps, ReactNode } from "react";
import { tv } from "../../lib/cn.ts";
import { Button } from "../button/button.tsx";

type HeroRootProps = ComponentProps<typeof HeroPopover.Root>;
type HeroContentProps = ComponentProps<typeof HeroPopover.Content>;

/**
 * Popover — Figma: Popover 页 #744:4309 / Popover 组件集 #745:9897（新手引导气泡）。
 * 12 个 placement；showHeader / showImage / showProgress / showFooter / showPrevButton / showNextButton；contentSlot。
 *
 * - 面板：宽 360、padding 16、gap 16、surface/default、1px 内描边（Figma 绑的是 surface/tertiary，与 border/secondary 同值）、radius/xl、shadow/200。
 * - 头部：标题 Body/16-700 foreground + 正文 Body/14-400 foreground/secondary（间距 4），右侧 ghost xs 纯图标关闭（CloseLine，foreground/tertiary）。
 * - 配图：328×184、radius/md。底部：进度 Body/14-500 foreground/secondary，右侧 outline sm「Prev」+ primary sm「Next」，间距 12。
 * - 箭头：6×14 圆角三角（surface/default + 1px 描边），压住面板 1px；React Aria 让它始终指向触发元素中心。
 *
 * 包装 HeroUI `Popover`（定位、翻转、Esc / 点外部关闭、焦点管理沿用 HeroUI / React Aria）。
 */
export const popoverStyles = tv({
  slots: {
    content: "domo-popover",
    arrow: "domo-popover__arrow",
    dialog: "domo-popover__dialog",
    header: "domo-popover__header flex items-start gap-1",
    text: "flex min-w-0 flex-1 flex-col gap-1",
    title: "typo-body-16-700 text-foreground",
    body: "typo-body-14-400 text-foreground-secondary",
    image: "aspect-[328/184] w-full rounded-md object-cover",
    footer: "domo-popover__footer flex items-center justify-between",
    progress: "typo-body-14-500 text-foreground-secondary",
    actions: "ml-auto flex items-center gap-3",
  },
});

/**
 * 浮层位置（HeroUI / React Aria 写法）。与 Figma `placement` 的对应：
 * right-start → "right top"、right → "right"、right-end → "right bottom"、
 * bottom -start → "bottom start"、buttom → "bottom"、buttom-end → "bottom end"、
 * top-start → "top start"、top → "top"、top-end → "top end"、
 * left start → "left top"、left → "left"、left end → "left bottom"。
 */
export type PopoverPlacement = NonNullable<HeroContentProps["placement"]>;

export type PopoverProps = HeroRootProps;

/**
 * 气泡根组件。第一个子元素是触发器（通常是 <Button>），第二个是 <PopoverContent>。
 * 受控用法传 `isOpen` / `onOpenChange`。
 *
 * @example
 * <Popover isOpen={open} onOpenChange={setOpen}>
 *   <Button variant="secondary">Upload</Button>
 *   <PopoverContent placement="bottom start" title="Header Title" progress="1 of 5" onNext={next}>
 *     This is the body text.
 *   </PopoverContent>
 * </Popover>
 */
export function Popover(props: PopoverProps) {
  return <HeroPopover.Root {...props} />;
}

export interface PopoverContentProps extends Omit<HeroContentProps, "children" | "className" | "placement"> {
  /** 浮层位置，默认 "right top"（Figma 默认 right-start）。对应 Figma `placement`。 */
  placement?: PopoverPlacement;
  /** 标题（Body/16-700）。对应 Figma `showHeader`；自动作为对话框名称。 */
  title?: ReactNode;
  /** 正文（Body/14-400 secondary）。对应 Figma `contentSlot`。 */
  children?: ReactNode;
  /** 配图地址（328×184，radius/md）。对应 Figma `showImage`。 */
  image?: string;
  /** 配图替代文字，纯装饰图传空字符串。默认空字符串。 */
  imageAlt?: string;
  /** 步骤进度，如 "1 of 5"（Body/14-500 secondary）。对应 Figma `showProgress`。 */
  progress?: ReactNode;
  /** 上一步回调。传了才显示 outline「Prev」按钮（Figma `showPrevButton`）。 */
  onPrev?: () => void;
  /** 上一步按钮文字。默认 "Prev"。 */
  prevLabel?: ReactNode;
  /** 下一步回调。传了才显示 primary「Next」按钮（Figma `showNextButton`）。 */
  onNext?: () => void;
  /** 下一步按钮文字（最后一步可传 "Done"）。默认 "Next"。 */
  nextLabel?: ReactNode;
  /** 是否显示右上角关闭按钮。默认 true。 */
  isClosable?: boolean;
  /** 关闭按钮的读屏文字。默认 "Close"。 */
  closeLabel?: string;
  /** 没有 `title` 时必填：对话框名称（读屏）。 */
  "aria-label"?: string;
  /** 仅用于布局（如 margin）。宽度固定 360px，不要用它改颜色、圆角。 */
  className?: string;
}

/**
 * 新手引导气泡内容（Figma `Popover`）。底部区域（Figma `showFooter`）在有 progress / onPrev / onNext 任一项时显示。
 */
export function PopoverContent({
  placement = "right top",
  title,
  children,
  image,
  imageAlt = "",
  progress,
  onPrev,
  prevLabel = "Prev",
  onNext,
  nextLabel = "Next",
  isClosable = true,
  closeLabel = "Close",
  "aria-label": ariaLabel,
  className,
  ...rest
}: PopoverContentProps) {
  const s = popoverStyles();
  const hasHeader = title != null || children != null || isClosable;
  const hasFooter = progress != null || onPrev != null || onNext != null;
  return (
    <HeroPopover.Content {...rest} placement={placement} className={s.content({ className })}>
      <HeroPopover.Arrow className={s.arrow()}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
          <path className="domo-popover__arrow-fill" d="M14 0L8.40039 5.43698C7.62719 6.18767 6.37281 6.18767 5.59961 5.43698L0 0H14Z" />
          <path
            className="domo-popover__arrow-border"
            d="M1.43652 0L6.29688 4.72019C6.68202 5.09384 7.31798 5.09384 7.70312 4.72019L12.5645 0H14L8.40039 5.43698C7.62719 6.18767 6.37281 6.18767 5.59961 5.43698L0 0H1.43652Z"
          />
        </svg>
      </HeroPopover.Arrow>
      <HeroPopover.Dialog aria-label={ariaLabel} className={s.dialog()}>
        {hasHeader ? (
          <div className={s.header()}>
            <div className={s.text()}>
              {title != null ? <HeroPopover.Heading className={s.title()}>{title}</HeroPopover.Heading> : null}
              {children != null ? <div className={s.body()}>{children}</div> : null}
            </div>
            {isClosable ? (
              <Button variant="ghost" size="xs" isIconOnly slot="close" aria-label={closeLabel}>
                <CloseLineIcon className="text-foreground-tertiary" />
              </Button>
            ) : null}
          </div>
        ) : null}
        {image ? <img src={image} alt={imageAlt} className={s.image()} /> : null}
        {hasFooter ? (
          <div className={s.footer()}>
            {progress != null ? <span className={s.progress()}>{progress}</span> : null}
            <div className={s.actions()}>
              {onPrev ? (
                <Button variant="outline" size="sm" onPress={onPrev}>
                  {prevLabel}
                </Button>
              ) : null}
              {onNext ? (
                <Button variant="primary" size="sm" onPress={onNext}>
                  {nextLabel}
                </Button>
              ) : null}
            </div>
          </div>
        ) : null}
      </HeroPopover.Dialog>
    </HeroPopover.Content>
  );
}
