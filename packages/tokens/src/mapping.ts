/**
 * Figma ↔ 代码 映射用的辅助数据（TOKENS.md 与文档站共用，保证两边一致）。
 */
import { primitiveTokens } from "./primitives.ts";
import { semanticTokens } from "./semantic.ts";
import type { AliasToken } from "./types.ts";

const primitiveByFigma = new Map(primitiveTokens().map((t) => [t.figma, t]));
const semanticByFigma = new Map(semanticTokens.map((t) => [t.figma, t]));

/** 沿引用链解析 Figma 变量的最终值（如 `surface/default` → `#282828`）。 */
export function resolveFigmaValue(figma: string): string {
  const p = primitiveByFigma.get(figma);
  if (p) return p.value;
  const s = semanticByFigma.get(figma);
  if (!s) throw new Error(`Unknown Figma variable "${figma}"`);
  return resolveFigmaValue(s.ref);
}

/** 语义颜色的最终值。 */
export const semanticColorValue = (t: AliasToken) => resolveFigmaValue(t.ref);

/**
 * 语义颜色在 Tailwind 里最常用的写法：文字色（*-foreground、link）用 text-*，描边色（border/*、*-border）用 border-*，其余用 bg-*。
 * 同一个颜色也可以换前缀使用（如 `text-accent`），这里只给推荐写法。
 */
export function colorUtility(t: AliasToken): string {
  const name = t.css.slice(2);
  if (/foreground$/.test(name) || /^link/.test(name)) return `text-${name}`;
  if (t.figma.startsWith("border/") || /-border$/.test(name)) return `border-${name}`;
  return `bg-${name}`;
}

/** 代码名与 Figma 名不一致的变量（其余都可以按规则直接对应）。 */
export const renames: { figma: string; code: string; reason: string }[] = [
  { figma: "radius/6", code: "rounded-sm-plus", reason: "与 xs/sm/md 命名体系统一" },
  { figma: "extended/red/foreground", code: "extended-red-soft-foreground", reason: "实际语义是 soft 背景上的文字色" },
  { figma: "space/-16", code: "-m-4（Tailwind 4px 刻度）", reason: "间距统一走 4px 刻度" },
  { figma: "*/default（如 accent/default）", code: "去掉 -default（accent）", reason: "与 HeroUI v3 主题变量命名一致" },
  { figma: "border/focus", code: "focus", reason: "与 HeroUI v3 主题变量命名一致" },
  { figma: "surface/backdrop", code: "backdrop", reason: "与 HeroUI v3 主题变量命名一致" },
];
