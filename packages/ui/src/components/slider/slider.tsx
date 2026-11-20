"use client";

import { InfoCircleLineIcon } from "@domoai/icons";
import type { HTMLAttributes, ReactNode } from "react";
import { Slider as AriaSlider, SliderThumb, SliderTrack } from "react-aria-components";
import { tv } from "../../lib/cn.ts";

/**
 * Slider 页（Figma #7464:116676）对应三个组件：
 * - `Slider`：普通滑块。传 `marks` 时为分档滑块（Pricing Pro 卡片的 8,000 / 16,000 / 24,000，样式取自 DomoAI Web UI V3.0 #14208:80833）；
 *   不传 `marks` 时为连续滑块（轨道 4px、填充白色、10px 手柄，与 AudioPlayer 进度条一致）。
 * - `TickSlider`：带刻度的滑块，Figma「Slider」#7489:120032（Speed 1.0x）。
 * - `SliderHandle`：拖拽手柄条，Figma「Slider」组件集 #7464:116703（arrow horizontal / vertical × default / hover）。
 */
export const sliderStyles = tv({
  slots: {
    // 禁用：整体 disabled-opacity（与连续滑块、TickSlider 一致）
    base: "flex w-full flex-col gap-2 data-[disabled]:opacity-(--disabled-opacity)",
    // SliderTrack 本身就是控件区（RAC 会给它加 position: relative 行内样式）
    control: "relative h-1.5 w-full cursor-pointer data-[disabled]:cursor-default",
    bar: "absolute inset-0 rounded-full bg-surface-tertiary",
    fill: "absolute inset-y-0 left-0 rounded-full bg-accent",
    // 手柄活动区左右各缩进 8px，让手柄（16px）在两端时刚好贴边，与 Figma 一致
    thumbArea: "pointer-events-none absolute inset-y-0 left-2 right-2",
    thumb:
      "pointer-events-auto top-1/2 size-4 cursor-grab rounded-full bg-foreground shadow-100 outline-none data-[dragging]:cursor-grabbing data-[focus-visible]:focus-ring",
    marks: "flex w-full items-center justify-between",
    mark: "flex items-center gap-0.5 typo-body-12-500 text-foreground-tertiary",
    markActive: "flex items-center gap-0.5 typo-body-12-700 text-foreground",
  },
});

/** 连续滑块（不传 marks）：轨道 4px（Figma 手柄条的粗细与颜色），白色填充，10px 白色手柄。 */
export const continuousSliderStyles = tv({
  slots: {
    base: "flex data-[disabled]:opacity-(--disabled-opacity)",
    // 可点击区域 20px，视觉轨道 4px 居中
    track: "group/track relative cursor-pointer",
    rail: "absolute rounded-full bg-default transition-colors group-hover/track:bg-default-hover",
    fill: "absolute rounded-full bg-foreground",
    thumb:
      "size-2.5 cursor-grab rounded-full bg-foreground outline-none data-[dragging]:cursor-grabbing data-[focus-visible]:focus-ring",
  },
  variants: {
    orientation: {
      horizontal: {
        base: "w-full flex-col",
        track: "h-5 w-full",
        rail: "inset-x-0 top-1/2 h-1 -translate-y-1/2",
        fill: "left-0 top-1/2 h-1 -translate-y-1/2",
        thumb: "top-1/2",
      },
      vertical: {
        base: "h-full flex-row",
        track: "h-full w-5",
        rail: "inset-y-0 left-1/2 w-1 -translate-x-1/2",
        fill: "bottom-0 left-1/2 w-1 -translate-x-1/2",
        thumb: "left-1/2",
      },
    },
  },
  defaultVariants: { orientation: "horizontal" },
});

export interface SliderMark {
  label: ReactNode;
  /** 选中时标签前的图标（如 CreditLine） */
  activeIcon?: ReactNode;
}

export interface SliderProps {
  /** 分档模式：档位与下方标签。传了它，`value` 就是档位序号 0…n-1；不传则为连续滑块。 */
  marks?: SliderMark[];
  /** 当前值（受控）。分档模式下是档位序号。 */
  value?: number;
  /** 初始值（非受控）。 */
  defaultValue?: number;
  /** 值变化（拖动过程中持续触发）。 */
  onChange?: (value: number) => void;
  /** 拖动结束时触发（适合提交请求）。 */
  onChangeEnd?: (value: number) => void;
  /** 连续模式最小值，默认 0。 */
  minValue?: number;
  /** 连续模式最大值，默认 100。 */
  maxValue?: number;
  /** 连续模式步长，默认 1。 */
  step?: number;
  /** 连续模式方向，对应 Figma 手柄的 `arrow`。默认 horizontal；vertical 时高度跟随父容器。 */
  orientation?: "horizontal" | "vertical";
  /** 无障碍名称（必填）。 */
  "aria-label": string;
  /** 禁用（整体 50% 透明度）。 */
  isDisabled?: boolean;
  /** 仅用于布局。 */
  className?: string;
}

/**
 * @example
 * // 分档
 * <Slider aria-label="Monthly credits" marks={[{ label: "8,000" }, { label: "16,000" }, { label: "24,000" }]} value={tier} onChange={setTier} />
 * // 连续
 * <Slider aria-label="Volume" defaultValue={50} />
 */
export function Slider(props: SliderProps) {
  return props.marks ? (
    <MarksSlider {...props} marks={props.marks} />
  ) : (
    <ContinuousSlider {...props} />
  );
}

function MarksSlider({
  marks,
  value,
  defaultValue,
  onChange,
  onChangeEnd,
  isDisabled,
  className,
  ...rest
}: SliderProps & { marks: SliderMark[] }) {
  const s = sliderStyles();
  const max = Math.max(0, marks.length - 1);
  return (
    <AriaSlider
      aria-label={rest["aria-label"]}
      minValue={0}
      maxValue={max}
      step={1}
      value={value}
      defaultValue={defaultValue}
      onChange={(v) => onChange?.(v)}
      onChangeEnd={(v) => onChangeEnd?.(v)}
      isDisabled={isDisabled}
      className={s.base({ className })}
    >
      {({ state }) => {
        const current = state.values[0] ?? 0;
        const pct = max === 0 ? 0 : current / max;
        return (
          <>
            <SliderTrack className={s.control()}>
              <div className={s.bar()} />
              <div className={s.fill()} style={{ width: `calc(${pct} * (100% - 16px) + 16px)` }} />
              <div className={s.thumbArea()}>
                <SliderThumb className={s.thumb()} />
              </div>
            </SliderTrack>
            <div className={s.marks()} aria-hidden>
              {marks.map((m, i) => (
                <span key={i} className={i === current ? s.markActive() : s.mark()}>
                  {i === current ? m.activeIcon : null}
                  {m.label}
                </span>
              ))}
            </div>
          </>
        );
      }}
    </AriaSlider>
  );
}

function ContinuousSlider({
  value,
  defaultValue,
  onChange,
  onChangeEnd,
  minValue = 0,
  maxValue = 100,
  step = 1,
  orientation = "horizontal",
  isDisabled,
  className,
  ...rest
}: SliderProps) {
  const s = continuousSliderStyles({ orientation });
  return (
    <AriaSlider
      aria-label={rest["aria-label"]}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      value={value}
      defaultValue={defaultValue ?? minValue}
      onChange={(v) => onChange?.(v)}
      onChangeEnd={(v) => onChangeEnd?.(v)}
      orientation={orientation}
      isDisabled={isDisabled}
      className={s.base({ className })}
    >
      <SliderTrack className={s.track()}>
        {({ state }) => {
          const pct = `${state.getThumbPercent(0) * 100}%`;
          return (
            <>
              <div className={s.rail()} />
              <div
                className={s.fill()}
                style={orientation === "vertical" ? { height: pct } : { width: pct }}
              />
              <SliderThumb className={s.thumb()} />
            </>
          );
        }}
      </SliderTrack>
    </AriaSlider>
  );
}

/* ── TickSlider：带刻度的滑块（Figma #7489:120032「Speed 1.0x」） ───────────────────────── */

export const tickSliderStyles = tv({
  slots: {
    base: "flex w-full items-center justify-between gap-2 rounded-lg bg-surface-inverse px-4 py-3 data-[disabled]:opacity-(--disabled-opacity)",
    label: "flex shrink-0 items-center gap-1 typo-body-14-500 text-foreground",
    info: "size-3.5 shrink-0 text-foreground",
    end: "flex shrink-0 items-center gap-6",
    track: "relative h-6 shrink-0 cursor-pointer touch-none",
    tick: "absolute top-1/2 w-0.5 -translate-y-1/2 rounded-full",
    thumb:
      "h-6 w-2 cursor-grab rounded-full bg-accent outline-none data-[dragging]:cursor-grabbing data-[focus-visible]:focus-ring",
    value: "min-w-[30px] typo-body-14-400 text-foreground",
  },
});

// 刻度间距：刻度宽 2 + Figma gap 12；当前值处的刻度替换为 8px 宽的手柄，后面的刻度整体右移 6px
const TICK_PITCH = 14;
const THUMB_EXTRA = 6;

/** 离当前值的距离 → 刻度样式（Figma：相邻 16px 高 40% 白，隔一格 12px 高 20% 白，其余 12px 高 8% 白） */
function tickTone(distance: number) {
  if (distance === 1) return "h-4 bg-foreground-muted";
  if (distance === 2) return "h-3 bg-surface-secondary";
  // Figma 为 8% 白（未绑变量），取最接近的 surface/tertiary（10%）
  return "h-3 bg-surface-tertiary";
}

export interface TickSliderProps {
  /** 左侧标题，如 "Speed"。 */
  label: ReactNode;
  /** 标题后的信息图标（Figma InfoCircle），传入 ReactNode 自定义；传 false 隐藏。默认显示 InfoCircleLine。 */
  infoIcon?: ReactNode | false;
  /** 当前值（受控）。 */
  value?: number;
  /** 初始值（非受控），默认 1。 */
  defaultValue?: number;
  /** 值变化。 */
  onChange?: (value: number) => void;
  /** 拖动结束。 */
  onChangeEnd?: (value: number) => void;
  /** 最小值，默认 0.5。 */
  minValue?: number;
  /** 最大值，默认 2。 */
  maxValue?: number;
  /** 步长（每格一个刻度），默认 0.1。 */
  step?: number;
  /** 右侧数值格式，默认 `1.0x`。 */
  formatValue?: (value: number) => string;
  /** 禁用。 */
  isDisabled?: boolean;
  /** 无障碍名称；label 是纯文本时可省略。 */
  "aria-label"?: string;
  /** 仅用于布局。 */
  className?: string;
}

/**
 * 带刻度的滑块（速度、强度等少量离散档位）。每个步长一根刻度，当前值显示为 8px 宽的强调色手柄，两侧刻度渐隐。
 *
 * @example
 * <TickSlider label="Speed" value={speed} onChange={setSpeed} />
 */
export function TickSlider({
  label,
  infoIcon,
  value,
  defaultValue = 1,
  onChange,
  onChangeEnd,
  minValue = 0.5,
  maxValue = 2,
  step = 0.1,
  formatValue = (v) => `${v.toFixed(1)}x`,
  isDisabled,
  className,
  ...rest
}: TickSliderProps) {
  const s = tickSliderStyles();
  const count = Math.round((maxValue - minValue) / step) + 1;
  const trackWidth = (count - 1) * TICK_PITCH + 8;
  return (
    <AriaSlider
      aria-label={rest["aria-label"] ?? (typeof label === "string" ? label : undefined)}
      minValue={minValue}
      maxValue={maxValue}
      step={step}
      value={value}
      defaultValue={defaultValue}
      onChange={(v) => onChange?.(v)}
      onChangeEnd={(v) => onChangeEnd?.(v)}
      isDisabled={isDisabled}
      className={s.base({ className })}
    >
      {({ state }) => {
        const current = state.values[0] ?? minValue;
        const k = Math.round((current - minValue) / step);
        return (
          <>
            <span className={s.label()}>
              {label}
              {infoIcon === false
                ? null
                : (infoIcon ?? <InfoCircleLineIcon size={14} className={s.info()} />)}
            </span>
            <div className={s.end()}>
              <SliderTrack className={s.track()} style={{ width: trackWidth }}>
                {Array.from({ length: count }, (_, j) =>
                  j === k ? null : (
                    <span
                      key={j}
                      aria-hidden
                      className={`${s.tick()} ${tickTone(Math.abs(j - k))}`}
                      style={{ left: j * TICK_PITCH + (j > k ? THUMB_EXTRA : 0) }}
                    />
                  ),
                )}
                {/* RAC 默认按百分比定位并 translateX(-50%)，这里改为按刻度位置定位 */}
                <SliderThumb
                  className={s.thumb()}
                  style={{ left: k * TICK_PITCH, top: 0, transform: "none" }}
                />
              </SliderTrack>
              <span className={s.value()}>{formatValue(current)}</span>
            </div>
          </>
        );
      }}
    </AriaSlider>
  );
}

/* ── SliderHandle：拖拽手柄条（Figma Slider 组件集 #7464:116703） ─────────────────────────── */

export const sliderHandleStyles = tv({
  base: "block shrink-0 rounded-full bg-default transition-colors hover:bg-default-hover data-[hovered=true]:bg-default-hover",
  variants: {
    arrow: { horizontal: "h-1 w-[120px]", vertical: "h-[120px] w-1" },
  },
  defaultVariants: { arrow: "horizontal" },
});

export interface SliderHandleProps extends Omit<HTMLAttributes<HTMLDivElement>, "className"> {
  /** 方向，对应 Figma `arrow`：horizontal 120×4 / vertical 4×120。hover 态由 CSS 处理。 */
  arrow?: "horizontal" | "vertical";
  /** 仅用于布局。 */
  className?: string;
}

/**
 * 拖拽手柄条：面板分隔条、底部抽屉的抓手等。只负责外观，拖动逻辑由使用方处理。
 *
 * @example
 * <SliderHandle arrow="vertical" role="separator" aria-orientation="vertical" />
 */
export function SliderHandle({ arrow, className, ...rest }: SliderHandleProps) {
  return <div {...rest} className={sliderHandleStyles({ arrow, className })} />;
}
