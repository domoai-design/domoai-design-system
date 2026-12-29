"use client";

import { Dropdown as HeroDropdown } from "@heroui/react";
import { CheckSmallLineIcon, CreditLineIcon, HotFillIcon, RightSmallLineIcon } from "@domoai/icons";
import { useLayoutEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { cn } from "../../lib/cn.ts";
import { Tag } from "../tag/tag.tsx";
import { DropdownMenu, type DropdownMenuProps } from "../dropdown/dropdown.tsx";
import { creationPanelItemStyles } from "./creation-panel.tsx";

/*
 * 模型选择（Figma CreationPanel 页「1.0.0 模型选择器改版」16214:5985，组件集 ModelMenuItem 16198:94384）。
 * 一行 = 42px Logo 方块 + 模型名（后面跟 POPULAR / NEW / 下架预告标签）+ 第二行参数标签（价格在前，放不下时右端 24 渐隐）。
 * 面板里的模型行（CreationModelRow）和菜单里的选项（ModelMenuItem）长得一样，区别只在右侧：面板行是 RightSmallLine，菜单里选中项是对勾。
 */

/** 参数标签（价格以外）：最长时长、最高清晰度、参考素材数量、Relax Mode…。只有 Relax Mode 高亮（highlight）。 */
export interface ModelParamTag {
  label: ReactNode;
  /** 高亮（surface/secondary 底 + foreground 字）。规则：只有 Relax Mode 高亮，其他都是灰的。 */
  highlight?: boolean;
}

export interface ModelInfoProps {
  /** 模型 Logo：DomoAI 28px，其他品牌 24px；放在 42px 的 surface/tertiary 方块里居中。 */
  logo: ReactNode;
  /** 模型名（Body/14-500）：单行，放不下时末尾省略。 */
  name: ReactNode;
  /** 名字后面的标签（完整显示，不压缩）：<ModelBadge kind="popular" /> / <ModelBadge kind="new" /> / 下架预告。 */
  badges?: ReactNode;
  /**
   * 起价，固定放第一个：label 是「From 2.5」这样的文字，后面跟积分图标；perSecond（视频）再加「/s」，图片按张不加。
   * 价格取最便宜一档（含 4 秒特价这类特殊档位）。
   */
  price?: { label: ReactNode; perSecond?: boolean };
  /** 其余参数标签，顺序见 Figma TagRow 注释（视频：最长时长 → 最高清晰度 → Relax Mode；图片：最高清晰度 → 参考图数量 → Relax Mode）。 */
  tags?: ModelParamTag[];
}

/* ── 名字后的标签 ─────────────────────────────────────────────────────── */

export interface ModelBadgeProps {
  /** popular：橙色 + 火焰（第 1、2 位置顶）；new：上线 7 天内；retiring：下架预告（灰色，此时不挂 POPULAR / NEW）。 */
  kind: "popular" | "new" | "retiring";
  /** 文字，默认 POPULAR / NEW；retiring 必须传（如「Retiring in 14 days」）。 */
  children?: ReactNode;
}

/** 模型名后的标签（Tag xs soft）：POPULAR 橙色带 HotFill、NEW accent、下架预告 black。 */
export function ModelBadge({ kind, children }: ModelBadgeProps) {
  if (kind === "popular") {
    return (
      <Tag size="xs" variant="soft" color="orange" startIcon={<HotFillIcon />}>
        {children ?? "POPULAR"}
      </Tag>
    );
  }
  if (kind === "new") {
    return (
      <Tag size="xs" variant="soft" color="accent">
        {children ?? "NEW"}
      </Tag>
    );
  }
  return (
    <Tag size="xs" variant="soft" color="black">
      {children}
    </Tag>
  );
}

/* ── 一行的内容（面板行和菜单项共用） ───────────────────────────────── */

/** 参数标签行放不下时右端 24px 渐隐（Figma FadeMask），放得下时不加遮罩。 */
function useOverflow<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [overflow, setOverflow] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => setOverflow(el.scrollWidth > el.clientWidth + 0.5);
    check();
    const ro = new ResizeObserver(check);
    ro.observe(el);
    for (const child of Array.from(el.children)) ro.observe(child);
    return () => ro.disconnect();
  }, []);
  return [ref, overflow] as const;
}

function ModelInfo({ logo, name, badges, price, tags }: ModelInfoProps) {
  const [tagRowRef, overflow] = useOverflow<HTMLSpanElement>();
  const hasTags = price != null || (tags != null && tags.length > 0);
  return (
    <span className="domo-model__left">
      <span className="domo-model__logo">{logo}</span>
      <span className="domo-model__content">
        <span className="domo-model__title-row">
          <span className="domo-model__name" data-slot="label">
            {name}
          </span>
          {badges ? <span className="domo-model__badges">{badges}</span> : null}
        </span>
        {hasTags ? (
          <span ref={tagRowRef} className="domo-model__tags" data-overflow={overflow || undefined}>
            {price ? (
              <span className="domo-model__tag domo-model__price">
                {price.label}
                <span className="domo-model__unit">
                  <CreditLineIcon size={10} />
                  {price.perSecond ? "/s" : null}
                </span>
              </span>
            ) : null}
            {tags?.map((t, i) => (
              <span key={i} className={cn("domo-model__tag", t.highlight && "domo-model__tag--highlight")}>
                {t.label}
              </span>
            ))}
          </span>
        ) : null}
      </span>
    </span>
  );
}

/* ── 面板里的模型行 ───────────────────────────────────────────────────── */

export interface CreationModelRowProps extends ModelInfoProps, Omit<AriaButtonProps, "className" | "children" | "name"> {
  className?: string;
}

/**
 * 面板里的模型行（Figma ModelMenuItem default + showChevron，放在 CreationPanel 内容区第一行）。
 * 放进 <Dropdown> 作为 <CreationModelMenu> 的触发器：点开菜单，箭头转 90° 朝下；悬停底色加深。
 *
 * @example
 * <Dropdown>
 *   <CreationModelRow logo={<DomoAILogo variant="icon" height={28} />} name="DomoAI 2.6" badges={<ModelBadge kind="popular" />}
 *     price={{ label: "From 2.5", perSecond: true }} tags={[{ label: "Up to 15s" }, { label: "768p" }, { label: "Relax Mode", highlight: true }]} />
 *   <CreationModelMenu aria-label="Model" selectionMode="single" disallowEmptySelection selectedKeys={[model]} onSelectionChange={…}>…</CreationModelMenu>
 * </Dropdown>
 */
export function CreationModelRow({ logo, name, badges, price, tags, className, ...rest }: CreationModelRowProps) {
  return (
    <AriaButton {...rest} className={creationPanelItemStyles({ appearance: "filled", interactive: true, className: cn("domo-model domo-model--row", className) })}>
      <ModelInfo logo={logo} name={name} badges={badges} price={price} tags={tags} />
      <span className="flex shrink-0 items-center">
        <RightSmallLineIcon size={20} className="text-foreground-tertiary transition-transform duration-normal group-aria-expanded:rotate-90 motion-reduce:transition-none" />
      </span>
    </AriaButton>
  );
}

/* ── 菜单里的模型选项 ─────────────────────────────────────────────────── */

type HeroItemProps = ComponentProps<typeof HeroDropdown.Item>;

export interface ModelMenuItemProps extends ModelInfoProps, Omit<HeroItemProps, "children" | "className" | "textValue"> {
  /** 键盘输入搜索用；name 不是纯文本时必须提供。 */
  textValue?: string;
}

/**
 * 模型菜单里的一项（Figma ModelMenuItem：default / hover / selected / disabled）。
 * 悬停、键盘聚焦和选中时底色 default（白 10%），价格和普通参数标签的底色同步加深一档；选中项右侧对勾。
 * 不可用（模型下线或维护，后端标记）时整行 50% 置灰、不能选：传 isDisabled 或在菜单上传 disabledKeys。
 */
export function ModelMenuItem({ logo, name, badges, price, tags, textValue, ...rest }: ModelMenuItemProps) {
  return (
    <HeroDropdown.Item {...rest} textValue={textValue ?? (typeof name === "string" ? name : undefined)} className="domo-model domo-model--item">
      {({ isSelected }) => (
        <>
          <ModelInfo logo={logo} name={name} badges={badges} price={price} tags={tags} />
          {isSelected ? (
            <span className="domo-model__end">
              <CheckSmallLineIcon size={20} />
            </span>
          ) : null}
        </>
      )}
    </HeroDropdown.Item>
  );
}

/* ── 模型菜单 ─────────────────────────────────────────────────────────── */

/** 菜单尺寸（Figma Dropdown：padding 8、项间距 4；ModelMenuItem 高 66）。 */
const MENU_PADDING = 8;
const MENU_GAP = 4;
const ITEM_HEIGHT = 66;
/**
 * 菜单最多露出 5 个半：前 5 个完整，第 6 个露一半，让人知道下面还有。
 * 高度按第 6 个的一半算（= 上边距 + 5 × (项高 + 间距) + 半个项高 = 391），不到 6 个时有几个显示几个。
 */
export const CREATION_MODEL_MENU_MAX_HEIGHT = MENU_PADDING + 5 * (ITEM_HEIGHT + MENU_GAP) + ITEM_HEIGHT / 2;

/**
 * 面板里的模型菜单（Figma 1.1.2「创作面板-模型菜单展开」，规则见 1.1.2 菜单上的「模型菜单」注释）：
 * 在模型行正下方 4px 弹出、与模型行同宽；最多露出 5 个半，超出在菜单里滚动，底边直接切、不加渐变；
 * 打开时已选模型在可视区内并带对勾；点模型即选中并收起；点菜单外、再点模型行或按 Esc 收起，方向键移动、Enter 选中。
 * 菜单项用 <ModelMenuItem>。
 */
export function CreationModelMenu<T extends object>({ className, ...props }: DropdownMenuProps<T>) {
  return (
    <DropdownMenu
      placement="bottom start"
      offset={4}
      matchTriggerWidth
      maxHeight={CREATION_MODEL_MENU_MAX_HEIGHT}
      popoverRef={revealSelected}
      className={cn("domo-model-menu", className)}
      {...props}
    />
  );
}

/**
 * 打开时已选模型要完整出现在可视区（上下留出浮层 8 的内边距）。
 * React Aria 自己的滚动按菜单内层计算，而真正滚动的是外层浮层，靠下的已选项会被切掉一截，这里在它之后补一次。
 */
function revealSelected(pop: HTMLElement | null) {
  if (!pop) return;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      const sel = pop.querySelector<HTMLElement>('[data-selected="true"]');
      if (!sel) return;
      let top = 0;
      for (let el: HTMLElement | null = sel; el && el !== pop; el = el.offsetParent as HTMLElement | null) top += el.offsetTop;
      const bottom = top + sel.offsetHeight;
      if (bottom > pop.scrollTop + pop.clientHeight - MENU_PADDING) pop.scrollTop = bottom - pop.clientHeight + MENU_PADDING;
      else if (top < pop.scrollTop + MENU_PADDING) pop.scrollTop = top - MENU_PADDING;
    }),
  );
}
