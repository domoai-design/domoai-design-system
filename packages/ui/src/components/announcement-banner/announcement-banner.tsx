"use client";

import { CloseLineIcon } from "@domoai/icons";
import type { ReactNode } from "react";
import { Button as AriaButton, Link as AriaLink } from "react-aria-components";
import { tv, type VariantProps } from "../../lib/cn.ts";

/**
 * AnnouncementBanner — Figma: AnnouncementBanner 页 #14125:269781 / 组件 #14127:7953
 * （属性 message / showAction / dismissible；Web UI 实例 #14195:67379）。
 * 页面顶部的全宽公告条：一句文案 + 一个行动按钮 + 右侧关闭按钮。是否吸顶由页面决定。
 * Figma 属性对应：message → children；showAction → 传 `actionLabel`；dismissible → 传 `onDismiss`。
 * 设计评审后代码已调整 accent 版的字号与按钮尺寸（REPORT N29，以代码为准）。
 *
 * - tone="accent"（Figma 原稿）：品牌绿底、黑字、黑色胶囊按钮
 * - tone="dark"（新增，Figma 待补）：深色底、白字、品牌绿按钮，用于深色主视觉的活动
 *
 * 注：Figma 的 ActionButton 底色是未绑定变量的纯黑，这里用 --background（深色主题下为黑）。
 *
 * 响应式按横幅自身宽度判断（容器查询，断点 768px 与全站 md 一致），而不是视口宽度：
 * 横幅放进比视口窄的容器（侧栏旁的主区域、文档预览）时也会切到紧凑布局，按钮不会盖住关闭按钮。
 */
export const announcementBannerStyles = tv({
  slots: {
    // 外层负责底色并作为查询容器；内层负责布局
    base: "domo-announcement @container w-full",
    inner:
      "relative flex min-h-12 w-full items-center justify-center gap-3 py-2 pl-3 pr-12 @min-[768px]:gap-5 @min-[768px]:px-14",
    // 窄（<768px）：文案占满剩余宽度、左对齐，按钮靠右；宽（≥768px）：整体居中，文案过长时可收缩换行
    message:
      "min-w-0 flex-1 text-left typo-body-14-500 @min-[768px]:flex-initial @min-[768px]:text-center @min-[768px]:typo-body-16-500",
    accessory: "hidden shrink-0 @min-[768px]:flex",
    action:
      "group inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-full pl-4 pr-3 typo-body-14-500 outline-none transition-colors data-[focus-visible]:focus-ring",
    actionIcon:
      "inline-flex transition-transform duration-fast group-data-[hovered]:translate-x-0.5 motion-reduce:transition-none",
    dismiss:
      "absolute right-3 top-1/2 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full outline-none transition-[color,background-color,opacity] data-[focus-visible]:focus-ring",
  },
  variants: {
    tone: {
      accent: {
        base: "bg-accent text-foreground-inverse",
        action: "bg-background text-foreground data-[hovered]:bg-surface",
        dismiss:
          "text-foreground-inverse opacity-70 data-[hovered]:bg-extended-black data-[hovered]:opacity-100",
      },
      dark: {
        base: "border-b border-border-secondary bg-background text-foreground",
        action: "bg-accent text-accent-foreground data-[hovered]:bg-accent-hover",
        dismiss: "text-foreground data-[hovered]:bg-default",
      },
    },
  },
  defaultVariants: { tone: "accent" },
});

export type AnnouncementBannerTone = NonNullable<
  VariantProps<typeof announcementBannerStyles>["tone"]
>;

export interface AnnouncementBannerProps {
  /** 公告文案（一句话），对应 Figma `message`。 */
  children: ReactNode;
  /** 行动按钮文字，如 "Claim Deal"；不传则不显示按钮（对应 Figma `showAction`）。 */
  actionLabel?: string;
  /** 按钮文字后的图标（如 ArrowRightSmallLineIcon，16px），hover 时右移一点 */
  actionIcon?: ReactNode;
  /** 行动按钮跳转地址（与 onAction 二选一） */
  href?: string;
  /** 行动按钮点击回调 */
  onAction?: () => void;
  /** 关闭回调；不传则不显示关闭按钮（对应 Figma `dismissible`）。关闭后多久再出现由业务决定 */
  onDismiss?: () => void;
  /** 文案与按钮之间的附加信息（如倒计时），仅横幅宽度 ≥768px 时显示 */
  accessory?: ReactNode;
  /** 底色：`accent` 品牌绿（Figma 原稿，默认）/ `dark` 深色底（Figma 待补）。 */
  tone?: AnnouncementBannerTone;
  /** 区域的读屏名称，默认 "Announcement"。同一页面有多条横幅时传不同名称。 */
  "aria-label"?: string;
  /** 仅用于布局 */
  className?: string;
}

/**
 * @example
 * <AnnouncementBanner actionLabel="Claim Deal" href="/pricing?promotion_code=X" onDismiss={hide}>
 *   Black Friday Sale: Save up to 37% on DomoAI!
 * </AnnouncementBanner>
 */
export function AnnouncementBanner({
  children,
  actionLabel,
  actionIcon,
  href,
  onAction,
  onDismiss,
  accessory,
  tone,
  className,
  "aria-label": ariaLabel = "Announcement",
}: AnnouncementBannerProps) {
  const s = announcementBannerStyles({ tone });
  const label = actionLabel && (
    <>
      {actionLabel}
      {actionIcon && <span className={s.actionIcon()}>{actionIcon}</span>}
    </>
  );
  return (
    <div
      role="region"
      aria-label={ariaLabel}
      className={s.base({ className })}
      data-tone={tone ?? "accent"}
    >
      <div className={s.inner()}>
        <p className={s.message()}>{children}</p>
        {accessory && <div className={s.accessory()}>{accessory}</div>}
        {!label ? null : href ? (
          <AriaLink href={href} className={s.action()} onPress={onAction}>
            {label}
          </AriaLink>
        ) : (
          <AriaButton className={s.action()} onPress={onAction}>
            {label}
          </AriaButton>
        )}
        {onDismiss && (
          <AriaButton aria-label="Dismiss announcement" className={s.dismiss()} onPress={onDismiss}>
            <CloseLineIcon size={18} />
          </AriaButton>
        )}
      </div>
    </div>
  );
}
