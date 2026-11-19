"use client";

import type { ReactNode } from "react";
import { ToggleButton, ToggleButtonGroup } from "react-aria-components";
import { tv, type VariantProps } from "../../lib/cn.ts";

/**
 * SelectionGroup — Figma: SelectionGroup 组件集（type=SegmentedOption），实例见 Web UI #14192:21950。
 * 一组互斥选项，选中项为白色胶囊。基于 react-aria ToggleButtonGroup（单选、不可取消选中、方向键切换）。
 *
 * - filled：带 surface/tertiary 底的分段控件（Monthly / Yearly、Basic plan / Pro plan …）
 * - plain：无底色，选项平分宽度（移动端 Pricing 底部的套餐切换）
 */
export const selectionGroupStyles = tv({
  slots: {
    base: "inline-flex items-center gap-1 overflow-clip",
    option:
      "inline-flex shrink-0 cursor-pointer items-center justify-center gap-0.5 whitespace-nowrap rounded-full outline-none transition-colors duration-150 data-[focus-visible]:focus-ring data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[selected]:bg-extended-white data-[selected]:text-foreground-inverse",
  },
  variants: {
    variant: {
      filled: { base: "rounded-full bg-surface-tertiary p-1 backdrop-blur-md", option: "text-foreground-tertiary hover:text-foreground" },
      plain: { base: "w-full", option: "flex-1 text-foreground" },
    },
    size: { sm: {}, md: {}, lg: {} },
  },
  // 未装 tailwind-merge：高度 / 内边距 / 字号只在这里按 variant × size 给出，避免类名冲突
  compoundVariants: [
    // filled：未选中 Regular、选中 Medium（Figma .SegmentedOption）
    { variant: "filled", size: "sm", class: { option: "h-7 px-6 typo-body-14-400 data-[selected]:typo-body-14-500" } },
    { variant: "filled", size: "md", class: { option: "h-8 px-3 typo-body-16-400 data-[selected]:typo-body-16-500" } },
    { variant: "filled", size: "lg", class: { option: "h-9 px-6 typo-body-16-400 data-[selected]:typo-body-16-500" } },
    // plain：固定 36px、Medium（Figma 移动端 Pricing Footer）
    { variant: "plain", class: { option: "h-9 px-3 typo-body-14-500" } },
  ],
  defaultVariants: { variant: "filled", size: "md" },
});

type Styles = VariantProps<typeof selectionGroupStyles>;
export type SelectionGroupVariant = NonNullable<Styles["variant"]>;
export type SelectionGroupSize = NonNullable<Styles["size"]>;

export interface SelectionGroupOption<K extends string> {
  id: K;
  label: ReactNode;
  isDisabled?: boolean;
}

export interface SelectionGroupProps<K extends string> {
  /** 选项列表 */
  options: SelectionGroupOption<K>[];
  /** 当前选中项（受控） */
  value: K;
  onChange: (value: K) => void;
  /** filled（默认，有底色）/ plain（无底色、选项平分宽度） */
  variant?: SelectionGroupVariant;
  /** 选项高度 sm 28 / md 32 / lg 36px（plain 固定 36px） */
  size?: SelectionGroupSize;
  "aria-label": string;
  /** 仅用于布局 */
  className?: string;
}

/**
 * @example
 * <SelectionGroup aria-label="Billing" value={billing} onChange={setBilling}
 *   options={[{ id: "monthly", label: "Monthly" }, { id: "yearly", label: "Yearly" }]} />
 */
export function SelectionGroup<K extends string>({ options, value, onChange, variant, size, className, ...rest }: SelectionGroupProps<K>) {
  const s = selectionGroupStyles({ variant, size });
  return (
    <ToggleButtonGroup
      {...rest}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[value]}
      onSelectionChange={(keys) => {
        const next = [...keys][0];
        if (next !== undefined) onChange(next as K);
      }}
      className={s.base({ className })}
    >
      {options.map((o) => (
        <ToggleButton key={o.id} id={o.id} isDisabled={o.isDisabled} className={s.option()}>
          {o.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
}
