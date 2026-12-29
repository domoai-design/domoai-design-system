"use client";

import { AdjustLineIcon, MoreHorizontalLineIcon, VolumeLineIcon } from "@domoai/icons";
import { Fragment, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import {
  Button as AriaButton,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
  type ButtonProps as AriaButtonProps,
  type Key,
} from "react-aria-components";
import { cn } from "../../lib/cn.ts";
import { Drawer } from "../drawer/drawer.tsx";
import { Tab } from "../tabs/tabs.tsx";
import { CreationPanelContext, CreationPanelFooterContext } from "./creation-panel.tsx";

/**
 * 底部操作区 — Figma：CreationPanel 页 › CreationFooter（ParamsCapsule 16054:8705、CreationFooterMobile 16054:8747、
 * 用法示例「放不下时收起参数（电脑端）」16127:10706）与手机端参数抽屉（16028:9090 / 16028:9233）
 * - 参数胶囊整个是一个按钮：左边设置图标，后面只显示参数值，竖线分隔；音频只显示图标。
 * - 值为 Auto（或没选）的参数不显示；都没有可显示的值时只显示设置图标。
 * - 放不下时按顺序一次收起一个参数：比例 → 分辨率 → 时长；音频图标保留到最后；全部收起后显示「⋯」。
 * - Generate 不压缩（最小宽 = 内容宽度）。收起的参数仍在参数抽屉里可改。
 * - 点胶囊打开参数抽屉 CreationParamsDrawer：顶部 Parameters / Options 两个页签，默认 Parameters，两页同高、切换不跳。
 */

/* ── 电脑端操作栏 ─────────────────────────────────────────────────────── */

export interface CreationFooterProps {
  /** 按顺序放：参数设置按钮（Button secondary lg 纯图标 AdjustLine）→ <CreationPanelParams> → <GenerateButton className="flex-1">。 */
  children: ReactNode;
  /** 仅用于布局（宽度、外边距）。 */
  className?: string;
}

/**
 * 电脑端底部操作栏（Figma CreationPanel ButtonArea）：上描边 border-secondary（不占布局）、surface 底、padding 8、间距 4。
 * CreationPanel 的 footer 插槽已经带这层样式；不在面板里单独展示操作栏时（文档、对比稿）用它。
 * 里面的 CreationSettingsPopover 与在面板里一样以操作栏为锚点向上弹出（参数浮层宽 = 操作栏宽 − 16、居中；开关浮层与操作栏左边对齐）。
 *
 * @example
 * <CreationFooter className="w-[460px]">
 *   <Button variant="secondary" size="lg" isIconOnly aria-label="More settings"><AdjustLineIcon /></Button>
 *   <CreationPanelParams items={params} onPress={openSettings} />
 *   <GenerateButton cost={150} className="flex-1" onPress={generate} />
 * </CreationFooter>
 */
export function CreationFooter({ children, className }: CreationFooterProps) {
  const footerRef = useRef<HTMLDivElement>(null);
  return (
    <CreationPanelContext.Provider value={{ footerRef, cardRef: footerRef }}>
      <div ref={footerRef} className={cn("domo-creation-divider flex items-center gap-1 bg-surface p-2", className)}>
        {children}
      </div>
    </CreationPanelContext.Provider>
  );
}

export interface CreationParamValue {
  /** 参数 id，用于收起顺序，如 "ratio" / "duration" / "resolution"。 */
  id: string;
  /** 显示的值，如 "16:9"、"5s"、"720P"。为空或 "Auto" 时不显示。 */
  value?: string | null;
}

/** 值为 Auto / 空时不显示（规则：自动值不展示，选了具体值才显示）。 */
export function isShownParamValue(value: string | null | undefined): value is string {
  return value != null && value.trim() !== "" && value.trim().toLowerCase() !== "auto";
}

export interface ParamsCapsuleProps extends Omit<AriaButtonProps, "className" | "children"> {
  /** 按显示顺序排列的参数，如 ratio、duration、resolution。 */
  params: CreationParamValue[];
  /** 打开了生成音频时显示音频图标。 */
  audio?: boolean;
  /** 因为放不下被收起的参数 id（CreationFooterMobile 自动计算；单独使用时可手动传）。传 "audio" 收起音频图标。 */
  collapsed?: readonly string[];
  /** 读屏名称，默认 "Parameters"。 */
  "aria-label"?: string;
  /** 仅用于布局。 */
  className?: string;
}

/** 参数胶囊（Figma ParamsCapsule）：44 高、圆角全圆、default 底；点任意位置打开参数抽屉。 */
export function ParamsCapsule({ params, audio, collapsed = [], className, "aria-label": ariaLabel = "Parameters", ...rest }: ParamsCapsuleProps) {
  const shown = params.filter((p) => isShownParamValue(p.value) && !collapsed.includes(p.id));
  const showAudio = Boolean(audio) && !collapsed.includes("audio");
  const anyCollapsed = params.some((p) => isShownParamValue(p.value) && collapsed.includes(p.id)) || (Boolean(audio) && !showAudio);
  const showMore = shown.length === 0 && !showAudio && anyCollapsed;
  const hasSegment = shown.length > 0 || showAudio || showMore;

  return (
    <AriaButton
      {...rest}
      aria-label={ariaLabel}
      className={cn(
        "flex h-11 min-w-0 shrink items-center overflow-hidden whitespace-nowrap rounded-full bg-default text-foreground outline-none",
        "transition-colors data-[hovered]:bg-default-hover data-[pressed]:bg-default-hover data-[focus-visible]:focus-ring",
        hasSegment ? "" : "pr-3",
        className,
      )}
    >
      <span className="flex h-full shrink-0 items-center pl-3" aria-hidden>
        <AdjustLineIcon size={16} />
      </span>
      {hasSegment ? (
        <span className="flex h-full shrink-0 items-center gap-1.5 pl-2 pr-3">
          {showMore ? <MoreHorizontalLineIcon size={16} aria-hidden /> : null}
          {shown.map((p, i) => (
            <Fragment key={p.id}>
              {i > 0 ? <ParamDivider /> : null}
              <span className="typo-body-14-500">{p.value}</span>
            </Fragment>
          ))}
          {showAudio ? (
            <>
              {shown.length > 0 ? <ParamDivider /> : null}
              <VolumeLineIcon size={16} aria-label="Audio on" />
            </>
          ) : null}
        </span>
      ) : null}
    </AriaButton>
  );
}

function ParamDivider() {
  return <span aria-hidden className="h-3.5 w-px shrink-0 bg-border" />;
}

export interface CreationFooterMobileProps {
  /** 参数（显示顺序）。不传或为空数组时不显示参数胶囊（TTS、放大等没有参数的功能）。 */
  params?: CreationParamValue[];
  /** 打开了生成音频。 */
  audio?: boolean;
  /** 放不下时的收起顺序，默认 ["ratio", "resolution", "duration"]；音频总是最后收起。 */
  collapseOrder?: readonly string[];
  /** 点参数胶囊（打开参数抽屉：Parameters / Options 两个页签）。 */
  onParamsPress?: () => void;
  /** 右侧生成按钮，通常是 <GenerateButton>。占剩余宽度，最小宽 = 内容宽度。 */
  generate: ReactNode;
  /** 仅用于布局。 */
  className?: string;
}

const DEFAULT_ORDER = ["ratio", "resolution", "duration"] as const;

/**
 * 手机端创作面板底部操作区（Figma CreationFooterMobile）：左参数胶囊按内容宽度，右 Generate 占剩余宽度；
 * 宽度不够时按 collapseOrder 一次收起一个参数，音频最后，全部收起显示「⋯」。
 * 手机端面板直接放进 <CreationPanel footer>（不传 header），上描边、内边距用面板底栏的。
 *
 * @example
 * <CreationFooterMobile
 *   params={[{ id: "ratio", value: "16:9" }, { id: "duration", value: "30s" }, { id: "resolution", value: "720P" }]}
 *   audio
 *   onParamsPress={openParamsDrawer}
 *   generate={<GenerateButton cost={150} onPress={generate} />}
 * />
 */
export function CreationFooterMobile({ params = [], audio, collapseOrder = DEFAULT_ORDER, onParamsPress, generate, className }: CreationFooterMobileProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const capsuleRef = useRef<HTMLDivElement>(null);
  const [level, setLevel] = useState(0);
  const [width, setWidth] = useState(0);

  // 收起序列：按 collapseOrder 里出现且有值的参数，再加音频
  const order = [
    ...collapseOrder.filter((id) => params.some((p) => p.id === id && isShownParamValue(p.value))),
    ...params.filter((p) => isShownParamValue(p.value) && !collapseOrder.includes(p.id)).map((p) => p.id),
    ...(audio ? ["audio"] : []),
  ];
  const collapsed = order.slice(0, level);
  const signature = `${params.map((p) => `${p.id}=${p.value ?? ""}`).join("|")}|${audio ? 1 : 0}`;

  // 容器宽度或参数变化时从「全部显示」重新开始
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((entries) => setWidth(Math.round(entries[0]?.contentRect.width ?? 0)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useLayoutEffect(() => {
    setLevel(0);
  }, [width, signature]);

  // 布局后检查胶囊是否被挤压（内容溢出），溢出就再收起一个；layout effect 在绘制前完成，不会闪
  useLayoutEffect(() => {
    const el = capsuleRef.current?.firstElementChild as HTMLElement | null;
    if (!el) return;
    if (el.scrollWidth > el.clientWidth + 0.5 && level < order.length) setLevel((l) => l + 1);
  });

  const hasParams = params.length > 0;
  // 放进 CreationPanel 的 footer 时，内边距和底色由面板底栏提供
  const inPanel = useContext(CreationPanelFooterContext);
  return (
    <div ref={rootRef} className={cn("flex w-full items-center gap-1", !inPanel && "bg-surface p-2", className)}>
      {hasParams ? (
        <div ref={capsuleRef} className="flex min-w-0 shrink">
          <ParamsCapsule params={params} audio={audio} collapsed={collapsed} onPress={onParamsPress} />
        </div>
      ) : null}
      <div className="flex min-w-max flex-1 [&>*]:w-full">{generate}</div>
    </div>
  );
}

/* ── 手机端参数抽屉 ───────────────────────────────────────────────────── */

export type CreationParamsDrawerTab = "parameters" | "options";

export interface CreationParamsDrawerProps {
  /** 是否打开（受控），通常由 CreationFooterMobile 的 onParamsPress 打开。 */
  isOpen?: boolean;
  /** 打开状态变化（下拉、Esc、点遮罩关闭时为 false）。 */
  onOpenChange?: (isOpen: boolean) => void;
  /** 初始是否打开（非受控）。 */
  defaultOpen?: boolean;
  /** Parameters 页：每组 <CreationSettingsSection label> + <SelectionGroup type="selectableCard">（比例、时长、分辨率…），组间距 16。 */
  parameters: ReactNode;
  /** Options 页：<CreationSettingsToggle>、<CreationSettingsDivider>、<ColorSwatchPicker>（同电脑端开关浮层），行间距 4。 */
  options: ReactNode;
  /** 当前页签（受控）。 */
  selectedTab?: CreationParamsDrawerTab;
  /** 打开时的页签，默认 "parameters"（每次打开都回到这一页）。 */
  defaultSelectedTab?: CreationParamsDrawerTab;
  /** 切换页签。 */
  onSelectedTabChange?: (tab: CreationParamsDrawerTab) => void;
  /** 页签文字，默认 "Parameters" / "Options"。 */
  parametersLabel?: string;
  optionsLabel?: string;
  /** 抽屉的读屏名称，默认 "Generation settings"。 */
  "aria-label"?: string;
  /** 浮层渲染容器，默认 document.body。 */
  portalContainer?: HTMLElement | null;
}

// 参数抽屉的页签：容器同 Figma MenuTabs 16028:9224（surface/inverse 胶囊、padding 4、间距 4，两项平分宽度）；
// 单个页签按 DS 规则（2026-12-18 设计确认）用 .TabsElement secondary md：高 32、选中 default/hover 底 + foreground 500、未选中 foreground/secondary 400
const TAB_LIST = "flex w-full shrink-0 items-center gap-1 rounded-full bg-surface-inverse p-1";
const TAB = "min-w-0 flex-1 basis-0 cursor-pointer";
// 两页叠在同一格里，抽屉高度取两页中较高的一页，切换页签时不跳；不在当前页的那一页隐藏且不可交互（inert）
const PANEL = "col-start-1 row-start-1 flex min-w-0 flex-col outline-none data-[inert]:invisible";

/**
 * 手机端参数抽屉（Figma 参数抽屉 · Parameters 16028:9090 / · Options 16028:9233）：点参数胶囊打开。
 * 底部 Drawer（拖拽条 + 内容区 padding 8 / 12 / 24 / 12（底部按 DS 规则 space/24））：顶部 Parameters / Options 两个页签，默认 Parameters；
 * Parameters 放比例、时长、分辨率等参数组（页签下 16），Options 放开关（页签下 4，同电脑端设置按钮的开关浮层）。
 * 两页高度一致，切换时抽屉不跳。
 *
 * @example
 * <CreationFooterMobile params={params} onParamsPress={() => setOpen(true)} generate={<GenerateButton cost={150} />} />
 * <CreationParamsDrawer
 *   isOpen={open}
 *   onOpenChange={setOpen}
 *   parameters={<CreationSettingsSection label="Ratio"><SelectionGroup type="selectableCard" … /></CreationSettingsSection>}
 *   options={<CreationSettingsToggle title="No Watermark" … />}
 * />
 */
export function CreationParamsDrawer({
  isOpen,
  onOpenChange,
  defaultOpen,
  parameters,
  options,
  selectedTab,
  defaultSelectedTab = "parameters",
  onSelectedTabChange,
  parametersLabel = "Parameters",
  optionsLabel = "Options",
  "aria-label": ariaLabel = "Generation settings",
  portalContainer,
}: CreationParamsDrawerProps) {
  return (
    <Drawer isOpen={isOpen} onOpenChange={onOpenChange} defaultOpen={defaultOpen} aria-label={ariaLabel} portalContainer={portalContainer}>
      {/* data-slot="drawer-body"：在内容区拖动是滚动，不会触发下拉关闭（同 DrawerBody） */}
      <div data-slot="drawer-body" className="flex min-h-0 flex-col overflow-y-auto px-3 pt-2 pb-6" style={{ touchAction: "pan-y" }}>
        <AriaTabs
          selectedKey={selectedTab}
          defaultSelectedKey={defaultSelectedTab}
          onSelectionChange={(key: Key) => onSelectedTabChange?.(key as CreationParamsDrawerTab)}
          className="flex flex-col"
        >
          <AriaTabList aria-label={ariaLabel} className={TAB_LIST}>
            <Tab id="parameters" variant="secondary" size="md" className={TAB}>
              {parametersLabel}
            </Tab>
            <Tab id="options" variant="secondary" size="md" className={TAB}>
              {optionsLabel}
            </Tab>
          </AriaTabList>
          <div className="grid">
            <AriaTabPanel id="parameters" shouldForceMount className={`${PANEL} gap-4 pt-4`}>
              {parameters}
            </AriaTabPanel>
            <AriaTabPanel id="options" shouldForceMount className={`${PANEL} gap-1 pt-1`}>
              {options}
            </AriaTabPanel>
          </div>
        </AriaTabs>
      </div>
    </Drawer>
  );
}
