"use client";

import { Avatar as HeroAvatar, type AvatarProps as HeroAvatarProps } from "@heroui/react";
import type { ReactNode } from "react";
import { tv, type VariantProps } from "../../lib/cn.ts";

/**
 * Avatar — 用户头像（圆形图片，加载失败或无图时显示姓名首字母）。
 * Figma 没有独立的头像组件集，尺寸取自 Navigation 页的用法：
 * - sm 32px：TopBarMobile #6764:108028 右上角头像
 * - md 36px：侧栏展开时的账户行 .Avatar #1666:2874
 * - lg 40px：侧栏收起时的账户入口 .Avatar #1666:3104
 * 基于 HeroUI v3 Avatar，样式见 avatar.css。
 */
export const avatarStyles = tv({
  base: "domo-avatar",
  variants: {
    size: {
      sm: "domo-avatar--sm",
      md: "domo-avatar--md",
      lg: "domo-avatar--lg",
    },
  },
  defaultVariants: { size: "md" },
});

type AvatarStyleProps = VariantProps<typeof avatarStyles>;
export type AvatarSize = NonNullable<AvatarStyleProps["size"]>;

export interface AvatarProps extends Omit<HeroAvatarProps, "size" | "color" | "variant" | "className" | "children"> {
  /** 头像图片地址。不传或加载失败时显示 fallback。 */
  src?: string;
  /** 用户名：用于图片的替代文本，以及无图时的首字母。 */
  name?: string;
  /** 图片替代文本，默认取 `name`。头像旁边已经显示了用户名时传 `""`（装饰性）。 */
  alt?: string;
  /** 自定义无图时的内容，默认是 `name` 的首字母。 */
  fallback?: ReactNode;
  /** 尺寸：sm 32 / md 36 / lg 40（px）。默认 `md`。 */
  size?: AvatarSize;
  /** 仅用于布局（margin、flex 等）。 */
  className?: string;
}

/** 取用户名的首字母（最多 2 个），用作无图时的占位。 */
function initialsOf(name?: string) {
  if (!name) return null;
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0]!.charAt(0) + parts[parts.length - 1]!.charAt(0) : (parts[0] ?? "").charAt(0);
  return letters.toUpperCase();
}

/**
 * 圆形用户头像。
 *
 * @example
 * <Avatar src={user.avatarUrl} name={user.name} size="sm" />
 */
export function Avatar({ src, name, alt, fallback, size, className, ...rest }: AvatarProps) {
  return (
    <HeroAvatar {...rest} className={avatarStyles({ size, className })}>
      {src ? <HeroAvatar.Image src={src} alt={alt ?? name ?? ""} /> : null}
      <HeroAvatar.Fallback className="domo-avatar__fallback">{fallback ?? initialsOf(name)}</HeroAvatar.Fallback>
    </HeroAvatar>
  );
}
