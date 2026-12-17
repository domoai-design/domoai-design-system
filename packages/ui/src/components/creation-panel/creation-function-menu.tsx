"use client";

import { GenerateLineIcon } from "@domoai/icons";
import { Dropdown as HeroDropdown } from "@heroui/react";
import type { ComponentProps, ReactNode } from "react";
import { Button as AriaButton, Header, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { cn } from "../../lib/cn.ts";
import { DropdownMenu, type DropdownMenuProps } from "../dropdown/dropdown.tsx";

/**
 * 生成功能切换菜单 — Figma：BusinessComponents / CreationPanel 区块
 * - grid：Web 下拉（DropdownMenuWeb AI Video 15625:137931 / AI Image 3036:144603），功能卡片 ControlPanelFunction 2236:2707（两列、220×90，浮层 padding 8，行列间距 4）
 * - list：移动端（ControlPanelFunction/DropdownMenu 2939:61932），分组标题 + 两列紧凑项
 * 放在 <Dropdown> 里，第一个子元素是 <CreationPanelHeader>（Web）或 <CreationChatBox> 的功能按钮（移动端）。
 */

type HeroPopoverProps = ComponentProps<typeof HeroDropdown.Popover>;
type HeroMenuProps<T extends object> = ComponentProps<typeof HeroDropdown.Menu<T>>;
type HeroItemProps = ComponentProps<typeof HeroDropdown.Item>;
type HeroSectionProps = ComponentProps<typeof HeroDropdown.Section>;

export type CreationFunctionMenuVariant = "grid" | "list";

export interface CreationFunctionMenuProps<T extends object> extends Omit<HeroMenuProps<T>, "className"> {
  /** grid = Web 功能卡片（默认）；list = 移动端分组列表（配合 <CreationFunctionSection>）。 */
  variant?: CreationFunctionMenuVariant;
  /**
   * 浮层位置。grid 默认 bottom：面板顶部按钮正下方、与按钮同宽、间距 4（Figma 生成页 3.2.1）；
   * list 默认 top start：底部输入条上方，左边与输入条对齐、距功能按钮 8（Figma Mobile 区块）。
   */
  placement?: HeroPopoverProps["placement"];
  /** 与触发按钮的距离。grid 默认 4，list 默认 8。 */
  offset?: number;
  /** 水平偏移。list 默认 -8（从功能按钮左移到输入条左边）。 */
  crossOffset?: number;
  /** 仅用于布局。宽度：grid 跟随触发按钮（面板宽，默认 460），list 359。 */
  className?: string;
}

/**
 * 功能切换菜单。用 `selectionMode="single"` + `selectedKeys` 标出当前功能，`onAction` 切换。
 *
 * @example
 * <Dropdown>
 *   <CreationPanelHeader icon={<ImageToVideoLineIcon />}>Image to Video</CreationPanelHeader>
 *   <CreationFunctionMenu aria-label="AI Video" selectionMode="single" selectedKeys={[current]} onAction={setCurrent}>
 *     <CreationFunctionItem id="i2v" icon={<ImageToVideoLineIcon />}>Image to Video</CreationFunctionItem>
 *   </CreationFunctionMenu>
 * </Dropdown>
 */
export function CreationFunctionMenu<T extends object>({ variant = "grid", placement, offset, crossOffset, className, ...rest }: CreationFunctionMenuProps<T>) {
  const grid = variant === "grid";
  return (
    <HeroDropdown.Popover
      placement={placement ?? (grid ? "bottom" : "top start")}
      offset={offset ?? (grid ? 4 : 8)}
      crossOffset={crossOffset ?? (grid ? 0 : -8)}
      className={cn("domo-function-menu", `domo-function-menu--${variant}`, className)}
    >
      <HeroDropdown.Menu {...rest} className="domo-function-menu__menu" />
    </HeroDropdown.Popover>
  );
}

export interface CreationFunctionItemProps extends Omit<HeroItemProps, "children" | "className"> {
  /** 功能图标（grid 34px / list 20px），如 <ImageToVideoLineIcon />。 */
  icon: ReactNode;
  /** 功能名称。 */
  children: string;
}

/**
 * 菜单里的一个功能（Figma ControlPanelFunction）：
 * grid — 卡片：图标 34 + Body/14-500，hover surface-tertiary，选中 accent-soft 底 + accent-soft-foreground（Body/14-700）；
 * list — 紧凑项：图标 20 + Body/12-500，44 高，选中 accent-soft-hover 底 + accent-soft-foreground。
 */
export function CreationFunctionItem({ icon, children, ...rest }: CreationFunctionItemProps) {
  return (
    <HeroDropdown.Item {...rest} textValue={children} className="domo-function-item">
      <span className="domo-function-item__icon" aria-hidden>
        {icon}
      </span>
      <span className="domo-function-item__label">{children}</span>
    </HeroDropdown.Item>
  );
}

export interface CreationFunctionSectionProps<T extends object> extends Omit<HeroSectionProps, "children" | "className"> {
  /** 分组标题（Body/14-500 foreground-tertiary），如 "AI Video"。 */
  title: string;
  children: ReactNode;
}

/** list 菜单里的分组（Figma 移动端 AI Video / AI Image）。 */
export function CreationFunctionSection<T extends object>({ title, children, ...rest }: CreationFunctionSectionProps<T>) {
  return (
    <HeroDropdown.Section {...(rest as object)} aria-label={title} className="domo-function-section">
      <Header className="domo-function-section__title">{title}</Header>
      {children}
    </HeroDropdown.Section>
  );
}

/* ── 移动端底部输入条 ─────────────────────────────────────────────────── */

export interface CreationChatBoxProps {
  /** 左侧功能按钮的图标（24px，当前功能）。放进 <Dropdown> 时用 `functionButton` 渲染位置作为触发器，见示例。 */
  functionIcon: ReactNode;
  /** 功能按钮的读屏名称，如当前功能名 "Image to Video"。 */
  functionLabel: string;
  /** 点击功能按钮（不放进 Dropdown 时使用）。 */
  onFunctionPress?: () => void;
  /** 输入条里的提示文字，默认 "Tell us your creative idea..."。 */
  placeholder?: string;
  /** 点击输入条（通常打开创作抽屉）。 */
  onPress?: () => void;
  /** 点击右侧生成按钮。 */
  onSubmit?: () => void;
  /** 生成按钮不可用。 */
  isSubmitDisabled?: boolean;
  /** 替换左侧功能按钮（如包在 <Dropdown> 里的触发器）。 */
  functionButton?: ReactNode;
  className?: string;
}

// 描边用内阴影画（Figma 内描边不占布局；用 border 会让文字和按钮整体右移 1px）
const CHATBOX_SURFACE = "bg-surface-glass shadow-[inset_0_0_0_1px_var(--border-secondary)] backdrop-blur-xl";

/** 移动端功能按钮：44 圆形、毛玻璃底 surface-glass + 背景模糊 blur/xl + border-secondary（Figma CreationInputBar 的 FunctionButton）。 */
export function CreationChatBoxFunctionButton({ icon, label, ...rest }: { icon: ReactNode; label: string } & Omit<AriaButtonProps, "className" | "children">) {
  return (
    <AriaButton
      {...rest}
      aria-label={label}
      className={cn("flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-foreground outline-none data-[focus-visible]:focus-ring [&>svg]:size-6", CHATBOX_SURFACE)}
    >
      {icon}
    </AriaButton>
  );
}

/**
 * 移动端生成页底部输入条（Figma CreationInputBar 6138:202020，原名 ChatBox）：左侧当前功能按钮 + 输入条（点按打开创作抽屉）+ 生成按钮。
 */
export function CreationChatBox({
  functionIcon,
  functionLabel,
  onFunctionPress,
  placeholder = "Tell us your creative idea...",
  onPress,
  onSubmit,
  isSubmitDisabled,
  functionButton,
  className,
}: CreationChatBoxProps) {
  return (
    <div className={cn("flex w-full items-center gap-1 px-2 pb-2 pt-1", className)}>
      {functionButton ?? <CreationChatBoxFunctionButton icon={functionIcon} label={functionLabel} onPress={onFunctionPress} />}
      <div className={cn("flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full py-2 pl-4 pr-1", CHATBOX_SURFACE)}>
        <AriaButton onPress={onPress} className="min-w-0 flex-1 cursor-text truncate text-start typo-body-14-400 text-foreground-secondary outline-none data-[focus-visible]:focus-ring">
          {placeholder}
        </AriaButton>
        <AriaButton
          onPress={onSubmit}
          isDisabled={isSubmitDisabled}
          aria-label="Generate"
          className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-accent text-accent-foreground outline-none data-[focus-visible]:focus-ring data-[disabled]:cursor-default data-[disabled]:opacity-(--disabled-opacity)"
        >
          <GenerateLineIcon size={18} />
        </AriaButton>
      </div>
    </div>
  );
}

/* ── 模型选择菜单 ─────────────────────────────────────────────────────── */

/**
 * 面板里的模型选择菜单（Figma 4507:69435，交互见 Web UI A018 / A047）：
 * 在模型行（<CreationPanelItem onPress>）正下方 4px 弹出，与模型行同宽，最大高度 355，超出后滚动；单选，选中项显示对勾。
 * 菜单项用 <DropdownItem thumbnail title tag description>。
 *
 * @example
 * <Dropdown>
 *   <CreationPanelItem thumbnail={logo} title="DomoAI 2.5" description="…" onPress={() => {}} />
 *   <CreationModelMenu aria-label="Model" selectionMode="single" disallowEmptySelection selectedKeys={[model]} onSelectionChange={…}>
 *     <DropdownItem id="domoai-2.5" thumbnail={logo} title="DomoAI 2.5" tag={newTag} description="…" />
 *   </CreationModelMenu>
 * </Dropdown>
 */
export function CreationModelMenu<T extends object>(props: DropdownMenuProps<T>) {
  return <DropdownMenu placement="bottom start" offset={4} matchTriggerWidth maxHeight={355} {...props} />;
}
