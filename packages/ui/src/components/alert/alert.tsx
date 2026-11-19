"use client";

import { TipsFillIcon } from "@domoai/icons";
import { Alert as HeroAlert } from "@heroui/react";
import type { ReactNode } from "react";
import { tv, type VariantProps } from "../../lib/cn.ts";

/**
 * Alert — Figma: Alert 页 / Alert 组件集 #1954:8179（type = tip / warning）。
 * 页面内的静态提示条：14px 图标 + 一段 Body/12-400 文字，内边距 8 / 12、间距 8、圆角 radius/md。
 * 包装 HeroUI `Alert`（.alert / .alert__indicator / .alert__content / .alert__description），样式覆盖见 alert.css。
 */
export const alertStyles = tv({
  base: "domo-alert",
  variants: {
    type: {
      tip: "domo-alert--tip",
      warning: "domo-alert--warning",
    },
  },
  defaultVariants: { type: "warning" },
});

export type AlertType = NonNullable<VariantProps<typeof alertStyles>["type"]>;

/** DomoAI type → HeroUI status（只用来保留 HeroUI 的语义类，颜色由 alert.css 决定） */
const HERO_STATUS = { tip: "default", warning: "warning" } as const;

export interface AlertProps {
  /** 提示类型，对应 Figma `type`：`warning` 黄色警示底（默认）/ `tip` 中性灰底。 */
  type?: AlertType;
  /** 提示文字（Body/12-400，可多行）。 */
  children: ReactNode;
  /** 替换左侧图标（默认 TipsFill 14px，颜色跟随类型）。传 `null` 隐藏图标。 */
  icon?: ReactNode;
  /** 仅用于布局（margin、宽度等）。默认撑满父容器宽度。 */
  className?: string;
}

/**
 * DomoAI Alert。
 *
 * @example
 * <Alert type="warning">Due to Alipay restrictions, you can only upgrade plans after the current subscription ends.</Alert>
 * <Alert type="tip">Relax Mode doesn't use credits.</Alert>
 */
export function Alert({ type = "warning", children, icon, className }: AlertProps) {
  return (
    <HeroAlert status={HERO_STATUS[type]} className={alertStyles({ type, className })}>
      {icon === null ? null : <HeroAlert.Indicator>{icon ?? <TipsFillIcon size={14} />}</HeroAlert.Indicator>}
      <HeroAlert.Content>
        <HeroAlert.Description>{children}</HeroAlert.Description>
      </HeroAlert.Content>
    </HeroAlert>
  );
}
