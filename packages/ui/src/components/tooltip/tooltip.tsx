"use client";

import { Tooltip as HeroTooltip } from "@heroui/react";
import type { ComponentProps, ReactNode } from "react";
import { tv } from "../../lib/cn.ts";

type HeroRootProps = ComponentProps<typeof HeroTooltip.Root>;
type HeroContentProps = ComponentProps<typeof HeroTooltip.Content>;

/**
 * Tooltip — Figma: Tooltip 页 #744:4634 / Tooltip/primary #744:4723（showIcon）。
 *
 * - padding 4/8、gap 4、radius/md、surface/default 底、1px border/secondary 内描边、shadow/100，无箭头。
 * - 文字 Body/14-400 foreground/default；可选 16px 图标（foreground/default）在文字右侧。
 *
 * 包装 HeroUI `Tooltip`：悬停 / 键盘聚焦显示、延时、Esc 关闭、定位与翻转沿用 HeroUI / React Aria。
 */
export const tooltipStyles = tv({
  slots: {
    content: "domo-tooltip",
    text: "domo-tooltip__text min-w-0",
  },
});

/** 浮层位置（HeroUI / React Aria 写法），默认 "top"。 */
export type TooltipPlacement = NonNullable<HeroContentProps["placement"]>;

export interface TooltipProps extends Pick<HeroRootProps, "isOpen" | "defaultOpen" | "onOpenChange" | "delay" | "closeDelay" | "isDisabled" | "trigger"> {
  /** 提示文字（Body/14-400）。 */
  content: ReactNode;
  /** 文字右侧的 16px 图标，传 @domoai/icons 中的图标。对应 Figma `showIcon`。 */
  icon?: ReactNode;
  /** 浮层位置，默认 "top"。 */
  placement?: TooltipPlacement;
  /** 与触发元素的距离（px），默认 3（HeroUI 默认）。 */
  offset?: number;
  /** 沿触发元素边缘方向的偏移（px），默认 0。如 placement="left" 时正值向下移。 */
  crossOffset?: number;
  /**
   * 触发元素。需要是可聚焦的 React Aria 组件（如 `Button`）；普通元素（图标、文字）请包一层 `TooltipTrigger`。
   */
  children: ReactNode;
}

/**
 * DomoAI Tooltip。
 *
 * @example
 * <Tooltip content="Upscale">
 *   <Button variant="ghost" isIconOnly aria-label="Upscale"><OptimizeLineIcon /></Button>
 * </Tooltip>
 */
export function Tooltip({ content, icon, placement = "top", offset, crossOffset, children, ...rootProps }: TooltipProps) {
  const s = tooltipStyles();
  return (
    <HeroTooltip.Root {...rootProps}>
      {children}
      <HeroTooltip.Content placement={placement} offset={offset} crossOffset={crossOffset} className={s.content()}>
        <span className={s.text()}>{content}</span>
        {icon}
      </HeroTooltip.Content>
    </HeroTooltip.Root>
  );
}

export interface TooltipTriggerProps {
  children: ReactNode;
  /**
   * 触发区域的读屏名称。包住纯图标（没有可见文字）时必填，如 "More info"；包住文字时可省略（文字即名称）。
   */
  "aria-label"?: string;
  /** 仅用于布局。 */
  className?: string;
}

/** 把不可聚焦的内容（图标、文字）变成可悬停 / 聚焦的 Tooltip 触发区域（可聚焦的按钮角色）。 */
export function TooltipTrigger({ children, className, "aria-label": ariaLabel }: TooltipTriggerProps) {
  return (
    <HeroTooltip.Trigger className={className} aria-label={ariaLabel}>
      {children}
    </HeroTooltip.Trigger>
  );
}
