"use client";

import { componentMetas, FIGMA_FILE } from "@domoai/ui/meta";
import { componentDocs } from "../../../../demos";
import { allItems } from "../../../../lib/catalog";
import compare from "../../../../lib/compare.json";
import { CodeBlock, DemoBlock } from "../../../../site/demo-block";
import { Code, H2, H3, P, PageHeader, Table } from "../../../../site/prose";

type CompareEntry = { title: string; pass: number; total: number; worst: number; figma: string; code: string };
const compareData = compare as Record<string, CompareEntry>;

export function ComponentDoc({ slug }: { slug: string }) {
  const item = allItems.find((i) => i.slug === slug)!;
  const meta = componentMetas.find((m) => m.name.toLowerCase() === slug);
  const docs = componentDocs[slug];

  if (item.status === "planned" || !meta || !docs) {
    return (
      <>
        <PageHeader title={item.name} description={`${item.zh} · 待开发（Phase 2）`} />
        <P>这个组件在本次范围内，会在 Phase 2 实现。对应的 Figma 页面是「{item.figmaPage}」。</P>
        <a href={FIGMA_FILE} target="_blank" rel="noreferrer" className="typo-body-14-400 text-link hover:text-link-hover">
          打开 Figma 设计系统 ↗
        </a>
      </>
    );
  }

  const Playground = docs.playground;
  const importLine = `import { ${meta.name} } from "@domoai/ui";`;

  return (
    <>
      <PageHeader title={meta.name} description={meta.description}>
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-sm bg-accent-soft px-1.5 typo-body-12-500 text-accent-soft-foreground">已完成</span>
          <a href={meta.figma.url} target="_blank" rel="noreferrer" className="typo-body-14-400 text-link hover:text-link-hover">
            Figma：{meta.figma.page} / {meta.figma.nodeId} ↗
          </a>
        </div>
      </PageHeader>

      <H2 id="usage">用法</H2>
      <div className="overflow-hidden rounded-xl border border-border-secondary">
        <CodeBlock code={importLine} />
      </div>
      {Playground ? (
        <>
          <P>在下方切换属性，实时查看效果和对应代码。</P>
          <Playground />
        </>
      ) : null}

      <H2 id="examples">示例</H2>
      {docs.examples.map((ex) => (
        <section key={ex.id} className="flex flex-col gap-3">
          <H3 id={ex.id}>{ex.title}</H3>
          {ex.description ? <P>{ex.description}</P> : null}
          <DemoBlock code={ex.code} center={ex.center ?? true}>
            {ex.render()}
          </DemoBlock>
        </section>
      ))}

      {docs.compare.length ? (
        <>
          <H2 id="figma">Figma 对照</H2>
          <P>上图是 Figma 组件集原稿，下图是代码在浏览器中的真实渲染，位置一一对应（hover / focus 等状态为真实触发后截图）。</P>
          {docs.compare.map((key) => {
            const c = compareData[key];
            if (!c) return null;
            return (
              <section key={key} className="flex flex-col gap-3">
                <H3 id={`figma-${key}`}>
                  {c.title}
                  <span className={`ms-3 typo-body-14-500 ${c.pass === c.total ? "text-accent-soft-foreground" : "text-warning-soft-foreground"}`}>
                    像素比对 {c.pass}/{c.total} 通过
                  </span>
                </H3>
                <div className="flex flex-col gap-2">
                  <span className="typo-body-12-500 text-foreground-tertiary">▲ Figma 原稿</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.figma} alt={`${c.title} Figma`} className="w-full rounded-lg border border-border-secondary bg-background" />
                  <span className="typo-body-12-500 text-foreground-tertiary">▼ 代码渲染</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.code} alt={`${c.title} code`} className="w-full rounded-lg border border-border-secondary bg-background" />
                </div>
              </section>
            );
          })}
        </>
      ) : null}

      <H2 id="guidelines">使用规范</H2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2 rounded-xl bg-surface p-5">
          <span className="typo-body-14-500 text-accent-soft-foreground">✓ 推荐</span>
          {meta.usage.do.map((t) => (
            <P key={t}>{t}</P>
          ))}
        </div>
        <div className="flex flex-col gap-2 rounded-xl bg-surface p-5">
          <span className="typo-body-14-500 text-danger-soft-foreground">✕ 避免</span>
          {meta.usage.dont.map((t) => (
            <P key={t}>{t}</P>
          ))}
        </div>
      </div>

      <H2 id="api">API 参考</H2>
      <Table
        head={["Prop", "类型", "默认值", "描述", "Figma 属性"]}
        rows={meta.props.map((p) => [
          <Code key="n">{p.name}</Code>,
          <span key="t" className="typo-code-12-400 text-foreground-secondary">{p.type}</span>,
          p.default ? <Code key="d">{p.default}</Code> : "—",
          p.description,
          <span key="f" className="typo-code-12-400 text-foreground-tertiary">{p.figmaProp ?? "—"}</span>,
        ])}
      />
    </>
  );
}
