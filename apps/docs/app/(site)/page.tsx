import Link from "next/link";
import { primitiveTokens, semanticTokens, semanticValueTokens } from "@domoai/tokens";
import { fixtures } from "@domoai/visual-tests/fixtures";
import { allItems } from "../../lib/catalog";
import { CURRENT_RELEASE, versionLabel } from "../../lib/releases";
import { H2, P, PageHeader } from "../../site/prose";

export default function Home() {
  return (
    <>
      <PageHeader title="DomoAI Design System" description={`DomoAI Design System ${versionLabel(CURRENT_RELEASE.version)} 的代码实现。这里的代码是唯一事实来源：页面开发（人工或 AI）只使用这里的组件和 Token。`} />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          { k: "基础组件", v: `${allItems.length}`, d: "全部基于 HeroUI v3 定制，属性与 Figma 组件一致" },
          { k: "设计 Token", v: `${primitiveTokens().length} + ${semanticTokens.length + semanticValueTokens.length}`, d: "原子 Token + 语义 Token，与 Figma 变量 1:1" },
          { k: "Figma 像素比对", v: `${fixtures.reduce((n, f) => n + f.cells.length, 0)}`, d: "逐个变体与 Figma 截图比对（pnpm test:visual）" },
        ].map((s) => (
          <div key={s.k} className="flex flex-col gap-1 rounded-2xl bg-background-secondary p-5">
            <span className="typo-body-12-500 text-foreground-tertiary">{s.k}</span>
            <span className="typo-heading-32-700 text-foreground">{s.v}</span>
            <span className="typo-body-12-400 text-foreground-tertiary">{s.d}</span>
          </div>
        ))}
      </div>
      <H2 id="how-to-check">怎么检查</H2>
      <P>1. 打开「组件总览」，逐个点进组件页面。每个组件页都有可交互的示例、Figma 原稿与代码渲染的对照图，以及属性说明。</P>
      <P>2. 打开「基础规范」，检查颜色、文字、圆角、阴影、图标是否与 Figma 一致。</P>
      <H2 id="start">从这里开始</H2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {[
          { href: "/components", t: "组件总览", d: "全部组件及预览" },
          { href: "/foundations/colors", t: "颜色", d: "语义颜色与原子色板" },
          { href: "/foundations/typography", t: "文字", d: "48 个文字样式" },
          { href: "/docs/ai", t: "AI 使用规范", d: "让 AI 写页面时遵守的规则" },
        ].map((c) => (
          <Link key={c.href} href={c.href} className="flex flex-col gap-1 rounded-2xl bg-background-secondary p-5 transition-colors docs-card-hover">
            <span className="typo-heading-18-500 text-foreground">{c.t}</span>
            <span className="typo-body-14-400 text-foreground-tertiary">{c.d}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
