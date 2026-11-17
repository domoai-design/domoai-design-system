"use client";

import { CloseSmallLineIcon, MenuLineIcon } from "@domoai/icons";
import { DomoAILogo } from "@domoai/icons/brand";
import { Button } from "@domoai/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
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

function NavLink({ href, label, sub, muted, badge }: { href: string; label: string; sub?: string; muted?: boolean; badge?: string }) {
  const active = usePathname() === href;
  return (
    <Link
      href={href}
      className={`flex h-8 items-center justify-between gap-2 rounded-lg px-2 typo-body-14-400 transition-colors ${
        active ? "bg-default text-foreground" : muted ? "text-foreground-muted hover:text-foreground-secondary" : "text-foreground-secondary hover:text-foreground"
      }`}
    >
      <span className="truncate">
        {label}
        {sub ? <span className={active ? "text-foreground-secondary" : ""}> {sub}</span> : null}
      </span>
      {badge ? <span className="shrink-0 typo-body-10-400 text-foreground-muted">{badge}</span> : null}
    </Link>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="px-2 pb-1 typo-body-12-400 text-foreground-tertiary">{title}</div>
      {children}
    </div>
  );
}

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-2 whitespace-nowrap px-2" aria-label="DomoAI Design System 首页">
      <DomoAILogo variant="full" height={24} className="shrink-0" />
      <span className="mt-0.5 typo-body-12-400 text-foreground-tertiary">DS V3.0</span>
    </Link>
  );
}

function NavContent() {
  return (
    <div className="flex flex-col gap-6">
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
            <NavLink
              key={item.slug}
              href={`/components/${item.slug}`}
              label={item.name}
              sub={item.zh}
              muted={item.status === "planned"}
              badge={item.status === "planned" ? "待开发" : undefined}
            />
          ))}
        </Section>
      ))}
    </div>
  );
}

/** 桌面端：固定在左侧；移动端：顶部条 + 抽屉式目录。 */
export function Sidebar() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  return (
    <>
      <aside className="scrollbar-subtle sticky top-0 hidden h-dvh w-56 shrink-0 xl:w-64 flex-col gap-6 overflow-y-auto px-3 pt-6 pb-10 md:flex">
        <Brand />
        <NavContent />
      </aside>

      <div className="sticky top-0 z-40 flex h-14 items-center justify-between bg-background px-4 md:hidden">
        <Brand />
        <Button variant="ghost" size="sm" isIconOnly aria-label="打开目录" onPress={() => setOpen(true)}>
          <MenuLineIcon />
        </Button>
      </div>
      {open ? (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="scrollbar-subtle flex h-full w-72 flex-col gap-6 overflow-y-auto bg-background-secondary px-3 pt-4 pb-10">
            <div className="flex items-center justify-between">
              <Brand />
              <Button variant="ghost" size="sm" isIconOnly aria-label="关闭目录" onPress={() => setOpen(false)}>
                <CloseSmallLineIcon />
              </Button>
            </div>
            <NavContent />
          </div>
          <button type="button" aria-label="关闭目录" className="flex-1 bg-backdrop" onClick={() => setOpen(false)} />
        </div>
      ) : null}
    </>
  );
}
