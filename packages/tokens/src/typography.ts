/**
 * Typography — 与 Figma 48 个文字样式 1:1。
 *
 * 代码中统一用组合工具类 `typo-*`（一次设置字体、字号、行高、字重、字距），例如：
 *   Figma「Body/14-500」 → `typo-body-14-500`
 *   Figma「Display/72」  → `typo-display-72`
 * 页面代码不要单独拼 `text-sm font-medium`，避免和设计规范不一致。
 */
export type FontRole = "sans" | "display" | "mono";

export interface TextStyle {
  /** Figma 文字样式名 */
  figma: string;
  /** 工具类名（不含前缀 typo-） */
  name: string;
  family: FontRole;
  size: number;
  lineHeight: number;
  weight: number;
  letterSpacing: number;
}

const WEIGHTS = [700, 500, 400] as const;

const display: [number, number][] = [[72, 78], [64, 70], [56, 64], [48, 56], [40, 46], [36, 42]];
const heading: [number, number][] = [[40, 46], [36, 42], [32, 38], [24, 32], [20, 26], [18, 24]];
const body: [number, number][] = [[16, 24], [14, 20], [12, 18], [10, 14]];

export const textStyles: TextStyle[] = [
  ...display.map(([size, lh]) => ({ figma: `Display/${size}`, name: `display-${size}`, family: "display" as const, size, lineHeight: lh, weight: 400, letterSpacing: -1 })),
  ...heading.flatMap(([size, lh]) => WEIGHTS.map((w) => ({ figma: `Heading/${size}-${w}`, name: `heading-${size}-${w}`, family: "sans" as const, size, lineHeight: lh, weight: w, letterSpacing: 0 }))),
  ...body.flatMap(([size, lh]) => WEIGHTS.map((w) => ({ figma: `Body/${size}-${w}`, name: `body-${size}-${w}`, family: "sans" as const, size, lineHeight: lh, weight: w, letterSpacing: 0 }))),
  ...body.flatMap(([size, lh]) => WEIGHTS.map((w) => ({ figma: `Code/${size}-${w}`, name: `code-${size}-${w}`, family: "mono" as const, size, lineHeight: lh, weight: w, letterSpacing: 0 }))),
];

/**
 * Tailwind `text-*` 字号刻度改为 Figma 字号（含配套行高）。
 * HeroUI 组件内部使用 text-xs / text-sm 等，重定义后它们也会落在设计规范的字号上。
 */
export const textScale: Record<string, [number, number]> = {
  "2xs": [10, 14],
  xs: [12, 18],
  sm: [14, 20],
  base: [16, 24],
  lg: [18, 24],
  xl: [20, 26],
  "2xl": [24, 32],
  "3xl": [32, 38],
  "4xl": [36, 42],
  "5xl": [40, 46],
  "6xl": [48, 56],
  "7xl": [56, 64],
  "8xl": [64, 70],
  "9xl": [72, 78],
};
