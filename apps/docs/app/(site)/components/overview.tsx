"use client";

import Link from "next/link";
import { componentDocs } from "../../../demos";
import { catalog, allItems } from "../../../lib/catalog";
import { H2, PageHeader } from "../../../site/prose";

export function ComponentsOverview() {
  return (
    <>
      <PageHeader title="组件" description={`DomoAI 基础组件，基于 HeroUI v3 定制，共 ${allItems.length} 个，均已通过 Figma 像素比对。`} />
      {catalog.map((cat) => (
        <section key={cat.title} className="flex flex-col gap-4">
          <H2 id={`cat-${cat.title}`}>{cat.title}</H2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {cat.items.map((item) => {
              const Preview = componentDocs[item.slug]?.preview;
              return (
                <Link
                  key={item.slug}
                  href={`/components/${item.slug}`}
                  className="group flex flex-col rounded-3xl bg-background-secondary p-2 transition-colors docs-card-hover"
                >
                  <div className="pointer-events-none flex h-40 items-center justify-center rounded-2xl preview-canvas p-4">
                    {Preview ? <Preview /> : null}
                  </div>
                  <div className="flex items-center justify-between px-3 pt-3 pb-2">
                    <div className="flex flex-col">
                      <span className="typo-body-16-500 text-foreground">{item.name}</span>
                      <span className="typo-body-12-400 text-foreground-tertiary">{item.zh}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </>
  );
}
