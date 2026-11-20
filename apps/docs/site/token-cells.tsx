import type { ReactNode } from "react";
import { Code } from "./prose";

/**
 * 基础规范页映射表的单元格（Figma 变量 ↔ 代码），所有表格的列顺序统一：
 * 示意 → Figma 变量 → 代码类名 → CSS 变量 → 值 → 用途。
 */

/** Figma 变量 / 样式名（设计师在 Figma 里看到的名字）。 */
export function FigmaName({ children }: { children: ReactNode }) {
  return <span className="typo-code-12-400 whitespace-nowrap text-foreground">{children}</span>;
}

/** 代码里写的类名，可以多个。 */
export function ClassNames({ names }: { names: string[] }) {
  return (
    <span className="flex flex-wrap gap-1">
      {names.map((n) => (
        <span key={n} className="whitespace-nowrap">
          <Code>{n}</Code>
        </span>
      ))}
    </span>
  );
}

/** CSS 变量（组件 CSS 里用 var(--xxx)）。 */
export function CssVar({ name }: { name: string }) {
  return <span className="typo-code-12-400 whitespace-nowrap text-foreground-tertiary">{name}</span>;
}

/** 值；sub 为引用链（如 color/neutral/800）。 */
export function TokenValue({ value, sub }: { value: ReactNode; sub?: ReactNode }) {
  return (
    <span className="flex flex-col">
      <span className="typo-code-12-400 whitespace-nowrap text-foreground">{value}</span>
      {sub ? <span className="typo-code-10-400 whitespace-nowrap text-foreground-tertiary">{sub}</span> : null}
    </span>
  );
}

/** 颜色示意块：用 CSS 变量渲染（文档演示用途）。 */
export function ColorChip({ cssVar }: { cssVar: string }) {
  return <span className="block h-5 w-8 rounded-sm border border-border-secondary" style={{ background: `var(${cssVar})` }} />;
}
