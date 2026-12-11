"use client";

import { Switch as AriaSwitch, type SwitchProps as AriaSwitchProps } from "react-aria-components";
import { tv, type VariantProps } from "../../lib/cn.ts";

/**
 * Switch — Figma: Switch 组件集 #1347:6258（size sm / md / lg × isSelected × state default / disabled）。
 * 只渲染开关本体；旁边的文字（如 Monthly / Yearly）由页面自己排版，并给开关加 aria-label。
 *
 * 已按 Figma 复核（2026-11-19）：轨道 40×24 / 48×28 / 56×32、padding 4、全圆角；关 default/default、开 accent/default；
 * 滑块 16 / 20 / 24px foreground/default + shadow/100；禁用整体 50%。Figma 没有 hover / pressed 态。
 * 不改用 HeroUI Switch：其样式自带 hover 变色、按下拉伸滑块、禁用时滑块再降透明度等 Figma 没有的效果，
 * 覆盖成本高于直接使用 React Aria Switch（HeroUI 底层同样是它）。
 */
export const switchStyles = tv({
  slots: {
    base: "group inline-flex shrink-0 cursor-pointer items-center outline-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
    track:
      "flex items-center rounded-full bg-default p-1 transition-colors group-data-[selected]:bg-accent group-data-[focus-visible]:focus-ring",
    thumb: "rounded-full bg-foreground shadow-100 transition-transform duration-spring-snappy ease-spring-snappy motion-reduce:transition-none",
  },
  variants: {
    size: {
      sm: { track: "w-10", thumb: "size-4 group-data-[selected]:translate-x-4" },
      md: { track: "w-12", thumb: "size-5 group-data-[selected]:translate-x-5" },
      lg: { track: "w-14", thumb: "size-6 group-data-[selected]:translate-x-6" },
    },
  },
  defaultVariants: { size: "sm" },
});

export type SwitchSize = NonNullable<VariantProps<typeof switchStyles>["size"]>;

export interface SwitchProps extends Omit<AriaSwitchProps, "className" | "children" | "style"> {
  /** 尺寸：sm 40×24 / md 48×28 / lg 56×32（px）。默认 sm。对应 Figma `size`。 */
  size?: SwitchSize;
  /** 仅用于布局。 */
  className?: string;
}

/**
 * DomoAI Switch。
 *
 * @example
 * <Switch aria-label="Yearly billing" isSelected={yearly} onChange={setYearly} />
 */
export function Switch({ size, className, ...rest }: SwitchProps) {
  const s = switchStyles({ size });
  return (
    <AriaSwitch {...rest} className={s.base({ className })}>
      <span className={s.track()}>
        <span className={s.thumb()} />
      </span>
    </AriaSwitch>
  );
}
