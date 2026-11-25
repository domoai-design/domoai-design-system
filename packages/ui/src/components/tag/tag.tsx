"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components";
import { tv, type VariantProps } from "../../lib/cn.ts";

/**
 * Tag — Figma: Tag 页 / Tag 组件集 #444:3189（filled / soft × 13 色 × xs / sm / md）。
 * 纯展示标签。注意：Tailwind 只能识别源码中完整出现的类名，所以颜色组合逐条写出，不要改成字符串拼接。
 */
export const tagStyles = tv({
  slots: {
    base: "domo-tag inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap px-1.5",
    // 图标尺寸由外层决定（xs 11 / sm·md 14px），里面的 SVG 撑满外层：传图标时不用再写 size
    icon: "flex shrink-0 items-center justify-center [&>svg]:size-full",
    close: "-me-0.5 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-xs outline-none data-[focus-visible]:focus-ring",
  },
  variants: {
    size: {
      xs: { base: "h-[18px] typo-body-10-500", icon: "size-[11px]", close: "size-[11px] [&>svg]:size-[11px]" },
      sm: { base: "h-[26px] typo-body-12-500", icon: "size-[14px]", close: "size-[14px] [&>svg]:size-[14px]" },
      md: { base: "h-8 typo-body-12-500", icon: "size-[14px]", close: "size-[14px] [&>svg]:size-[14px]" },
    },
    /** rounded：按尺寸 4 / 6 / 6px 圆角（Figma Tag 组件集）；pill：全圆角胶囊（Pricing 卡片等营销场景） */
    shape: { rounded: {}, pill: { base: "rounded-full" } },
    variant: { filled: {}, soft: {} },
    color: {
      default: {}, accent: {}, black: {}, white: {}, danger: {}, yellow: {}, blue: {},
      purple: {}, pink: {}, orange: {}, teal: {}, lime: {}, orchid: {},
    },
  },
  compoundVariants: [
    // ── 圆角（未装 tailwind-merge，圆角只在这里按尺寸 × 形状给出，避免类名冲突） ──
    { shape: "rounded", size: "xs", class: { base: "rounded-sm" } },
    { shape: "rounded", size: ["sm", "md"], class: { base: "rounded-md" } },
    // ── filled ──
    { variant: "filled", color: "accent", class: { base: "bg-accent text-foreground-inverse" } },
    { variant: "filled", color: "white", class: { base: "bg-extended-white text-foreground-inverse" } },
    { variant: "filled", color: "danger", class: { base: "bg-danger text-foreground-inverse" } },
    { variant: "filled", color: "yellow", class: { base: "bg-extended-yellow text-foreground-inverse" } },
    { variant: "filled", color: "blue", class: { base: "bg-extended-blue text-foreground-inverse" } },
    { variant: "filled", color: "purple", class: { base: "bg-extended-purple text-foreground-inverse" } },
    { variant: "filled", color: "pink", class: { base: "bg-extended-pink text-foreground-inverse" } },
    { variant: "filled", color: "orange", class: { base: "bg-extended-orange text-foreground-inverse" } },
    { variant: "filled", color: "teal", class: { base: "bg-extended-teal text-foreground-inverse" } },
    { variant: "filled", color: "lime", class: { base: "bg-extended-lime text-foreground-inverse" } },
    { variant: "filled", color: "orchid", class: { base: "bg-extended-orchid text-foreground-inverse" } },
    // ── soft ──
    { variant: "soft", color: "default", class: { base: "bg-default text-default-foreground" } },
    { variant: "soft", color: "black", class: { base: "bg-extended-black text-extended-black-foreground" } },
    { variant: "soft", color: "accent", class: { base: "bg-accent-soft text-accent-soft-foreground" } },
    { variant: "soft", color: "danger", class: { base: "bg-danger-soft text-danger-soft-foreground" } },
    { variant: "soft", color: "yellow", class: { base: "bg-extended-yellow-soft text-extended-yellow-soft-foreground" } },
    { variant: "soft", color: "blue", class: { base: "bg-extended-blue-soft text-extended-blue-soft-foreground" } },
    { variant: "soft", color: "purple", class: { base: "bg-extended-purple-soft text-extended-purple-soft-foreground" } },
    { variant: "soft", color: "pink", class: { base: "bg-extended-pink-soft text-extended-pink-soft-foreground" } },
    { variant: "soft", color: "orange", class: { base: "bg-extended-orange-soft text-extended-orange-soft-foreground" } },
    { variant: "soft", color: "teal", class: { base: "bg-extended-teal-soft text-extended-teal-soft-foreground" } },
    { variant: "soft", color: "lime", class: { base: "bg-extended-lime-soft text-extended-lime-soft-foreground" } },
    { variant: "soft", color: "orchid", class: { base: "bg-extended-orchid-soft text-extended-orchid-soft-foreground" } },
  ],
  defaultVariants: { size: "sm", variant: "soft", color: "default", shape: "rounded" },
});

type TagStyleProps = VariantProps<typeof tagStyles>;
export type TagSize = NonNullable<TagStyleProps["size"]>;
export type TagVariant = NonNullable<TagStyleProps["variant"]>;
export type TagColor = NonNullable<TagStyleProps["color"]>;
export type TagShape = NonNullable<TagStyleProps["shape"]>;

/** Figma 中存在的 variant × color 组合（filled 没有 default / black；soft 没有 white）。 */
export type TagTone =
  | { variant?: "soft"; color?: Exclude<TagColor, "white"> }
  | { variant: "filled"; color: Exclude<TagColor, "default" | "black"> };

export type TagProps = Omit<HTMLAttributes<HTMLSpanElement>, "color" | "className"> &
  TagTone & {
    /** 尺寸：xs 18 / sm 26 / md 32（px 高）。默认 sm。 */
    size?: TagSize;
    /** 形状：rounded（默认，按尺寸 4 / 6px 圆角）或 pill（全圆角胶囊）。 */
    shape?: TagShape;
    /** 左侧图标（Figma `showStartIcon`），尺寸自动为 11 / 14 / 14px。 */
    startIcon?: ReactNode;
    /** 传入后显示关闭按钮（Figma `showCloseIcon`）。 */
    onClose?: () => void;
    /** 关闭按钮图标，与 onClose 一起使用。 */
    closeIcon?: ReactNode;
    /** 关闭按钮的无障碍名称，默认 "Remove"。 */
    closeLabel?: string;
    /** 仅用于布局。 */
    className?: string;
    children?: ReactNode;
  };

/**
 * @example
 * <Tag size="xs" color="accent">NEW</Tag>
 * <Tag variant="filled" color="purple" startIcon={<CrownLineIcon />}>Pro</Tag>
 */
export function Tag({ size, shape, variant, color, startIcon, onClose, closeIcon, closeLabel = "Remove", className, children, ...rest }: TagProps) {
  const s = tagStyles({ size, shape, variant, color });
  return (
    <span {...rest} className={s.base({ className })}>
      {startIcon ? <span className={s.icon()}>{startIcon}</span> : null}
      {children}
      {onClose ? (
        <AriaButton aria-label={closeLabel} onPress={onClose} className={s.close()}>
          {closeIcon}
        </AriaButton>
      ) : null}
    </span>
  );
}
