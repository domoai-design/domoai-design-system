"use client";

import { AdjustLineIcon, MoreHorizontalLineIcon, VolumeLineIcon } from "@domoai/icons";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { cn } from "../../lib/cn.ts";

/**
 * 手机端底部操作区 — Figma：CreationPanel 页 › CreationFooter（ParamsCapsule 16054:8705、CreationFooterMobile 16054:8747）
 * - 参数胶囊整个是一个按钮：左边设置图标，后面只显示参数值，竖线分隔；音频只显示图标。
 * - 值为 Auto（或没选）的参数不显示；都没有可显示的值时只显示设置图标。
 * - 放不下时按顺序一次收起一个参数：比例 → 分辨率 → 时长；音频图标保留到最后；全部收起后显示「⋯」。
 * - Generate 不压缩（最小宽 = 内容宽度）。收起的参数仍在参数抽屉里可改。
 */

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
  return (
    <div ref={rootRef} className={cn("flex w-full items-center gap-1 bg-surface p-2", className)}>
      {hasParams ? (
        <div ref={capsuleRef} className="flex min-w-0 shrink">
          <ParamsCapsule params={params} audio={audio} collapsed={collapsed} onPress={onParamsPress} />
        </div>
      ) : null}
      <div className="flex min-w-max flex-1 [&>*]:w-full">{generate}</div>
    </div>
  );
}
