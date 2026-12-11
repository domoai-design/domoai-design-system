"use client";

import type { ReactNode } from "react";
import { ToggleButton, ToggleButtonGroup, type Key, type ToggleButtonProps } from "react-aria-components";
import { tv, type VariantProps } from "../../lib/cn.ts";
import { Checkbox, CheckboxGroup } from "../checkbox/checkbox.tsx";
import { Radio, RadioGroup } from "../radio/radio.tsx";

/**
 * SelectionGroup — Figma: Radio 页 / SelectionGroup 组件集 #683:1175（type = SegmentedOption / SelectableCard / Radio / Checkbox）。
 * 选项形态：
 * - segmentedOption：.SegmentedOption #683:1107，胶囊分段控件（Monthly / Yearly、套餐切换）
 * - selectableCard：.SelectableCard #1202:4513，平分宽度的卡片（Agent 面板的 Video / Image / Settings、Ratio、Resolution、Audio）
 * - radio / checkbox：横向排列的 Radio / Checkbox（间距 24px）
 * segmentedOption 与 selectableCard 基于 React Aria ToggleButtonGroup（单选、不可取消选中、方向键切换）。
 */

// ── 外层容器 ─────────────────────────────────────────────────────────────
export const selectionGroupStyles = tv({
  slots: { base: "" },
  variants: {
    type: { segmentedOption: {}, selectableCard: {}, radio: {}, checkbox: {} },
    variant: { filled: {}, plain: {} },
    size: { sm: {}, md: {}, lg: {} },
  },
  // 未装 tailwind-merge：容器样式只在这里按 type × variant 给出，避免类名冲突
  compoundVariants: [
    // Figma type=SegmentedOption：surface/tertiary 底、padding 4、gap 4、全圆角，宽度随内容
    { type: "segmentedOption", variant: "filled", class: { base: "inline-flex items-center gap-1 overflow-clip rounded-full bg-surface-tertiary p-1" } },
    // plain（Web UI 移动端 Pricing 吸底栏）：无底色，选项平分宽度
    { type: "segmentedOption", variant: "plain", class: { base: "inline-flex w-full items-center gap-1 overflow-clip" } },
    // Figma type=SelectableCard：surface/inverse 底、padding 4、gap 4、radius/lg，撑满父容器
    { type: "selectableCard", class: { base: "domo-selection-group--card flex w-full items-stretch gap-1 rounded-lg bg-surface-inverse p-1" } },
  ],
  defaultVariants: { type: "segmentedOption", variant: "filled", size: "md" },
});

type GroupStyles = VariantProps<typeof selectionGroupStyles>;
export type SelectionGroupType = NonNullable<GroupStyles["type"]>;
export type SelectionGroupVariant = NonNullable<GroupStyles["variant"]>;
export type SelectionGroupSize = NonNullable<GroupStyles["size"]>;

// ── .SegmentedOption ─────────────────────────────────────────────────────
export const segmentedOptionStyles = tv({
  base: "inline-flex shrink-0 cursor-pointer items-center justify-center gap-0.5 whitespace-nowrap rounded-full px-3 outline-none transition-colors duration-150 data-[focus-visible]:focus-ring data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[selected]:bg-extended-white data-[selected]:text-foreground-inverse [&_svg]:size-3.5 [&_svg]:shrink-0",
  variants: {
    variant: {
      // Figma：default 文字 tertiary；hover 底 surface/secondary；selected 白底黑字 Medium；disabled 白字 50%
      filled:
        "text-foreground-tertiary data-[hovered]:not-data-[selected]:bg-surface-secondary data-[disabled]:not-data-[selected]:text-foreground",
      plain: "flex-1 text-foreground",
    },
    size: { sm: "", md: "", lg: "" },
  },
  compoundVariants: [
    { variant: "filled", size: "sm", class: "h-6 typo-body-14-400 data-[selected]:typo-body-14-500" },
    { variant: "filled", size: "md", class: "h-7 typo-body-14-400 data-[selected]:typo-body-14-500" },
    { variant: "filled", size: "lg", class: "h-8 typo-body-16-400 data-[selected]:typo-body-16-500" },
    { variant: "plain", class: "h-9 typo-body-14-500" },
  ],
  defaultVariants: { variant: "filled", size: "md" },
});

export interface SegmentedOptionProps extends Omit<ToggleButtonProps, "className" | "children" | "style"> {
  /** 尺寸，对应 Figma `size`：sm 24 / md 28 / lg 32px 高（plain 固定 36px）。默认 md。 */
  size?: SelectionGroupSize;
  /** filled（默认）/ plain（无底色、平分宽度）。 */
  variant?: SelectionGroupVariant;
  /** 文字左侧 14px 图标（Figma `showIcon` + `Icon`），颜色跟随文字。 */
  icon?: ReactNode;
  children: ReactNode;
  /** 仅用于布局。 */
  className?: string;
}

/**
 * 分段选项（Figma `.SegmentedOption`）。一般不单独使用，由 SelectionGroup type="segmentedOption" 生成；
 * 需要自定义内容时可放进 react-aria 的 ToggleButtonGroup，或单独作为开关按钮（传 isSelected）。
 */
export function SegmentedOption({ size, variant, icon, children, className, ...rest }: SegmentedOptionProps) {
  return (
    <ToggleButton {...rest} className={segmentedOptionStyles({ size, variant, className })}>
      {icon}
      {children}
    </ToggleButton>
  );
}

// ── .SelectableCard ──────────────────────────────────────────────────────
export const selectableCardStyles = tv({
  slots: {
    base: "flex min-w-0 flex-1 basis-0 cursor-pointer flex-col items-center justify-center gap-1 whitespace-nowrap rounded-md text-foreground-tertiary outline-none transition-colors duration-150 typo-body-14-400 data-[focus-visible]:focus-ring data-[hovered]:bg-default-hover data-[selected]:bg-default-hover data-[selected]:text-foreground data-[selected]:typo-body-14-500 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[disabled]:not-data-[selected]:text-foreground",
    icon: "flex size-6 shrink-0 items-center justify-center [&_svg]:size-6",
    label: "flex items-center justify-center gap-0.5",
    labelIcon: "flex size-3 shrink-0 items-center justify-center [&_svg]:size-3",
  },
  variants: {
    // Figma 卡片 padding 12（带图标，72px 高）；Agent 面板里纯文字的卡片 padding 6（32px 高）
    hasIcon: { true: { base: "py-3" }, false: { base: "py-1.5" } },
  },
  defaultVariants: { hasIcon: false },
});

export interface SelectableCardProps extends Omit<ToggleButtonProps, "className" | "children" | "style"> {
  /** 文字上方 24px 图标（Figma `showIcon` + `Icon`）。有图标时卡片 72px 高，否则 32px。 */
  icon?: ReactNode;
  /** 文字左侧 12px 小图标（Figma `showLabelIcon` + `LabelIcon`），如 LockFill 表示需要升级。 */
  labelIcon?: ReactNode;
  children: ReactNode;
  /** 仅用于布局。 */
  className?: string;
}

/**
 * 可选卡片（Figma `.SelectableCard`）。一般由 SelectionGroup type="selectableCard" 生成，
 * 在组内平分宽度；hover / selected 底色 default/hover，selected 文字变白且 Medium。
 */
export function SelectableCard({ icon, labelIcon, children, className, ...rest }: SelectableCardProps) {
  const s = selectableCardStyles({ hasIcon: icon != null });
  return (
    <ToggleButton {...rest} className={s.base({ className })}>
      {icon != null ? <span className={s.icon()}>{icon}</span> : null}
      <span className={s.label()}>
        {labelIcon != null ? <span className={s.labelIcon()}>{labelIcon}</span> : null}
        {children}
      </span>
    </ToggleButton>
  );
}

// ── SelectionGroup ───────────────────────────────────────────────────────
export interface SelectionGroupOption<K extends string> {
  id: K;
  label: ReactNode;
  /** segmentedOption：文字左侧 14px 图标；selectableCard：文字上方 24px 图标。radio / checkbox 不使用。 */
  icon?: ReactNode;
  /** selectableCard：文字左侧 12px 小图标（Figma `showLabelIcon`）。 */
  labelIcon?: ReactNode;
  isDisabled?: boolean;
  /** label 不是纯文字（如只有图标）时的读屏文字。 */
  "aria-label"?: string;
}

interface SelectionGroupBaseProps<K extends string> {
  /** 选项列表 */
  options: SelectionGroupOption<K>[];
  /** 整组禁用 */
  isDisabled?: boolean;
  /** 读屏用的组名（没有可见标题时必填） */
  "aria-label"?: string;
  /** 关联可见标题的 id（如 Agent 面板里的「Ratio」） */
  "aria-labelledby"?: string;
  /**
   * 卡片式（type="selectableCard"）按 N 列网格排布、自动换行，如生成参数面板的 4s–15s 时长（6 列）。
   * 不传则所有选项排成一行平分宽度。
   */
  columns?: number;
  /** 仅用于布局 */
  className?: string;
}

export interface SelectionGroupSingleProps<K extends string> extends SelectionGroupBaseProps<K> {
  /**
   * 选项形态，对应 Figma `type`：segmentedOption（默认，分段胶囊）/ selectableCard（平分宽度的卡片）/ radio（单选圆点）。
   * 多选用 type="checkbox"。
   */
  type?: Exclude<SelectionGroupType, "checkbox">;
  /** 当前选中项（受控） */
  value?: K;
  /** 初始选中项（非受控） */
  defaultValue?: NoInfer<K>;
  onChange?: (value: K) => void;
  /** 仅 segmentedOption：filled（默认，有底色）/ plain（无底色、选项平分宽度） */
  variant?: SelectionGroupVariant;
  /** 仅 segmentedOption：选项高度 sm 24 / md 28 / lg 32px（plain 固定 36px）。默认 md。 */
  size?: SelectionGroupSize;
}

export interface SelectionGroupMultipleProps<K extends string> extends SelectionGroupBaseProps<K> {
  /** Figma type=Checkbox：横向排列的多选框。 */
  type: "checkbox";
  /** 当前选中项（受控） */
  value?: K[];
  /** 初始选中项（非受控） */
  defaultValue?: NoInfer<K>[];
  onChange?: (value: K[]) => void;
}

export type SelectionGroupProps<K extends string> = SelectionGroupSingleProps<K> | SelectionGroupMultipleProps<K>;

/**
 * 一组选项。四种形态对应 Figma SelectionGroup 的 type。
 *
 * @example
 * // 分段：月付 / 年付
 * <SelectionGroup aria-label="Billing" size="sm" value={billing} onChange={setBilling}
 *   options={[{ id: "monthly", label: "Monthly" }, { id: "yearly", label: "Yearly" }]} />
 * // 卡片：Agent 面板的 Ratio
 * <SelectionGroup type="selectableCard" aria-labelledby="ratio-title" value={ratio} onChange={setRatio}
 *   options={[{ id: "auto", label: "Auto", icon: <RadioAutoLineIcon /> }, { id: "16:9", label: "16:9", icon: <Ratio16x9LineIcon /> }]} />
 * // 多选
 * <SelectionGroup type="checkbox" aria-label="Format" value={formats} onChange={setFormats} options={…} />
 */
export function SelectionGroup<K extends string>(props: SelectionGroupProps<K>) {
  const { options, isDisabled, className } = props;
  const aria = { "aria-label": props["aria-label"], "aria-labelledby": props["aria-labelledby"] };

  if (props.type === "checkbox") {
    const { value, defaultValue, onChange } = props;
    return (
      <CheckboxGroup
        {...aria}
        isDisabled={isDisabled}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange ? (next) => onChange(next as K[]) : undefined}
        className={className}
      >
        {options.map((o) => (
          <Checkbox key={o.id} value={o.id} isDisabled={o.isDisabled} aria-label={o["aria-label"]}>
            {o.label}
          </Checkbox>
        ))}
      </CheckboxGroup>
    );
  }

  const { type = "segmentedOption", value, defaultValue, onChange, variant, size } = props;

  if (type === "radio") {
    return (
      <RadioGroup
        {...aria}
        isDisabled={isDisabled}
        value={value}
        defaultValue={defaultValue}
        onChange={onChange ? (next) => onChange(next as K) : undefined}
        className={className}
      >
        {options.map((o) => (
          <Radio key={o.id} value={o.id} isDisabled={o.isDisabled} aria-label={o["aria-label"]}>
            {o.label}
          </Radio>
        ))}
      </RadioGroup>
    );
  }

  const toKeys = (k: K | undefined) => (k === undefined ? undefined : [k as Key]);
  return (
    <ToggleButtonGroup
      {...aria}
      isDisabled={isDisabled}
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={toKeys(value)}
      defaultSelectedKeys={toKeys(defaultValue)}
      onSelectionChange={(keys) => {
        const next = [...keys][0];
        if (next !== undefined) onChange?.(next as K);
      }}
      className={selectionGroupStyles({ type, variant }).base({ className })}
      style={props.columns && type === "selectableCard" ? { display: "grid", gridTemplateColumns: `repeat(${props.columns}, minmax(0, 1fr))` } : undefined}
    >
      {options.map((o) =>
        type === "selectableCard" ? (
          <SelectableCard key={o.id} id={o.id} isDisabled={o.isDisabled} aria-label={o["aria-label"]} icon={o.icon} labelIcon={o.labelIcon}>
            {o.label}
          </SelectableCard>
        ) : (
          <SegmentedOption key={o.id} id={o.id} isDisabled={o.isDisabled} aria-label={o["aria-label"]} variant={variant} size={size} icon={o.icon}>
            {o.label}
          </SegmentedOption>
        ),
      )}
    </ToggleButtonGroup>
  );
}
