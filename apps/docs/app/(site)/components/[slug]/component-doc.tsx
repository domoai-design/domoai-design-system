"use client";

import { ArrowLeftSmallLineIcon, ArrowRightSmallLineIcon, ArrowTopRightSmallLineIcon } from "@domoai/icons";
import { buttonStyles } from "@domoai/ui";
import { componentMetas, FIGMA_FILE } from "@domoai/ui/meta";
import Link from "next/link";
import { componentDocs } from "../../../../demos";
import { allItems } from "../../../../lib/catalog";
import compare from "../../../../lib/compare.json";
import { CodeBlock, DemoBlock } from "../../../../site/demo-block";
import { Code, H2, H3, P, PageHeader, Table } from "../../../../site/prose";

type CompareEntry = { title: string; pass: number; total: number; worst: number; figma: string; code: string };
const compareData = compare as Record<string, CompareEntry>;

/** 以链接形式呈现的按钮外观（Link 组件在 Phase 2 实现前的过渡写法）。 */
const linkButton = (variant: "secondary" | "ghost", iconOnly = false) => `button ${buttonStyles({ variant, size: "sm", isIconOnly: iconOnly })}`;

function HeaderActions({ slug, figmaUrl }: { slug: string; figmaUrl: string }) {
  const i = allItems.findIndex((x) => x.slug === slug);
  const prev = allItems[i - 1];
  const next = allItems[i + 1];
  return (
    <>
      <a href={figmaUrl} target="_blank" rel="noreferrer" className={linkButton("secondary")}>
        在 Figma 中查看
        <ArrowTopRightSmallLineIcon />
      </a>
      {prev ? (
        <Link href={`/components/${prev.slug}`} aria-label={`上一个：${prev.name}`} title={`上一个：${prev.name}`} className={linkButton("secondary", true)}>
          <ArrowLeftSmallLineIcon />
        </Link>
      ) : null}
      {next ? (
        <Link href={`/components/${next.slug}`} aria-label={`下一个：${next.name}`} title={`下一个：${next.name}`} className={linkButton("secondary", true)}>
          <ArrowRightSmallLineIcon />
        </Link>
      ) : null}
    </>
  );
}

export function ComponentDoc({ slug }: { slug: string }) {
  const item = allItems.find((i) => i.slug === slug)!;
  // slug 是 kebab-case（announcement-banner），meta.name 是 PascalCase（AnnouncementBanner）：去掉连字符后比较
  const meta = componentMetas.find((m) => m.name.toLowerCase() === slug.replace(/-/g, ""));
  const docs = componentDocs[slug];

  if (item.status === "planned" || !meta || !docs) {
    return (
      <>
        <PageHeader title={`${item.name} ${item.zh}`} description="待开发 · Phase 2" actions={<HeaderActions slug={slug} figmaUrl={FIGMA_FILE} />} />
        <div className="rounded-3xl bg-background-secondary p-2">
          <div className="flex min-h-56 flex-col items-center justify-center gap-2 rounded-2xl preview-canvas p-10 text-center">
            <span className="typo-heading-18-500 text-foreground">这个组件会在 Phase 2 实现</span>
            <span className="typo-body-14-400 text-foreground-tertiary">对应 Figma 页面「{item.figmaPage}」</span>
          </div>
        </div>
      </>
    );
  }

  const Playground = docs.playground;
  return (
    <>
      <PageHeader title={`${meta.name} ${item.zh}`} description={meta.description} actions={<HeaderActions slug={slug} figmaUrl={meta.figma.url} />} />

      <H2 id="usage">用法</H2>
      {Playground ? <Playground /> : <CodeBlock code={`import { ${meta.name} } from "@domoai/ui";`} />}

      <H2 id="examples">示例</H2>
      {docs.examples.map((ex) => (
        <section key={ex.id} className="flex flex-col gap-3">
          <H3 id={ex.id}>{ex.title}</H3>
          {ex.description ? <P>{ex.description}</P> : null}
          <DemoBlock code={ex.code} center={ex.center ?? true} fullBleed={ex.fullBleed}>
            {ex.render()}
          </DemoBlock>
        </section>
      ))}

      {docs.compare.length ? (
        <>
          <H2 id="figma">Figma 对照</H2>
          <P>上方是 Figma 组件集原稿，下方是代码在浏览器中的真实渲染，位置一一对应；hover / focus 等状态为真实触发后截图。</P>
          {docs.compare.map((key) => {
            const c = compareData[key];
            if (!c) return null;
            const ok = c.pass === c.total;
            return (
              <section key={key} className="flex flex-col gap-3">
                <H3 id={`figma-${key}`} toc={c.title}>
                  {c.title}
                </H3>
                <span className={`typo-body-14-400 ${ok ? "text-accent-soft-foreground" : "text-warning-soft-foreground"}`}>
                  像素比对：{c.pass} / {c.total} 个变体差异在 2% 以内
                </span>
                <div className="flex flex-col gap-2 rounded-3xl bg-background-secondary p-2">
                  {[
                    { label: "Figma 原稿", src: c.figma },
                    { label: "代码渲染", src: c.code },
                  ].map((img) => (
                    <div key={img.label} className="flex flex-col gap-2 rounded-2xl bg-background p-4">
                      <span className="typo-body-12-400 text-foreground-tertiary">{img.label}</span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.src} alt={`${c.title} ${img.label}`} className="h-auto max-w-full self-start" />
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </>
      ) : null}

      <H2 id="guidelines">使用规范</H2>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {[
          { title: "推荐", items: meta.usage.do, tone: "text-accent-soft-foreground", mark: "✓" },
          { title: "避免", items: meta.usage.dont, tone: "text-danger-soft-foreground", mark: "✕" },
        ].map((g) => (
          <div key={g.title} className="flex flex-col gap-3 rounded-2xl bg-background-secondary p-5">
            <span className={`typo-body-14-500 ${g.tone}`}>{g.title}</span>
            {g.items.map((t) => (
              <div key={t} className="flex gap-2 typo-body-14-400 text-foreground-secondary">
                <span className={g.tone}>{g.mark}</span>
                <span>{t}</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      <H2 id="api">API 参考</H2>
      <H3 id="api-props" toc={meta.name}>
        {meta.name}
      </H3>
      <Table
        head={["属性", "类型", "默认值", "描述", "Figma 属性"]}
        rows={meta.props.map((p) => [
          <span key="n" className="whitespace-nowrap typo-code-12-500 text-foreground">{p.name}</span>,
          <span key="t" className="block max-w-80 typo-code-12-400 text-extended-blue-soft-foreground">{p.type}</span>,
          p.default ? <Code key="d">{p.default}</Code> : <span key="d" className="text-foreground-muted">—</span>,
          <span key="desc" className="block min-w-48">{p.description}</span>,
          <span key="f" className="typo-code-12-400 text-foreground-tertiary">{p.figmaProp ?? "—"}</span>,
        ])}
      />
    </>
  );
}
