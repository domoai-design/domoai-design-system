"use client";

import { CreditLineIcon } from "@domoai/icons";
import type { ReactNode } from "react";
import { tv } from "../../lib/cn.ts";
import { Button, type ButtonProps } from "../button/button.tsx";

/**
 * GenerateButton — Figma: CreationPanel 页 / 组件集 #16051:8624（state=default|hover|disabled × content=with-cost|label-only）。
 * 在 Button primary / lg 上组合：动词 + 价格（积分图标 + 数值）一起居中，按文字基线对齐。
 * state=hover / disabled 由 Button 处理（accent-hover、opacity = disabled-opacity）；content 由是否传 `cost` 决定。
 * 样式覆盖在 generate-button.css。
 */
export const generateButtonStyles = tv({
  slots: {
    base: "domo-generate-button",
    content: "domo-generate-button__content",
    label: "domo-generate-button__label",
    cost: "domo-generate-button__cost",
    costValue: "domo-generate-button__cost-value",
  },
  variants: {
    // 可点时带顶部 1px 高光（Figma effect highlight/top），不可点时去掉
    highlight: { true: { base: "shadow-highlight-top" } },
  },
});

const creditFormat = new Intl.NumberFormat("en-US");

/** 积分数值加千位分隔：9999 → "9,999"。纯数字字符串同样格式化，其他字符串原样返回。 */
export function formatCredits(value: number | string): string {
  if (typeof value === "number") return Number.isFinite(value) ? creditFormat.format(value) : String(value);
  const trimmed = value.trim();
  return /^-?\d+(\.\d+)?$/.test(trimmed) ? creditFormat.format(Number(trimmed)) : value;
}

export interface GenerateButtonProps
  extends Omit<ButtonProps, "variant" | "size" | "isIconOnly" | "startIcon" | "endIcon" | "children" | "isPending"> {
  /** 按钮文字，对应 Figma `label`。默认 "Generate"。 */
  label?: ReactNode;
  /**
   * 本次生成消耗的积分，对应 Figma `cost`。传了显示「label ⓓ 价格」（content=with-cost），
   * 不传只显示 label（content=label-only：表单未填写、Relax 模式不扣积分）。数字自动加千位分隔。
   */
  cost?: number | string;
  /** 不可点（表单未填写等），对应 Figma state=disabled。 */
  isDisabled?: boolean;
  /** 仅用于布局（margin、flex、宽度）。最小宽度固定为内容宽度，不会被压缩。 */
  className?: string;
}

/**
 * 创作面板的生成按钮：动词居中，价格弱化跟在后面。没有加载 / 提交中状态。
 *
 * @example
 * <GenerateButton cost={150} onPress={generate} />
 * <GenerateButton isDisabled />            // 未填写：只显示 Generate，不可点
 * <GenerateButton onPress={generate} />    // Relax：不扣积分，只显示 Generate
 */
export function GenerateButton({ label = "Generate", cost, isDisabled, className, ...rest }: GenerateButtonProps) {
  const s = generateButtonStyles({ highlight: !isDisabled });
  const hasCost = cost !== undefined && cost !== null && cost !== "";
  return (
    <Button {...rest} variant="primary" size="lg" isDisabled={isDisabled} className={s.base({ className })}>
      <span className={s.content()}>
        <span className={s.label()}>{label}</span>
        {hasCost ? (
          <span className={s.cost()}>
            <CreditLineIcon />
            <span className={s.costValue()}>{formatCredits(cost)}</span>
          </span>
        ) : null}
      </span>
    </Button>
  );
}
