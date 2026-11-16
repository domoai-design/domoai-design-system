/** One design token. `figma` is the variable/style name in DomoAI Design System V3.0. */
export interface TokenMeta {
  /** CSS custom property, e.g. `--accent` */
  css: `--${string}`;
  /** Original Figma name (variable or style). Empty for code-only bridge tokens. */
  figma: string;
  /** Chinese usage note (from Figma description when available). */
  description?: string;
}

export interface ValueToken extends TokenMeta {
  value: string;
}

export interface AliasToken extends TokenMeta {
  /** Figma name of the referenced primitive / semantic variable. */
  ref: string;
  /** Tailwind color utility suffix, e.g. `accent` → `bg-accent`, `text-accent`. */
  tw?: string;
}
