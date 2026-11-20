"use client";

import { Badge as HeroBadge } from "@heroui/react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn, tv, type VariantProps } from "../../lib/cn.ts";

/**
 * Badge — Figma: Badge 页 / Badge 组件集 #726:8033（accent / neutral / dot × sm / md × single / double）
 * 与 BadgeType #1202:6965（图标按钮右上角的 count / dot 角标）。
 * 基于 HeroUI v3 Badge，样式见 badge.css。digits（single / double）由内容自动决定：单个字符时为正圆，多个字符时左右各 4px 内边距。
 */
export const badgeStyles = tv({
  base: "domo-badge",
  variants: {
    variant: {
      accent: "domo-badge--accent",
      neutral: "domo-badge--neutral",
      dot: "domo-badge--dot",
    },
    size: {
      xs: "domo-badge--xs",
      sm: "domo-badge--sm",
      md: "domo-badge--md",
    },
  },
  defaultVariants: { variant: "accent", size: "md" },
});

type BadgeStyleProps = VariantProps<typeof badgeStyles>;
export type BadgeVariant = NonNullable<BadgeStyleProps["variant"]>;
export type BadgeSize = NonNullable<BadgeStyleProps["size"]>;

export interface BadgeProps extends Omit<HTMLAttributes<HTMLSpanElement>, "color" | "className" | "children"> {
  /** 样式，对应 Figma `variant`：accent（品牌色底）/ neutral（半透明白底）/ dot（红色小圆点，不显示内容）。默认 `accent`。 */
  variant?: BadgeVariant;
  /**
   * 尺寸，对应 Figma `size`：sm 20px / md 24px 高（dot 为 8 / 12px 圆点）。默认 `md`。
   * `xs`（15px，Body/10-500）是 BadgeType 中挂在 32px 图标按钮上的计数角标尺寸，Badge 组件集暂缺该变体。
   */
  size?: BadgeSize;
  /** 显示的数字或短文本（如 9、99、99+）。Figma `digits` 由内容长度自动决定。`variant="dot"` 时忽略。 */
  children?: ReactNode;
  /** 仅用于布局（margin 等）。 */
  className?: string;
}

/**
 * 数字徽标 / 红点。单独使用时随文字排布；放进 <BadgeAnchor> 时自动定位到目标右上角。
 *
 * @example
 * <Badge>9</Badge>
 * <Badge variant="neutral" size="sm">99</Badge>
 * <BadgeAnchor>
 *   <Button variant="secondary" isIconOnly aria-label="Notifications"><BellLineIcon /></Button>
 *   <Badge variant="dot" size="sm" aria-label="有新通知" />
 * </BadgeAnchor>
 */
export function Badge({ variant, size, children, className, ...rest }: BadgeProps) {
  // 普通 span 上的 aria-label 会被读屏忽略（ARIA 规范不允许）：传了 aria-label 时作为图形（role="img"）朗读，
  // 如红点「有新通知」、数字「12 条未读」
  const labelled = rest["aria-label"] != null;
  return (
    <HeroBadge
      {...rest}
      role={rest.role ?? (labelled ? "img" : undefined)}
      color={variant === "dot" ? "danger" : variant === "neutral" ? "default" : "accent"}
      size={size === "md" || size === undefined ? "md" : "sm"}
      className={badgeStyles({ variant, size, className })}
    >
      {variant === "dot" ? null : children}
    </HeroBadge>
  );
}

export interface BadgeAnchorProps {
  /** 被标记的元素（通常是图标按钮）与一个 <Badge>。Badge 会定位到元素右上角。 */
  children: ReactNode;
  /** 仅用于布局。 */
  className?: string;
}

/** 角标定位容器（Figma BadgeType：count / dot 角标挂在图标按钮右上角）。 */
export function BadgeAnchor({ children, className }: BadgeAnchorProps) {
  return <HeroBadge.Anchor className={cn("domo-badge-anchor", className)}>{children}</HeroBadge.Anchor>;
}
