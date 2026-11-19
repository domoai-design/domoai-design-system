import { fontFamily, primitiveTokens, textStyles } from "@domoai/tokens";
import { Code, H2, P, PageHeader, Table } from "../../../../site/prose";
import { ClassNames, CssVar, FigmaName, TokenValue } from "../../../../site/token-cells";

const GROUPS = [
  { id: "display", title: "Display 展示标题", prefix: "display" },
  { id: "heading", title: "Heading 标题", prefix: "heading" },
  { id: "body", title: "Body 正文", prefix: "body" },
  { id: "code", title: "Code 等宽", prefix: "code" },
];

const FONT_CLASS: Record<string, string> = { sans: "font-sans", display: "font-display", mono: "font-mono" };

/** 字号 / 字重 / 行高 / 字距等原子变量（Figma typography/*），由文字样式组合使用。 */
const typographyPrimitives = primitiveTokens().filter((t) => /^typography\/(font-size|font-weight|line-height|letter-spacing)\//.test(t.figma));

export default function TypographyPage() {
  return (
    <>
      <PageHeader title="文字" description="48 个文字样式，与 Figma Text Styles 1:1。代码中统一使用 typo-* 组合类，一次设置字体、字号、行高、字重和字距。">
        <P>
          对应规则：Figma <Code>Body/14-500</Code> → 代码 <Code>typo-body-14-500</Code>（小写，斜杠换成连字符，前面加 typo-）。不要单独写 text-sm、font-medium。{" "}{/* design-lint-ignore 说明文字中提到被禁用的类名 */}
        </P>
      </PageHeader>
      <H2 id="fonts">字体</H2>
      <Table
        head={["Figma 变量", "代码类名", "CSS 变量", "字体", "用途"]}
        rows={Object.entries(fontFamily).map(([k, f]) => [
          <FigmaName key="f">typography/font-family/{k}</FigmaName>,
          <ClassNames key="c" names={[FONT_CLASS[k] ?? `font-${k}`]} />,
          <CssVar key="v" name={`--font-${k}`} />,
          <TokenValue key="n" value={f.name} />,
          f.description,
        ])}
      />
      {GROUPS.map((g) => (
        <section key={g.id} className="flex flex-col gap-2">
          <H2 id={g.id}>{g.title}</H2>
          <Table
            head={["Figma 文字样式", "代码类名", "字号 / 行高", "字重", "字距", "示例"]}
            rows={textStyles
              .filter((s) => s.name.startsWith(g.prefix))
              .map((s) => [
                <FigmaName key="f">{s.figma}</FigmaName>,
                <ClassNames key="c" names={[`typo-${s.name}`]} />,
                <TokenValue key="s" value={`${s.size}px / ${s.lineHeight}px`} />,
                <TokenValue key="w" value={s.weight} />,
                <TokenValue key="l" value={`${s.letterSpacing}px`} />,
                <span key="e" className={`typo-${s.name} block max-w-64 truncate text-foreground`}>
                  DomoAI 创作 Create
                </span>,
              ])}
          />
        </section>
      ))}
      <H2 id="primitives">字号 · 字重 · 行高（原子变量）</H2>
      <P>文字样式引用的底层变量，代码里通过上面的 typo-* 类使用，不单独使用。对应规则：Figma typography/font-size/14 ↔ CSS --primitive-font-size-14。{/* design-lint-ignore 说明对照规则 */}</P>
      <Table
        head={["Figma 变量", "CSS 变量", "值"]}
        rows={typographyPrimitives.map((t) => [<FigmaName key="f">{t.figma}</FigmaName>, <CssVar key="v" name={t.css} />, <TokenValue key="val" value={t.value} />])}
      />
    </>
  );
}
