"use client";

import { CheckSmallLineIcon, InfoCircleLineIcon } from "@domoai/icons";
import { Popover as HeroPopover } from "@heroui/react";
import { useContext, type ComponentProps, type ReactNode } from "react";
import { ColorSwatch, ColorSwatchPicker as AriaColorSwatchPicker, ColorSwatchPickerItem, type ColorSwatchPickerProps as AriaColorSwatchPickerProps } from "react-aria-components";
import { cn, tv } from "../../lib/cn.ts";
import { Switch } from "../switch/switch.tsx";
import { Tooltip, TooltipTrigger } from "../tooltip/tooltip.tsx";
import { CreationPanelContext } from "./creation-panel.tsx";

/**
 * 生成参数设置 — Figma：BusinessComponents / CreationPanel 区块（Web）
 * - 参数面板（DropdownMenuWeb 6353:54355）：Ratio / Duration / Resolution / Audio，每组 标题 + SelectionGroup
 * - 开关面板（Dropdown 2688:6637）：No Watermark、Relax Mode、Lip Sync…，Screen Keying 下方是颜色选择
 * Web 用 <Popover> + <CreationSettingsPopover> 从 ButtonArea 的按钮弹出；移动端把同样的内容放进 <Drawer>。
 */

/* ── 浮层 ─────────────────────────────────────────────────────────────── */

type HeroContentProps = ComponentProps<typeof HeroPopover.Content>;

export const creationSettingsPanelStyles = tv({
  // surface 底、border-secondary 内描边、radius xl、shadow/200（与下拉菜单同一层级）
  base: "flex flex-col rounded-xl bg-surface text-foreground shadow-[inset_0_0_0_1px_var(--border-secondary),var(--shadow-200)] outline-none",
  variants: {
    // md：参数面板 padding 16、组间距 16；sm：开关面板 padding 8、行间距 4
    size: { md: "gap-4 p-4", sm: "gap-1 p-2" },
  },
  defaultVariants: { size: "md" },
});

export interface CreationSettingsPopoverProps extends Omit<HeroContentProps, "children" | "className"> {
  /**
   * md = 参数面板（默认）；sm = 开关面板（宽 260，用 className 设定）。
   * 放在 CreationPanel 的 footer 里时自动以底部操作栏为锚点（Figma 生成页 3.2.3 / 3.2.4）：
   * md 宽度 = 面板宽度 − 16、居中；sm 左边与面板对齐；底边距按钮顶部 4px。不在面板里时以触发按钮定位（placement）。
   */
  size?: "md" | "sm";
  /** 读屏名称，如 "Video settings"。 */
  "aria-label": string;
  children: ReactNode;
  /** 仅用于布局（宽度）。 */
  className?: string;
}

/**
 * 参数 / 开关浮层内容。放在 <Popover> 里，第一个子元素是触发按钮（如 <CreationPanelParams>）。
 *
 * @example
 * <Popover>
 *   <CreationPanelParams items={…} />
 *   <CreationSettingsPopover aria-label="Video settings" placement="top start" className="w-[444px]">
 *     <CreationSettingsSection label="Ratio"><SelectionGroup type="selectableCard" … /></CreationSettingsSection>
 *   </CreationSettingsPopover>
 * </Popover>
 */
export function CreationSettingsPopover({ size = "md", children, className, "aria-label": ariaLabel, placement = "top start", ...rest }: CreationSettingsPopoverProps) {
  const panel = useContext(CreationPanelContext);
  // 在面板里：锚点 = 底部操作栏（上沿比按钮高 8px，所以 offset -4 = 浮层底边距按钮 4px）
  const anchored = panel != null;
  return (
    <HeroPopover.Content
      {...rest}
      {...(anchored ? { triggerRef: panel!.footerRef, offset: -4, placement: size === "md" ? "top" : "top start" } : { placement })}
      className="domo-settings-popover"
    >
      <HeroPopover.Dialog
        aria-label={ariaLabel}
        className={creationSettingsPanelStyles({ size, className })}
        style={anchored && size === "md" ? { width: "calc(var(--trigger-width) - 16px)" } : undefined}
      >
        {children}
      </HeroPopover.Dialog>
    </HeroPopover.Content>
  );
}

/** 不带浮层的同款面板（放进 Drawer、或静态展示）。 */
export function CreationSettingsPanel({ size = "md", children, className }: { size?: "md" | "sm"; children: ReactNode; className?: string }) {
  return <div className={creationSettingsPanelStyles({ size, className })}>{children}</div>;
}

/* ── 参数分组 ─────────────────────────────────────────────────────────── */

/** 参数分组：标题（Body/14-500 foreground-tertiary）+ 选择组，间距 8。 */
export function CreationSettingsSection({ label, children, className }: { label: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex w-full flex-col gap-2", className)}>
      <span className="typo-body-14-500 text-foreground-tertiary">{label}</span>
      {children}
    </div>
  );
}

/* ── 开关行 ───────────────────────────────────────────────────────────── */

export interface CreationSettingsToggleProps {
  /** 名称（Body/14-500），同时作为开关的读屏名称。 */
  title: string;
  /** 说明：传了就在名称后显示 InfoCircleLine，悬停 / 聚焦显示提示。 */
  info?: ReactNode;
  isSelected?: boolean;
  defaultSelected?: boolean;
  onChange?: (isSelected: boolean) => void;
  isDisabled?: boolean;
  className?: string;
}

/** 开关行（Figma 开关面板里的 DropdownItem）：左右 padding 8、上下 12，右侧 Switch sm。 */
export function CreationSettingsToggle({ title, info, isSelected, defaultSelected, onChange, isDisabled, className }: CreationSettingsToggleProps) {
  return (
    <div className={cn("flex w-full items-center gap-2 rounded-lg px-2 py-3", className)}>
      <span className="flex min-w-0 flex-1 items-center gap-1">
        <span className="typo-body-14-500 whitespace-nowrap">{title}</span>
        {info != null ? (
          <Tooltip content={info}>
            <TooltipTrigger aria-label={`About ${title}`}>
              <InfoCircleLineIcon size={14} className="text-foreground" />
            </TooltipTrigger>
          </Tooltip>
        ) : null}
      </span>
      <Switch size="sm" aria-label={title} isSelected={isSelected} defaultSelected={defaultSelected} onChange={onChange} isDisabled={isDisabled} />
    </div>
  );
}

/** 开关面板里的分隔（16 高，中间 1px border-secondary 线，左右各缩进 8）。 */
export function CreationSettingsDivider() {
  return (
    <div role="separator" className="flex h-4 w-full shrink-0 items-center px-2">
      <span className="h-px w-full bg-border-secondary" />
    </div>
  );
}

/* ── 颜色选择 ─────────────────────────────────────────────────────────── */

/** Screen Keying 的背景色（Figma 开关面板，15 色）。 */
export const KEYING_COLORS = [
  "#04BE2D",
  "#FF5154",
  "#FF862E",
  "#FFC800",
  "#55FFF5",
  "#40A5FF",
  "#FFD9D9",
  "#6F4E1D",
  "#A449FE",
  "#FF00C7",
  "#FFFFFF",
  "#FFE9D5",
  "#7A7A7A",
  "#2C5274",
  "#000000",
] as const;

export interface ColorSwatchPickerProps extends Omit<AriaColorSwatchPickerProps, "className" | "children" | "style"> {
  /** 可选颜色（hex），默认 KEYING_COLORS。 */
  colors?: readonly string[];
  /** 读屏名称，如 "Keying color"。 */
  "aria-label": string;
  className?: string;
}

/**
 * 颜色选择（Figma 开关面板 color）：24px 圆形色块（Figma 的 1px 描边被色块盖住，不可见），选中显示 20px 对勾；间距 4，自动换行。
 * 基于 React Aria ColorSwatchPicker（方向键切换、读屏读出颜色名）。
 */
export function ColorSwatchPicker({ colors = KEYING_COLORS, className, ...rest }: ColorSwatchPickerProps) {
  return (
    <AriaColorSwatchPicker {...rest} className={cn("flex w-full flex-wrap items-center gap-1 px-2 pb-2", className)}>
      {colors.map((c) => (
        <ColorSwatchPickerItem
          key={c}
          color={c}
          className="group relative size-6 cursor-pointer rounded-full outline-none data-[focus-visible]:focus-ring"
        >
          <ColorSwatch className="size-full rounded-full" />
          <CheckSmallLineIcon size={20} className="pointer-events-none absolute left-0.5 top-0.5 hidden text-foreground group-data-[selected]:block" />
        </ColorSwatchPickerItem>
      ))}
    </AriaColorSwatchPicker>
  );
}
