"use client";

import { Dropdown as HeroDropdown } from "@heroui/react";
import { CheckSmallLineIcon } from "@domoai/icons";
import type { ComponentProps, ReactNode, Ref, RefObject } from "react";
import { cn } from "../../lib/cn.ts";

type HeroRootProps = ComponentProps<typeof HeroDropdown.Root>;
type HeroPopoverProps = ComponentProps<typeof HeroDropdown.Popover>;
type HeroMenuProps<T extends object> = ComponentProps<typeof HeroDropdown.Menu<T>>;
type HeroItemProps = ComponentProps<typeof HeroDropdown.Item>;

export type DropdownProps = HeroRootProps;

/**
 * 下拉菜单根组件。第一个子元素是触发器（通常是 <Button>），第二个是 <DropdownMenu>。
 *
 * @example
 * <Dropdown>
 *   <Button variant="secondary" endIcon={<DownSmallLineIcon />}>Model</Button>
 *   <DropdownMenu aria-label="Model" selectionMode="single" selectedKeys={keys} onSelectionChange={setKeys}>
 *     <DropdownItem id="auto" title="Auto" description="Agent chooses the best model" startContent={<AgentFillIcon />} />
 *   </DropdownMenu>
 * </Dropdown>
 */
export function Dropdown(props: DropdownProps) {
  return <HeroDropdown.Root {...props} />;
}

export interface DropdownMenuProps<T extends object> extends Omit<HeroMenuProps<T>, "className"> {
  /** 浮层位置，默认 bottom start。 */
  placement?: HeroPopoverProps["placement"];
  /** 与触发元素的距离（px）。 */
  offset?: number;
  /** 水平偏移（px）。 */
  crossOffset?: number;
  /**
   * 浮层最大高度（px），超出后整个浮层内滚动（上下 padding 随内容滚动，底部最后一项在边缘被截断，与 Figma 一致）。
   * 如模型选择 355（Figma 4507:69435）。不传时最多占满可用视口高度。
   */
  maxHeight?: number;
  /** 宽度与触发元素相同（如生成面板里的模型选择行，444）。 */
  matchTriggerWidth?: boolean;
  /**
   * 浮层定位参照的元素，默认是触发器。用于在点击位置弹出菜单：触发器仍是整块区域（键盘、读屏、焦点都落在它上面），
   * 菜单贴着放在点击点的定位元素弹出（如 Upload 上传入口菜单）。
   */
  triggerRef?: RefObject<Element | null>;
  /** 浮层元素（滚动容器）的 ref，如打开后调整滚动位置。 */
  popoverRef?: Ref<HTMLElement>;
  /** 仅用于布局（如宽度 `w-[460px]` 以外请优先用 min-w 等语义化写法）。 */
  className?: string;
}

/** 下拉浮层 + 菜单（Figma `Dropdown`）：surface 底、radius 16、padding 8、项间距 4。 */
export function DropdownMenu<T extends object>({
  placement = "bottom start",
  offset,
  crossOffset,
  maxHeight,
  matchTriggerWidth,
  triggerRef,
  popoverRef,
  className,
  ...rest
}: DropdownMenuProps<T>) {
  return (
    <HeroDropdown.Popover
      {...(popoverRef ? { ref: popoverRef as Ref<HTMLDivElement> } : {})}
      placement={placement}
      offset={offset}
      crossOffset={crossOffset}
      maxHeight={maxHeight}
      {...(triggerRef ? { triggerRef } : {})}
      className={cn("domo-dropdown__popover", matchTriggerWidth && "domo-dropdown__popover--trigger-width", className)}
    >
      <HeroDropdown.Menu {...rest} className="domo-dropdown__menu" />
    </HeroDropdown.Popover>
  );
}

export interface DropdownItemProps extends Omit<HeroItemProps, "children" | "className"> {
  /** 标题（Body/14-500）。 */
  title: ReactNode;
  /** 描述（Body/12-400，foreground-tertiary）。Figma `showDescription`。 */
  description?: ReactNode;
  /**
   * 左侧图标（Figma media=icon）。有描述时 28px；只有标题时为单行紧凑项，图标 20px、项高 44
   * （产品筛选菜单 #6129:73459）。与 thumbnail 二选一。
   */
  startContent?: ReactNode;
  /**
   * 左侧缩略图（38px，圆角 md，Figma media=thumbnail）。
   * 传图片地址 → 图片铺满；传元素（如模型 Logo）→ 放在 surface/tertiary 底的 38px 方块里居中（产品模型选择 #4507:69435）。
   */
  thumbnail?: string | ReactNode;
  /** 标题后的标签，通常是 <Tag size="xs" variant="soft" color="accent">NEW</Tag>。Figma `showTag`。 */
  tag?: ReactNode;
  /** 标题后的 14px 图标。Figma `showTitleIcon`。 */
  titleIcon?: ReactNode;
  /** 描述前的 12px 图标。Figma `showDescriptionIcon`。 */
  descriptionIcon?: ReactNode;
  /** 右侧 20px 内容（如 RightSmallLine）。选中时默认显示对勾。Figma `endSlot`。 */
  endContent?: ReactNode;
  /** 用于键盘输入搜索；title 不是纯文本时必须提供。 */
  textValue?: string;
}

/** 下拉菜单项（Figma `DropdownItem`）。 */
export function DropdownItem({ title, description, startContent, thumbnail, tag, titleIcon, descriptionIcon, endContent, textValue, ...rest }: DropdownItemProps) {
  return (
    <HeroDropdown.Item {...rest} textValue={textValue ?? (typeof title === "string" ? title : undefined)} className="domo-dropdown__item">
      {({ isSelected }) => (
        <>
          <span className="domo-dropdown__left">
            {typeof thumbnail === "string" ? (
              <img className="domo-dropdown__thumbnail" src={thumbnail} alt="" />
            ) : thumbnail ? (
              <span className="domo-dropdown__thumbnail domo-dropdown__thumbnail--logo">{thumbnail}</span>
            ) : startContent ? (
              <span className={description ? "domo-dropdown__start" : "domo-dropdown__start domo-dropdown__start--compact"}>{startContent}</span>
            ) : null}
            <span className="domo-dropdown__text">
              <span className="domo-dropdown__title-row">
                <span className="domo-dropdown__title" data-slot="label">
                  {title}
                </span>
                {tag ? <span className="domo-dropdown__tag">{tag}</span> : null}
                {titleIcon}
              </span>
              {description ? (
                <span className="domo-dropdown__description-row">
                  {descriptionIcon}
                  <span className="domo-dropdown__description" data-slot="description">
                    {description}
                  </span>
                </span>
              ) : null}
            </span>
          </span>
          {endContent || isSelected ? <span className="domo-dropdown__end">{endContent ?? <CheckSmallLineIcon />}</span> : null}
        </>
      )}
    </HeroDropdown.Item>
  );
}
