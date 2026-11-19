import { blurs, BLUR_RATIO, borderWidth, breakpoints, grids, radius, renames, semanticValueTokens, shadows, space } from "@domoai/tokens";
import { Code, H2, P, PageHeader, Table } from "../../../../site/prose";
import { ClassNames, CssVar, FigmaName, TokenValue } from "../../../../site/token-cells";

/** Tailwind 只识别完整类名，这里写成字面量映射。 */
const RADIUS_CLASS: Record<string, string> = {
  none: "rounded-none", xs: "rounded-xs", sm: "rounded-sm", "sm-plus": "rounded-sm-plus", md: "rounded-md",
  lg: "rounded-lg", xl: "rounded-xl", "2xl": "rounded-2xl", "3xl": "rounded-3xl", full: "rounded-full",
};
const SHADOW_CLASS: Record<string, string> = { "100": "shadow-100", "200": "shadow-200" };

/** 原子变量名（仅用于本页展示 Figma ↔ CSS 对照）。 */
const PRIMITIVE = "--primitive"; // design-lint-ignore 对照表展示原子变量名

export default function LayoutPage() {
  return (
    <>
      <PageHeader title="圆角 · 阴影 · 间距" description="与 Figma 变量和效果样式 1:1。每张表左边是 Figma 里的名字，右边是代码里的写法。" />

      <H2 id="radius">圆角</H2>
      <P>
        对应规则：Figma <Code>radius/lg</Code> → 代码 <Code>rounded-lg</Code>。唯一例外 <Code>radius/6</Code> → <Code>rounded-sm-plus</Code>。
      </P>
      <Table
        head={["示意", "Figma 变量", "代码类名", "CSS 变量", "像素"]}
        rows={Object.entries(radius).map(([k, r]) => [
          <span key="s" className={`block size-8 border border-border bg-surface-secondary ${RADIUS_CLASS[k]}`} />,
          <FigmaName key="f">{r.figma}</FigmaName>,
          <ClassNames key="c" names={[`rounded-${k}`]} />,
          <CssVar key="v" name={`--radius-${k}`} />,
          <TokenValue key="p" value={`${r.px}px`} />,
        ])}
      />

      <H2 id="border-width">描边宽度</H2>
      <P>组件的描边、分割线粗细。页面里一般直接用组件；自己写描边时 1px 用 border，其余在组件 CSS 里用 var({PRIMITIVE}-border-width-*)。</P>
      <Table
        head={["Figma 变量", "代码写法", "CSS 变量", "像素"]}
        rows={Object.entries(borderWidth).map(([k, px]) => [
          <FigmaName key="f">border-width/{k}</FigmaName>,
          px === 1 ? <ClassNames key="c" names={["border"]} /> : px === 0 ? <ClassNames key="c" names={["border-0"]} /> : <span key="c" className="typo-body-12-400 text-foreground-tertiary">组件 CSS 中使用</span>,
          <CssVar key="v" name={`${PRIMITIVE}-border-width-${k}`} />,
          <TokenValue key="p" value={`${px}px`} />,
        ])}
      />

      <H2 id="shadow">阴影</H2>
      <Table
        head={["示意", "Figma 效果样式", "代码类名", "CSS 变量", "值", "用途"]}
        rows={Object.entries(shadows).map(([k, s]) => [
          // 阴影在纯黑上看不出来：放在预览区同色的底上展示
          <span key="s" className="flex h-12 w-16 items-center justify-center rounded-md preview-canvas">
            <span className={`block h-6 w-10 rounded-sm bg-surface ${SHADOW_CLASS[k]}`} />
          </span>,
          <FigmaName key="f">{s.figma}</FigmaName>,
          <ClassNames key="c" names={[`shadow-${k}`]} />,
          <CssVar key="v" name={`--shadow-${k}`} />,
          <span key="val" className="typo-code-10-400 text-foreground-tertiary">
            {s.value}
          </span>,
          s.description,
        ])}
      />

      <H2 id="blur">背景模糊</H2>
      <P>Figma 的模糊半径和浏览器的 blur() 定义不同，代码里按 Figma 数值的一半实现（视觉一致）。写代码时只用类名，不用换算。</P>
      <Table
        head={["Figma 变量", "代码类名", "CSS 变量", "Figma 数值", "CSS 值"]}
        rows={Object.entries(blurs).map(([k, b]) => [
          <FigmaName key="f">{b.figma}</FigmaName>,
          <ClassNames key="c" names={[`backdrop-blur-${k}`]} />,
          <CssVar key="v" name={`--blur-${k}`} />,
          <TokenValue key="fv" value={b.radius} />,
          <TokenValue key="cv" value={`${b.radius * BLUR_RATIO}px`} />,
        ])}
      />

      <H2 id="spacing">间距</H2>
      <P>
        Figma 变量 <Code>space/12</Code> 里的数字就是像素（12px）。代码用 Tailwind 的 4px 刻度：类名里的数字 × 4 = 像素，所以 12px 写作{" "}
        <Code>p-3</Code>、<Code>gap-3</Code>（3 × 4 = 12）。1px 写作 <Code>p-px</Code>，2px 写作 <Code>p-0.5</Code>。
      </P>
      <Table
        head={["Figma 变量", "像素", "代码写法", "CSS 变量", "示意"]}
        rows={space.map((px) => {
          const abs = Math.abs(px);
          const n = abs === 1 ? "px" : String(abs / 4);
          const names = px < 0 ? [`-m-${n}`] : px === 0 ? ["p-0", "gap-0"] : [`p-${n}`, `gap-${n}`];
          return [
            <FigmaName key="f">space/{px}</FigmaName>,
            <span key="p" className="typo-body-14-500 whitespace-nowrap text-foreground">
              {px}px
            </span>,
            <ClassNames key="c" names={names} />,
            <CssVar key="v" name={`${PRIMITIVE}-space-${px < 0 ? `negative-${abs}` : px}`} />,
            <div key="b" className="mt-1 h-3 rounded-xs bg-accent" style={{ width: abs }} />,
          ];
        })}
      />

      <H2 id="breakpoints">断点与栅格</H2>
      <Table
        head={["设备", "宽度", "代码前缀", "CSS 变量"]}
        rows={[
          ["mobile", "< 768", <span key="c" className="typo-body-12-400 text-foreground-tertiary">（不写前缀）</span>, "—"],
          ["tablet", `≥ ${breakpoints.md}`, <ClassNames key="c" names={["md:"]} />, <CssVar key="v" name="--breakpoint-md" />],
          ["desktop", `≥ ${breakpoints.xl}`, <ClassNames key="c" names={["xl:"]} />, <CssVar key="v" name="--breakpoint-xl" />],
        ]}
      />
      <Table
        head={["Figma 栅格样式", "用途", "列数", "列间距", "边距"]}
        rows={Object.values(grids).map((g) => [<FigmaName key="f">{g.figma}</FigmaName>, g.description, g.columns, `${g.gutter}px`, `${g.margin}px`])}
      />

      <H2 id="others">其他变量</H2>
      <Table
        head={["Figma 变量", "代码写法", "CSS 变量", "值", "用途"]}
        rows={semanticValueTokens.map((t) => [
          <FigmaName key="f">{t.figma}</FigmaName>,
          <ClassNames key="c" names={["opacity-(--disabled-opacity)"]} />,
          <CssVar key="v" name={t.css} />,
          <TokenValue key="val" value={t.value} sub="Figma 中为 50（%）" />,
          t.description ?? "",
        ])}
      />

      <H2 id="renames">命名变更对照</H2>
      <P>绝大多数变量按上面各节的规则直接对应。下面几个代码名和 Figma 名不一样，单独列出。</P>
      <Table head={["Figma", "代码", "原因"]} rows={renames.map((r) => [<FigmaName key="f">{r.figma}</FigmaName>, <Code key="c">{r.code}</Code>, r.reason])} />
    </>
  );
}
