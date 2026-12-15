"use client";

import * as Icons from "@domoai/icons";
import { DomoAILogo } from "@domoai/icons/brand";
import { iconKeywords } from "@domoai/icons/keywords";
import { Input } from "@domoai/ui";
import { useMemo, useState, type ComponentType } from "react";
import { withBase } from "../../../../lib/base-path";
import { Code, H2, P, PageHeader } from "../../../../site/prose";

type IconComp = ComponentType<{ size?: number }>;
const ALL = Object.entries(Icons).filter(([n]) => n.endsWith("Icon")) as [string, IconComp][];

/**
 * Logo 用法（Figma Brand Style Guide 8195:93681 的 Logo 区：浅色 / 深色 / 彩色背景 / 独立图标）。
 * 彩色背景是 Figma 里的绿色渐变图（8197:6146，图片 + 噪点，按 2 倍导出）。
 */
const LOGO_USAGES: { label: string; variant: "black" | "white" | "icon"; bg: string; image?: string }[] = [
  { label: "浅色背景", variant: "black", bg: "bg-foreground" },
  { label: "深色背景", variant: "white", bg: "bg-background" },
  { label: "彩色背景", variant: "black", bg: "bg-accent bg-cover bg-center", image: "/visual/brand/logo-bg-colored.jpg" },
  { label: "独立图标", variant: "icon", bg: "preview-canvas" },
];

function IconCell({ name, Icon }: { name: string; Icon: IconComp }) {
  const [copied, setCopied] = useState(false);
  const kw = iconKeywords[name.replace(/Icon$/, "")];
  return (
    <button
      type="button"
      title={kw ? `${kw.zh.join("、")}\n${kw.en.join(", ")}` : name}
      onClick={async () => {
        await navigator.clipboard?.writeText(name);
        setCopied(true);
        setTimeout(() => setCopied(false), 1200);
      }}
      className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl bg-background-secondary px-2 py-4 text-foreground transition-colors docs-card-hover"
    >
      <Icon size={24} />
      <span className="w-full truncate text-center typo-body-10-400 text-foreground-tertiary">{copied ? "已复制 ✓" : name.replace(/Icon$/, "")}</span>
      {kw ? <span className="w-full truncate text-center typo-body-10-400 text-foreground-tertiary">{kw.zh.slice(0, 2).join("、")}</span> : null}
    </button>
  );
}

export function IconsDoc() {
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return ALL;
    return ALL.filter(([name]) => {
      const kw = iconKeywords[name.replace(/Icon$/, "")];
      return name.toLowerCase().includes(s) || (kw && [...kw.zh, ...kw.en].some((k) => k.toLowerCase().includes(s)));
    });
  }, [q]);

  return (
    <>
      <PageHeader title="图标" description={`从 Figma Icons 页导出的 ${ALL.length} 个图标，颜色跟随文字颜色（text-*），尺寸用 size 属性。`}>
        <P>
          用法：<Code>{'import { CubeLineIcon } from "@domoai/icons"'}</Code>。命名 XxxLine 为线性、XxxFill 为面性。点击图标复制组件名，鼠标悬停查看全部关键词。
        </P>
      </PageHeader>

      <H2 id="brand">品牌 Logo</H2>
      <P>
        Figma：Brand 页 / Logo（用法见 Brand Style Guide）。按背景选版本：深色背景 <Code>{'<DomoAILogo variant="white" />'}</Code>，浅色或彩色背景{" "}
        <Code>{'<DomoAILogo variant="black" />'}</Code>，只放头像时 <Code>{'<DomoAILogo variant="icon" />'}</Code>。
      </P>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {LOGO_USAGES.map((u) => (
          <div key={u.label} className="flex flex-col items-center gap-4 rounded-3xl bg-background-secondary p-2">
            <div
              className={`flex h-40 w-full items-center justify-center rounded-2xl ${u.bg}`}
              style={u.image ? { backgroundImage: `url(${withBase(u.image)})` } : undefined}
            >
              <DomoAILogo variant={u.variant} height={u.variant === "icon" ? 48 : 40} />
            </div>
            <span className="pb-2 typo-code-12-400 text-foreground-tertiary">
              {u.label} · variant=&quot;{u.variant}&quot;
            </span>
          </div>
        ))}
      </div>

      <H2 id="all">全部图标</H2>
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <Input aria-label="搜索图标" variant="filled" placeholder="搜索：中文、英文或组件名，如 删除 / trash / Upload" value={q} onChange={setQ} className="w-full md:max-w-md" />
        <span className="typo-body-12-400 text-foreground-tertiary">
          {list.length} / {ALL.length} 个
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2 md:grid-cols-6">
        {list.map(([name, Icon]) => (
          <IconCell key={name} name={name} Icon={Icon} />
        ))}
      </div>
      {list.length === 0 ? <P>没有找到匹配的图标，换个叫法试试。</P> : null}
    </>
  );
}
