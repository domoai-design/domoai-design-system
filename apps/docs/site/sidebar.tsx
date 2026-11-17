"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { catalog } from "../lib/catalog";

const guides = [
  { href: "/", label: "介绍" },
  { href: "/docs/usage", label: "安装与使用" },
  { href: "/docs/ai", label: "AI 使用规范" },
  { href: "/components", label: "组件总览" },
];
const foundations = [
  { href: "/foundations/colors", label: "颜色" },
  { href: "/foundations/typography", label: "文字" },
  { href: "/foundations/layout", label: "圆角 · 阴影 · 间距" },
  { href: "/foundations/icons", label: "图标" },
];

function NavLink({ href, label, muted, badge }: { href: string; label: string; muted?: boolean; badge?: string }) {
  const active = usePathname() === href;
  return (
    <Link
      href={href}
      className={`flex items-center justify-between rounded-md px-3 py-1.5 typo-body-14-400 ${
        active ? "bg-default text-foreground" : muted ? "text-foreground-muted hover:text-foreground-tertiary" : "text-foreground-secondary hover:text-foreground"
      }`}
    >
      {label}
      {badge ? <span className="typo-body-10-500 text-foreground-muted">{badge}</span> : null}
    </Link>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="px-3 pb-1 typo-body-12-500 text-foreground-tertiary">{title}</div>
      {children}
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="sticky top-14 hidden h-[calc(100dvh-56px)] w-64 shrink-0 flex-col gap-6 overflow-y-auto border-r border-border-tertiary px-3 py-6 md:flex">
      <Section title="快速开始">
        {guides.map((g) => (
          <NavLink key={g.href} {...g} />
        ))}
      </Section>
      <Section title="基础规范">
        {foundations.map((g) => (
          <NavLink key={g.href} {...g} />
        ))}
      </Section>
      {catalog.map((cat) => (
        <Section key={cat.title} title={cat.title}>
          {cat.items.map((item) => (
            <NavLink key={item.slug} href={`/components/${item.slug}`} label={item.name} muted={item.status === "planned"} badge={item.status === "planned" ? "待开发" : undefined} />
          ))}
        </Section>
      ))}
    </aside>
  );
}
