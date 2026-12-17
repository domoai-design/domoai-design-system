/**
 * Semantic — 语义层（与 Figma「Color」collection 1:1，只有 Dark 一个 mode）。
 *
 * - CSS 变量名直接采用 HeroUI v3 主题变量命名（Figma 语义 Token 本身就是按 HeroUI 体系设计的），
 *   因此 HeroUI 组件无需额外映射即可使用 DomoAI 的颜色。
 * - 每个语义 Token 都会生成 Tailwind 颜色工具类：`--accent` → `bg-accent` / `text-accent` / `border-accent`。
 * - `ref` 写 Figma 变量名；构建脚本会解析为对应的 CSS 变量引用。
 */
import type { AliasToken, ValueToken } from "./types.ts";

const FG_INVERSE_DESC = "反色文本 / 图标，用于浅色背景、强调色背景、功能色实色背景";
const SOFT_FG_DESC = "soft 背景上的文字 / 图标";

export const semanticTokens: AliasToken[] = [
  // ── Background ─────────────────────────────────────────────
  { css: "--background", figma: "background/default", ref: "color/black", description: "页面根背景" },
  { css: "--background-secondary", figma: "background/secondary", ref: "color/neutral/900", description: "次级页面背景" },

  // ── Surface ────────────────────────────────────────────────
  { css: "--surface", figma: "surface/default", ref: "color/neutral/800", description: "默认容器面" },
  { css: "--surface-secondary", figma: "surface/secondary", ref: "color/alpha/white/20", description: "半透明容器面" },
  { css: "--surface-tertiary", figma: "surface/tertiary", ref: "color/alpha/white/10", description: "半透明容器面弱" },
  { css: "--surface-muted", figma: "surface/muted", ref: "color/alpha/white/5", description: "极弱半透明容器面" },
  // Figma 描述与 surface/muted 重复（「反色-次级容器面」），此处按数值语义描述。
  { css: "--surface-inverse", figma: "surface/inverse", ref: "color/alpha/black/40", description: "反色（黑色半透明）容器面" },
  { css: "--backdrop", figma: "surface/backdrop", ref: "color/alpha/black/70", description: "弹窗、抽屉的背景遮罩" },

  // ── Foreground ─────────────────────────────────────────────
  { css: "--foreground", figma: "foreground/default", ref: "color/white", description: "主文本 / 主图标色" },
  { css: "--foreground-secondary", figma: "foreground/secondary", ref: "color/alpha/white/80", description: "弱文本 / 次级内容" },
  { css: "--foreground-tertiary", figma: "foreground/tertiary", ref: "color/alpha/white/60", description: "极弱文本 / 不显眼内容" },
  { css: "--foreground-muted", figma: "foreground/muted", ref: "color/alpha/white/40", description: "禁用文本 / 禁用图标、多行输入框（TextArea）的占位文字（对比度 3.6:1，不要用于正常文字；正常的弱文字用 foreground-tertiary）" },
  { css: "--foreground-inverse", figma: "foreground/inverse", ref: "color/black", description: FG_INVERSE_DESC },

  // ── Border ─────────────────────────────────────────────────
  { css: "--border", figma: "border/default", ref: "color/alpha/white/20", description: "通用描边" },
  { css: "--border-secondary", figma: "border/secondary", ref: "color/alpha/white/10", description: "弱描边 / 分割线" },
  { css: "--border-tertiary", figma: "border/tertiary", ref: "color/alpha/white/5", description: "极弱描边 / 轻分割线" },
  { css: "--focus", figma: "border/focus", ref: "color/white", description: "聚焦描边" },

  // ── Default（中性交互色）────────────────────────────────────
  { css: "--default", figma: "default/default", ref: "color/alpha/white/10", description: "默认中性背景" },
  { css: "--default-hover", figma: "default/hover", ref: "color/alpha/white/15", description: "中性 hover 背景" },
  { css: "--default-foreground", figma: "default/foreground", ref: "foreground/default", description: "中性背景上的文字 / 图标" },

  // ── Accent（品牌强调色）─────────────────────────────────────
  { css: "--accent", figma: "accent/default", ref: "color/brand/500", description: "品牌强调色背景" },
  { css: "--accent-hover", figma: "accent/hover", ref: "color/brand/400" },
  { css: "--accent-foreground", figma: "accent/foreground", ref: "foreground/inverse", description: FG_INVERSE_DESC },
  { css: "--accent-foreground-secondary", figma: "accent/foreground-secondary", ref: "color/alpha/black/60", description: "强调色背景上的次要文字 / 图标（如 Generate 按钮里的价格）" },
  { css: "--accent-border", figma: "accent/border", ref: "color/brand/500" },
  { css: "--accent-soft", figma: "accent/soft", ref: "color/alpha/brand/15" },
  { css: "--accent-soft-hover", figma: "accent/soft-hover", ref: "color/alpha/brand/20" },
  { css: "--accent-soft-foreground", figma: "accent/soft-foreground", ref: "color/brand/500", description: SOFT_FG_DESC },
  { css: "--accent-soft-border", figma: "accent/soft-border", ref: "color/alpha/brand/30" },

  // ── Success ────────────────────────────────────────────────
  { css: "--success", figma: "success/default", ref: "color/brand/500", description: "成功状态背景" },
  // 注意：success/hover 用 brand/300，accent/hover 用 brand/400（D1：原样保留）
  { css: "--success-hover", figma: "success/hover", ref: "color/brand/300" },
  { css: "--success-foreground", figma: "success/foreground", ref: "foreground/inverse", description: FG_INVERSE_DESC },
  { css: "--success-soft", figma: "success/soft", ref: "color/alpha/brand/15" },
  { css: "--success-soft-hover", figma: "success/soft-hover", ref: "color/alpha/brand/20" },
  { css: "--success-soft-foreground", figma: "success/soft-foreground", ref: "color/brand/500", description: SOFT_FG_DESC },

  // ── Warning ────────────────────────────────────────────────
  { css: "--warning", figma: "warning/default", ref: "color/yellow/500", description: "警告 / 提醒 / 注意 背景色" },
  { css: "--warning-hover", figma: "warning/hover", ref: "color/yellow/400" },
  { css: "--warning-foreground", figma: "warning/foreground", ref: "foreground/inverse", description: FG_INVERSE_DESC },
  { css: "--warning-border", figma: "warning/border", ref: "color/yellow/500" },
  { css: "--warning-soft", figma: "warning/soft", ref: "color/alpha/yellow/15" },
  { css: "--warning-soft-hover", figma: "warning/soft-hover", ref: "color/alpha/yellow/20" },
  { css: "--warning-soft-foreground", figma: "warning/soft-foreground", ref: "color/yellow/500", description: SOFT_FG_DESC },
  { css: "--warning-soft-border", figma: "warning/soft-border", ref: "color/alpha/yellow/30" },

  // ── Danger ─────────────────────────────────────────────────
  { css: "--danger", figma: "danger/default", ref: "color/red/500", description: "错误 / 危险 / 删除 背景色" },
  { css: "--danger-hover", figma: "danger/hover", ref: "color/red/400" },
  { css: "--danger-foreground", figma: "danger/foreground", ref: "foreground/inverse", description: FG_INVERSE_DESC },
  { css: "--danger-border", figma: "danger/border", ref: "color/red/500" },
  { css: "--danger-soft", figma: "danger/soft", ref: "color/alpha/red/15" },
  { css: "--danger-soft-hover", figma: "danger/soft-hover", ref: "color/alpha/red/20" },
  { css: "--danger-soft-foreground", figma: "danger/soft-foreground", ref: "color/red/500", description: SOFT_FG_DESC },
  // 注意：danger 的 soft-border 是 50%，accent/warning 是 30%（D1：原样保留）
  { css: "--danger-soft-border", figma: "danger/soft-border", ref: "color/alpha/red/50" },

  // ── Link ───────────────────────────────────────────────────
  { css: "--link", figma: "link/default", ref: "color/blue/500", description: "链接文字" },
  { css: "--link-hover", figma: "link/hover", ref: "color/blue/400", description: "链接文字 hover" },

  // ── Extended：白 / 黑 ───────────────────────────────────────
  { css: "--extended-white", figma: "extended/white/default", ref: "color/white", description: "白色功能背景 / 白色按钮背景" },
  { css: "--extended-white-hover", figma: "extended/white/hover", ref: "color/alpha/white/90", description: "白色功能背景 hover" },
  { css: "--extended-white-foreground", figma: "extended/white/foreground", ref: "foreground/inverse" },
  { css: "--extended-black", figma: "extended/black/default", ref: "color/alpha/black/30", description: "黑色半透明功能背景 / 黑色遮罩按钮背景" },
  { css: "--extended-black-hover", figma: "extended/black/hover", ref: "color/alpha/black/40", description: "黑色半透明功能背景 hover" },
  { css: "--extended-black-foreground", figma: "extended/black/foreground", ref: "foreground/default" },
  // Figma 名为 extended/red/foreground，实际语义是 soft-foreground（D1：规整命名，数值不变）
  { css: "--extended-red-soft-foreground", figma: "extended/red/foreground", ref: "color/red/500", description: SOFT_FG_DESC },
  ...(["blue", "yellow", "orange", "purple", "pink", "teal", "lime", "orchid"] as const).flatMap(extendedHue),
  { css: "--extended-yellow-soft-border", figma: "extended/yellow/soft-border", ref: "color/alpha/yellow/30" },
];

/** extended/{hue}：统一 6 个 Token 结构（default / hover / foreground / soft / soft-hover / soft-foreground）。 */
function extendedHue(hue: string): AliasToken[] {
  return [
    { css: `--extended-${hue}`, figma: `extended/${hue}/default`, ref: `color/${hue}/500` },
    { css: `--extended-${hue}-hover`, figma: `extended/${hue}/hover`, ref: `color/${hue}/400` },
    { css: `--extended-${hue}-foreground`, figma: `extended/${hue}/foreground`, ref: "foreground/inverse", description: FG_INVERSE_DESC },
    { css: `--extended-${hue}-soft`, figma: `extended/${hue}/soft`, ref: `color/alpha/${hue}/15` },
    { css: `--extended-${hue}-soft-hover`, figma: `extended/${hue}/soft-hover`, ref: `color/alpha/${hue}/20` },
    { css: `--extended-${hue}-soft-foreground`, figma: `extended/${hue}/soft-foreground`, ref: `color/${hue}/500`, description: SOFT_FG_DESC },
  ];
}

/** 非颜色语义 Token。Figma 中 disabled-opacity = 50（百分比），CSS 用 0–1。 */
export const semanticValueTokens: ValueToken[] = [
  { css: "--disabled-opacity", figma: "disabled-opacity", value: "0.5", description: "禁用态整体透明度" },
  { css: "--surface-glass", figma: "surface/glass", value: "rgb(33 33 33 / 70%)", description: "毛玻璃底色，配合背景模糊 blur-xl 使用（功能菜单、手机创作输入条）" },
];

/**
 * HeroUI 兼容层：HeroUI v3 组件需要、但 Figma 没有单独定义的变量。
 * 全部指向已有语义 Token，不引入新数值。组件阶段如在 Figma 中找到更准确的对应关系，在这里调整。
 * 这些变量不出现在 TOKENS.md 的「设计 Token」部分，页面代码不应直接使用。
 */
export const herouiBridge: { css: `--${string}`; value: string; note: string }[] = [
  { css: "--surface-foreground", value: "var(--foreground)", note: "surface 上的文字" },
  { css: "--surface-secondary-foreground", value: "var(--foreground)", note: "" },
  { css: "--surface-tertiary-foreground", value: "var(--foreground)", note: "" },
  { css: "--surface-hover", value: "var(--surface-secondary)", note: "HeroUI 卡片 hover" },
  { css: "--background-tertiary", value: "var(--surface-muted)", note: "" },
  { css: "--background-inverse", value: "var(--foreground)", note: "" },
  { css: "--overlay", value: "var(--surface)", note: "浮层（Popover / Dropdown / Tooltip / Modal）底色" },
  { css: "--overlay-foreground", value: "var(--foreground)", note: "" },
  { css: "--muted", value: "var(--foreground-tertiary)", note: "HeroUI 的 description / placeholder 文字" },
  { css: "--segment", value: "var(--default-hover)", note: "分段控件选中块" },
  { css: "--segment-foreground", value: "var(--foreground)", note: "" },
  { css: "--separator", value: "var(--border-secondary)", note: "分割线" },
  { css: "--separator-secondary", value: "var(--border)", note: "" },
  { css: "--separator-tertiary", value: "var(--border-tertiary)", note: "" },
  { css: "--default-soft", value: "var(--surface-muted)", note: "" },
  { css: "--default-soft-hover", value: "var(--default)", note: "" },
  { css: "--default-soft-foreground", value: "var(--foreground)", note: "" },
  { css: "--field-background", value: "var(--default)", note: "输入框底色（Phase 1 Input 组件中校准）" },
  { css: "--field-foreground", value: "var(--foreground)", note: "" },
  { css: "--field-placeholder", value: "var(--foreground-tertiary)", note: "" },
  { css: "--field-border", value: "transparent", note: "" },
  { css: "--field-hover", value: "var(--default-hover)", note: "" },
  { css: "--field-focus", value: "var(--default)", note: "" },
  { css: "--field-border-hover", value: "var(--border)", note: "" },
  { css: "--field-border-focus", value: "var(--focus)", note: "" },
  { css: "--surface-shadow", value: "none", note: "深色主题无卡片阴影" },
  { css: "--overlay-shadow", value: "var(--shadow-200)", note: "浮层阴影 = Figma shadow/200" },
  { css: "--field-shadow", value: "none", note: "" },
];
