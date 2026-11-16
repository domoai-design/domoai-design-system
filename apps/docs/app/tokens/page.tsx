import { radius, semanticTokens, shadows, textStyles } from "@domoai/tokens";
import { Nav } from "../nav";

/** Tailwind 只识别源码中完整出现的类名，所以这里写成字面量映射。 */
const RADIUS_CLASS: Record<string, string> = {
  none: "rounded-none", xs: "rounded-xs", sm: "rounded-sm", "sm-plus": "rounded-sm-plus", md: "rounded-md",
  lg: "rounded-lg", xl: "rounded-xl", "2xl": "rounded-2xl", "3xl": "rounded-3xl", full: "rounded-full",
};
const SHADOW_CLASS: Record<string, string> = { "100": "shadow-100", "200": "shadow-200" };

const groups = ["background", "surface", "foreground", "border", "default", "accent", "success", "warning", "danger", "link", "extended"];

export default function TokensPage() {
  return (
    <div className="flex">
      <Nav />
      <main className="flex min-w-0 flex-1 flex-col gap-12 px-12 py-10">
        <h1 className="typo-heading-32-700">Tokens</h1>

        <section className="flex flex-col gap-6">
          <h2 className="typo-heading-24-500">语义颜色</h2>
          {groups.map((g) => (
            <div key={g} className="flex flex-col gap-3">
              <h3 className="typo-body-14-500 text-foreground-secondary">{g}</h3>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
                {semanticTokens
                  .filter((t) => t.figma.startsWith(`${g}/`) || (g === "border" && t.figma === "border/focus"))
                  .map((t) => (
                    <div key={t.css} className="flex flex-col gap-2">
                      {/* 色块用 CSS 变量渲染：演示用途，业务页面请用 bg-* 工具类 */}
                      <div className="h-14 rounded-md border border-border-secondary" style={{ background: `var(${t.css})` }} />
                      <div className="typo-code-12-500 text-foreground">{t.css.slice(2)}</div>
                      <div className="typo-body-10-400 text-foreground-tertiary">
                        {t.figma} → {t.ref}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="typo-heading-24-500">文字样式</h2>
          <div className="flex flex-col divide-y divide-border-secondary">
            {textStyles.map((s) => (
              <div key={s.name} className="flex items-baseline gap-6 py-3">
                <code className="w-56 shrink-0 typo-code-12-400 text-foreground-tertiary">typo-{s.name}</code>
                <span className={`typo-${s.name} truncate`}>DomoAI 创作 Create anything</span>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="typo-heading-24-500">圆角</h2>
          <div className="flex flex-wrap gap-6">
            {Object.entries(radius).map(([k, r]) => (
              <div key={k} className="flex flex-col items-center gap-2">
                <div className={`size-16 bg-surface-secondary ${RADIUS_CLASS[k]}`} />
                <code className="typo-code-12-400 text-foreground-secondary">rounded-{k}</code>
                <span className="typo-body-10-400 text-foreground-tertiary">{r.px}px</span>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="typo-heading-24-500">阴影</h2>
          <div className="flex gap-8 bg-background-secondary p-8">
            {Object.entries(shadows).map(([k, s]) => (
              <div key={k} className={`flex h-24 w-40 flex-col items-center justify-center rounded-xl bg-surface ${SHADOW_CLASS[k]}`}>
                <code className="typo-code-12-400">shadow-{k}</code>
                <span className="typo-body-10-400 text-foreground-tertiary">{s.description}</span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
