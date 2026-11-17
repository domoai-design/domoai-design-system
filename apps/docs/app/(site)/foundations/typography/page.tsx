import { fontFamily, textStyles } from "@domoai/tokens";
import { Code, H2, P, PageHeader, Table } from "../../../../site/prose";

const GROUPS = [
  { id: "display", title: "Display 展示标题", prefix: "display" },
  { id: "heading", title: "Heading 标题", prefix: "heading" },
  { id: "body", title: "Body 正文", prefix: "body" },
  { id: "code", title: "Code 等宽", prefix: "code" },
];

export default function TypographyPage() {
  return (
    <>
      <PageHeader title="文字" description="48 个文字样式，与 Figma Text Styles 1:1。代码中统一使用 typo-* 组合类，一次设置字体、字号、行高、字重和字距。">
        <P>
          例如 Figma「Body/14-500」对应 <Code>typo-body-14-500</Code>。不要单独写 text-sm、font-medium。 {/* design-lint-ignore 说明文字中提到被禁用的类名 */}
        </P>
      </PageHeader>
      <H2 id="fonts">字体</H2>
      <Table
        head={["角色", "字体", "用途"]}
        rows={Object.entries(fontFamily).map(([k, f]) => [<Code key="k">font-{k}</Code>, f.name, f.description])}
      />
      {GROUPS.map((g) => (
        <section key={g.id} className="flex flex-col gap-2">
          <H2 id={g.id}>{g.title}</H2>
          <div className="flex flex-col divide-y divide-border-tertiary">
            {textStyles
              .filter((s) => s.name.startsWith(g.prefix))
              .map((s) => (
                <div key={s.name} className="flex flex-col gap-1 py-3 md:flex-row md:items-baseline md:gap-6">
                  <div className="flex w-64 shrink-0 flex-col">
                    <Code>typo-{s.name}</Code>
                    <span className="mt-1 typo-body-10-400 text-foreground-muted">
                      {s.figma} · {s.size}/{s.lineHeight} · {s.weight}
                    </span>
                  </div>
                  <span className={`typo-${s.name} truncate text-foreground`}>DomoAI 让创作更简单 Create anything</span>
                </div>
              ))}
          </div>
        </section>
      ))}
    </>
  );
}
