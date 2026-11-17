"use client";

import { palette, SCALE, semanticTokens } from "@domoai/tokens";
import { useState } from "react";
import { Code, H2, H3, P, PageHeader } from "../../../../site/prose";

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

function Swatch({ css, figma, refName, description }: { css: string; figma: string; refName: string; description?: string }) {
  const [copied, setCopied] = useState(false);
  const name = css.slice(2);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard?.writeText(name);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
      className="flex cursor-pointer flex-col gap-2 rounded-lg p-1 text-left hover:bg-surface-muted"
      title="点击复制类名"
    >
      {/* 色块用 CSS 变量渲染（文档演示用途） */}
      <div className="h-16 w-full rounded-md border border-border-secondary" style={{ background: `var(${css})` }} />
      <span className="typo-code-12-500 text-foreground">{copied ? "已复制 ✓" : name}</span>
      <span className="typo-body-10-400 text-foreground-tertiary">Figma：{figma}</span>
      <span className="typo-body-10-400 text-foreground-muted">→ {refName}</span>
      {description ? <span className="typo-body-10-400 text-foreground-tertiary">{description}</span> : null}
    </button>
  );
}

export function ColorsDoc() {
  return (
    <>
      <PageHeader title="颜色" description="只有深色主题。页面中只使用语义颜色；点击色块可复制类名，配合 bg- / text- / border- 前缀使用。">
        <P>
          例如 <Code>bg-surface</Code>、<Code>text-foreground-secondary</Code>、<Code>border-border</Code>。Tailwind 默认色板（如 bg-blue-500）已移除。 {/* design-lint-ignore 说明文字中提到被禁用的类名 */}
        </P>
      </PageHeader>
      <H2 id="semantic">语义颜色</H2>
      {GROUPS.map((g) => (
        <section key={g.id} className="flex flex-col gap-3">
          <H3 id={g.id}>{g.title}</H3>
          {g.desc ? <P>{g.desc}</P> : null}
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
            {semanticTokens
              .filter((t) => g.prefix.some((p) => t.figma.startsWith(p)))
              .map((t) => (
                <Swatch key={t.css} css={t.css} figma={t.figma} refName={t.ref} description={t.description} />
              ))}
          </div>
        </section>
      ))}
      <H2 id="palette">原子色板（仅供查阅）</H2>
      <P>语义颜色引用的底层色值。页面代码禁止直接使用。</P>
      <div className="flex flex-col gap-3">
        {Object.entries(palette).map(([name, values]) => (
          <div key={name} className="flex items-center gap-3">
            <span className="w-16 shrink-0 typo-code-12-400 text-foreground-tertiary">{name}</span>
            <div className="grid flex-1 grid-cols-11 gap-1">
              {values.map((v, i) => (
                <div key={v + i} className="flex flex-col gap-1">
                  <div className="h-10 rounded-sm" style={{ background: `var(--primitive-color-${name}-${SCALE[i]})` /* design-lint-ignore 色板展示 */ }} />
                  <span className="typo-body-10-400 text-foreground-muted">{SCALE[i]}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
