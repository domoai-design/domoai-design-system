import { alpha, colorUtility, palette, SCALE, semanticColorValue, semanticTokens } from "@domoai/tokens";
import { Code, H2, H3, P, PageHeader, Table } from "../../../../site/prose";
import { ClassNames, ColorChip, CssVar, FigmaName, TokenValue } from "../../../../site/token-cells";

const GROUPS: { id: string; title: string; prefix: string[]; desc: string }[] = [
  { id: "background", title: "背景 Background", prefix: ["background/"], desc: "页面最底层的背景。" },
  { id: "surface", title: "容器 Surface", prefix: ["surface/"], desc: "卡片、面板、浮层等容器的底色。" },
  { id: "foreground", title: "文字与图标 Foreground", prefix: ["foreground/"], desc: "文字和图标颜色，按强弱分 4 级。" },
  { id: "border", title: "描边 Border", prefix: ["border/"], desc: "描边、分割线与聚焦描边。" },
  { id: "default", title: "中性 Default", prefix: ["default/"], desc: "中性按钮、输入框等交互元素的底色。" },
  { id: "accent", title: "品牌 Accent", prefix: ["accent/"], desc: "品牌强调色（DomoAI 绿）。" },
  { id: "status", title: "状态 Success / Warning / Danger", prefix: ["success/", "warning/", "danger/"], desc: "成功、警告、错误。" },
  { id: "link", title: "链接 Link", prefix: ["link/"], desc: "" },
  { id: "extended", title: "扩展色 Extended", prefix: ["extended/"], desc: "标签、会员等级等需要更多颜色的场景。" },
];

/** 原子色的 CSS 变量名（仅用于本页展示原子色板）。 */
const primitiveVar = (name: string, step: number) => `--primitive-color-${name}-${step}`; // design-lint-ignore 原子色板展示
const alphaVar = (name: string, pct: number) => `--primitive-color-alpha-${name}-${pct}`; // design-lint-ignore 原子色板展示

export function ColorsDoc() {
  return (
    <>
      <PageHeader title="颜色" description="只有深色主题。每个 Figma 颜色变量都对应一个代码类名，页面中只使用下表的语义颜色。">
        <P>
          对应规则：Figma <Code>surface/default</Code> → 代码 <Code>bg-surface</Code>（去掉 /default，斜杠换成连字符）；同一个颜色可换前缀使用，背景{" "}
          <Code>bg-</Code>、文字 <Code>text-</Code>、描边 <Code>border-</Code>。Tailwind 默认色板（如 bg-blue-500）已移除。{/* design-lint-ignore 说明文字中提到被禁用的类名 */}
        </P>
      </PageHeader>
      <H2 id="semantic">语义颜色</H2>
      {GROUPS.map((g) => (
        <section key={g.id} className="flex flex-col gap-3">
          <H3 id={g.id}>{g.title}</H3>
          {g.desc ? <P>{g.desc}</P> : null}
          <Table
            head={["示意", "Figma 变量", "代码类名", "CSS 变量", "值（引用）", "用途"]}
            rows={semanticTokens
              .filter((t) => g.prefix.some((p) => t.figma.startsWith(p)))
              .map((t) => [
                <ColorChip key="c" cssVar={t.css} />,
                <FigmaName key="f">{t.figma}</FigmaName>,
                <ClassNames key="k" names={[colorUtility(t)]} />,
                <CssVar key="v" name={t.css} />,
                <TokenValue key="val" value={semanticColorValue(t)} sub={t.ref} />,
                t.description ?? "",
              ])}
          />
        </section>
      ))}

      <H2 id="palette">原子色板</H2>
      <P>
        语义颜色引用的底层色值，仅供查阅，页面代码禁止直接使用。对应规则：Figma <Code>color/neutral/800</Code> ↔ CSS{" "}
        <Code>{primitiveVar("neutral", 800)}</Code>；另有 <Code>color/white</Code>（白）、<Code>color/black</Code>（黑）。
      </P>
      <Table
        head={["Figma 色板", ...SCALE.map(String)]}
        rows={Object.entries(palette).map(([name, values]) => [
          <FigmaName key="n">color/{name}</FigmaName>,
          ...values.map((v, i) => (
            <span key={i} className="flex flex-col gap-1" title={`color/${name}/${SCALE[i]} ↔ ${primitiveVar(name, SCALE[i]!)}`}>
              <ColorChip cssVar={primitiveVar(name, SCALE[i]!)} />
              <span className="typo-code-10-400 text-foreground-tertiary">{v.slice(1)}</span>
            </span>
          )),
        ])}
      />

      <H2 id="alpha">透明色</H2>
      <P>
        基色 + 透明度，用于半透明的容器、描边和柔和底色，仅供查阅。对应规则：Figma <Code>color/alpha/white/20</Code> ↔ CSS{" "}
        <Code>{alphaVar("white", 20)}</Code>（白色 20% 透明度）。
      </P>
      <Table
        head={["Figma 基色", "基色值", "透明度档位"]}
        rows={Object.entries(alpha).map(([name, a]) => [
          <FigmaName key="n">color/alpha/{name}</FigmaName>,
          <TokenValue key="b" value={a.base} />,
          <span key="s" className="flex flex-wrap gap-2">
            {a.steps.map((pct) => (
              <span key={pct} className="flex flex-col items-center gap-1" title={`color/alpha/${name}/${pct} ↔ ${alphaVar(name, pct)}`}>
                <ColorChip cssVar={alphaVar(name, pct)} />
                <span className="typo-code-10-400 text-foreground-tertiary">{pct}%</span>
              </span>
            ))}
          </span>,
        ])}
      />
    </>
  );
}
