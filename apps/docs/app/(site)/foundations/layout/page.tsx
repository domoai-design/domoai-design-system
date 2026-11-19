import { blurs, BLUR_RATIO, breakpoints, grids, radius, shadows, space } from "@domoai/tokens";
import { Code, H2, P, PageHeader, Table } from "../../../../site/prose";

/** Tailwind 只识别完整类名，这里写成字面量映射。 */
const RADIUS_CLASS: Record<string, string> = {
  none: "rounded-none", xs: "rounded-xs", sm: "rounded-sm", "sm-plus": "rounded-sm-plus", md: "rounded-md",
  lg: "rounded-lg", xl: "rounded-xl", "2xl": "rounded-2xl", "3xl": "rounded-3xl", full: "rounded-full",
};
const SHADOW_CLASS: Record<string, string> = { "100": "shadow-100", "200": "shadow-200" };

export default function LayoutPage() {
  return (
    <>
      <PageHeader title="圆角 · 阴影 · 间距" description="与 Figma Primitives 变量和效果样式 1:1。" />
      <H2 id="radius">圆角</H2>
      <div className="flex flex-wrap gap-6">
        {Object.entries(radius).map(([k, r]) => (
          <div key={k} className="flex flex-col items-center gap-2">
            <div className={`size-20 border border-border bg-surface-secondary ${RADIUS_CLASS[k]}`} />
            <Code>rounded-{k}</Code>
            <span className="typo-body-10-400 text-foreground-tertiary">
              {r.px}px · {r.figma}
            </span>
          </div>
        ))}
      </div>
      <H2 id="shadow">阴影</H2>
      <div className="flex flex-wrap gap-8 rounded-xl bg-background-secondary p-10">
        {Object.entries(shadows).map(([k, s]) => (
          <div key={k} className={`flex h-28 w-52 flex-col items-center justify-center gap-1 rounded-xl bg-surface ${SHADOW_CLASS[k]}`}>
            <Code>shadow-{k}</Code>
            <span className="typo-body-12-400 text-foreground-tertiary">{s.description}</span>
          </div>
        ))}
      </div>
      <H2 id="blur">背景模糊</H2>
      <Table
        head={["类名", "Figma", "CSS 值"]}
        rows={Object.entries(blurs).map(([k, b]) => [<Code key="k">backdrop-blur-{k}</Code>, `${b.figma}（${b.radius}）`, `${b.radius * BLUR_RATIO}px`])}
      />
      <H2 id="spacing">间距</H2>
      <P>
        Figma 变量 <Code>space/12</Code> 里的数字就是像素（12px）。代码用 Tailwind 的 4px 刻度：类名里的数字 × 4 = 像素，所以 12px 写作{" "}
        <Code>p-3</Code>、<Code>gap-3</Code>（3 × 4 = 12）。1px 写作 <Code>p-px</Code>，2px 写作 <Code>p-0.5</Code>。
      </P>
      <Table
        head={["Figma 变量", "像素", "代码写法", "示意"]}
        rows={space
          .filter((px) => px > 0)
          .map((px) => {
            const n = px === 1 ? "px" : String(px / 4);
            return [
              <span key="f" className="typo-code-12-400 text-foreground-secondary">
                space/{px}
              </span>,
              <span key="p" className="typo-body-14-500 text-foreground">
                {px}px
              </span>,
              <span key="c" className="flex flex-wrap gap-1">
                <Code>p-{n}</Code>
                <Code>gap-{n}</Code>
              </span>,
              <div key="b" className="mt-1 h-3 rounded-xs bg-accent" style={{ width: px }} />,
            ];
          })}
      />
      <H2 id="breakpoints">断点与栅格</H2>
      <Table
        head={["前缀", "宽度", "设备"]}
        rows={[
          ["（无前缀）", "< 768", "mobile"],
          [<Code key="md">md:</Code>, `≥ ${breakpoints.md}`, "tablet"],
          [<Code key="xl">xl:</Code>, `≥ ${breakpoints.xl}`, "desktop"],
        ]}
      />
      <Table
        head={["栅格", "列数", "列间距", "边距", "Figma"]}
        rows={Object.values(grids).map((g) => [g.description, g.columns, g.gutter, g.margin, g.figma])}
      />
    </>
  );
}
