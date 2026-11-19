/**
 * Primitives — 原子层（与 Figma「Primitives」collection 1:1，数值不得改动）。
 *
 * 规则：
 * - 原子 Token 只给语义层引用，页面和组件代码禁止直接使用（不生成 Tailwind 工具类）。
 * - 新增或修改数值时，同步通知设计师更新 Figma（代码是唯一事实来源）。
 * - CSS 变量统一以 `--primitive-` 前缀输出。
 */
import type { ValueToken } from "./types.ts";

export const SCALE = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

/** 色板（11 阶）。 */
export const palette = {
  neutral: ["#f1f1f1", "#dfdfdf", "#c4c4c4", "#a6a6a6", "#8b8b8b", "#6f6f6f", "#575757", "#3e3e3e", "#282828", "#111111", "#000000"],
  brand: ["#e8fff1", "#dcffea", "#a2fecc", "#5ffeb3", "#39faaa", "#32ec9e", "#25b97b", "#188859", "#0c5939", "#04311d", "#011c0f"],
  yellow: ["#fff8ef", "#fff5e7", "#ffe8c3", "#ffdea3", "#ffd47b", "#ffc800", "#c99d00", "#947300", "#614b00", "#362800", "#201600"],
  red: ["#fff0f0", "#ffe1e1", "#ffc3c3", "#ffa2a3", "#fc6869", "#fc5659", "#e60011", "#ae000a", "#790004", "#490002", "#310001"],
  blue: ["#eff4fe", "#dfe8fd", "#bacffa", "#97baf8", "#6ea4f6", "#368eee", "#2971bf", "#1c538f", "#103863", "#06203c", "#031428"],
  orange: ["#fff4f1", "#ffe6de", "#ffd0c1", "#ffb59a", "#ff9d71", "#ff7f14", "#cd6300", "#984800", "#693000", "#3b1800", "#280e00"],
  purple: ["#f2effe", "#e5defd", "#cdbefc", "#b399fa", "#9d76f8", "#894ff6", "#751dea", "#5814b3", "#3f0c84", "#250453", "#18023a"],
  pink: ["#fdedf2", "#fbdee7", "#f8bbd0", "#f593b8", "#f368a4", "#ea348f", "#ba2771", "#8d1b54", "#66113b", "#3d0722", "#280314"],
  teal: ["#d7faff", "#b3f7ff", "#1eedfc", "#1ad8e5", "#17c3cf", "#13aeb9", "#0d8992", "#07666d", "#03454a", "#012629", "#001619"],
  lime: ["#f2ffd5", "#ebfebb", "#d5fa43", "#cdf140", "#c5e83d", "#bcdd3a", "#93ae2c", "#6b7f1d", "#465310", "#252d05", "#141a02"],
  orchid: ["#f7edfc", "#f1dffa", "#e3bbf5", "#d799f0", "#cb70eb", "#c044e4", "#9834b5", "#75268c", "#511861", "#320b3d", "#1f0527"],
} as const;

export type PaletteName = keyof typeof palette;

/**
 * 透明色：基色 + 透明度百分比。
 * 注意：Figma 中 alpha/red 的基色是 #ff5154（≠ red/500 #fc5659），按决策 D1 原样保留。
 */
export const alpha = {
  white: { base: "#ffffff", steps: [5, 8, 10, 15, 20, 30, 40, 50, 60, 70, 80, 90, 95] },
  black: { base: "#000000", steps: [5, 8, 10, 15, 20, 30, 40, 50, 60, 70, 80, 90, 95] },
  brand: { base: "#32ec9e", steps: [5, 10, 15, 20, 30, 40, 50, 60, 70, 80, 90, 95] },
  yellow: { base: "#ffc800", steps: [5, 10, 15, 20, 30, 40, 50, 60, 70, 80, 90, 95] },
  red: { base: "#ff5154", steps: [5, 10, 15, 20, 30, 40, 50, 60, 70, 80, 90, 95] },
  blue: { base: "#368eee", steps: [15, 20] },
  orange: { base: "#ff7f14", steps: [15, 20] },
  purple: { base: "#894ff6", steps: [15, 20] },
  pink: { base: "#ea348f", steps: [15, 20] },
  teal: { base: "#13aeb9", steps: [15, 20] },
  lime: { base: "#bcdd3a", steps: [15, 20] },
  orchid: { base: "#c044e4", steps: [15, 20] },
} as const;

/** 用 `rgb(r g b / N%)` 精确表达 Figma 中的透明度（避免 hex8 的取整误差）。 */
const withAlpha = (hex: string, pct: number) => {
  const n = Number.parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255} / ${pct}%)`;
};

/**
 * 圆角。`sm-plus` 对应 Figma `radius/6`（命名不规整，按 D1 在代码中规整命名）。
 */
export const radius = {
  none: { px: 0, figma: "radius/none" },
  xs: { px: 2, figma: "radius/xs" },
  sm: { px: 4, figma: "radius/sm" },
  "sm-plus": { px: 6, figma: "radius/6" },
  md: { px: 8, figma: "radius/md" },
  lg: { px: 12, figma: "radius/lg" },
  xl: { px: 16, figma: "radius/xl" },
  "2xl": { px: 24, figma: "radius/2xl" },
  "3xl": { px: 32, figma: "radius/3xl" },
  full: { px: 999, figma: "radius/full" },
} as const;

export const borderWidth = { none: 0, xs: 0.5, sm: 1, md: 1.5, lg: 2 } as const;

/**
 * 间距（px）。代码中使用 Tailwind 4px 基数的间距工具类：space/N → N/4，
 * 例如 space/12 → `p-3`，space/6 → `gap-1.5`，space/1 → `p-px`。
 * 负间距不设变量（2026-11-19 决定）：需要元素重叠时用对应正间距取负，如 `-mt-4`（-16px）。
 * Figma 的 space/-16 只在 ChatBox 的 ComposerContainer 用过，属于该组件的特殊样式，Figma 侧待删除该变量。
 */
export const space = [0, 1, 2, 4, 6, 8, 12, 16, 20, 24, 28, 32, 40, 48, 64, 80, 96, 128, 160] as const;

export const fontFamily = {
  sans: { name: "Host Grotesk", fallback: "ui-sans-serif, system-ui, sans-serif", description: "全站主字体" },
  display: { name: "Instrument Serif", fallback: "ui-serif, Georgia, serif", description: "用于大标题" },
  mono: { name: "Roboto Mono", fallback: "ui-monospace, SFMono-Regular, Menlo, monospace", description: "用于代码块或等宽展示" },
} as const;

export const fontSize = [10, 12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72] as const;
export const fontWeight = [100, 200, 300, 400, 500, 600, 700, 800, 900] as const;
export const lineHeight = [14, 18, 20, 24, 26, 32, 36, 38, 42, 46, 56, 64, 70, 78] as const;
export const letterSpacing = { "0": 0, "-1": -1 } as const;

/** 展开为扁平 Token 列表（用于生成 CSS、文档和 AI 清单）。 */
export function primitiveTokens(): ValueToken[] {
  const out: ValueToken[] = [
    { css: "--primitive-color-white", figma: "color/white", value: "#ffffff" },
    { css: "--primitive-color-black", figma: "color/black", value: "#000000" },
  ];
  for (const [name, values] of Object.entries(palette)) {
    values.forEach((value, i) => {
      const step = SCALE[i];
      out.push({ css: `--primitive-color-${name}-${step}`, figma: `color/${name}/${step}`, value });
    });
  }
  for (const [name, { base, steps }] of Object.entries(alpha)) {
    for (const pct of steps) {
      out.push({ css: `--primitive-color-alpha-${name}-${pct}`, figma: `color/alpha/${name}/${pct}`, value: withAlpha(base, pct) });
    }
  }
  for (const [key, { px, figma }] of Object.entries(radius)) {
    out.push({ css: `--primitive-radius-${key}`, figma, value: `${px}px` });
  }
  for (const [key, px] of Object.entries(borderWidth)) {
    out.push({ css: `--primitive-border-width-${key}`, figma: `border-width/${key}`, value: `${px}px` });
  }
  for (const px of space) {
    out.push({ css: `--primitive-space-${px}`, figma: `space/${px}`, value: `${px}px` });
  }
  for (const [key, f] of Object.entries(fontFamily)) {
    out.push({ css: `--primitive-font-family-${key}`, figma: `typography/font-family/${key}`, value: `"${f.name}"`, description: f.description });
  }
  for (const px of fontSize) out.push({ css: `--primitive-font-size-${px}`, figma: `typography/font-size/${px}`, value: `${px}px` });
  for (const w of fontWeight) out.push({ css: `--primitive-font-weight-${w}`, figma: `typography/font-weight/${w}`, value: `${w}` });
  for (const px of lineHeight) out.push({ css: `--primitive-line-height-${px}`, figma: `typography/line-height/${px}`, value: `${px}px` });
  for (const [key, px] of Object.entries(letterSpacing)) {
    out.push({ css: `--primitive-letter-spacing-${px < 0 ? `negative-${-px}` : key}`, figma: `typography/letter-spacing/${key}`, value: `${px}px` });
  }
  return out;
}
