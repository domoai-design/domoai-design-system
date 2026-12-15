"use client";

import { CloseSmallLineIcon, MenuLineIcon } from "@domoai/icons";
import { DomoAILogo } from "@domoai/icons/brand";
import { Button } from "@domoai/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { catalog } from "../lib/catalog";
import { VersionSwitcher } from "./version";

const guides = [
  { href: "/", label: "介绍" },
  { href: "/docs/usage", label: "安装与使用" },
  { href: "/docs/ai", label: "AI 使用规范" },
  { href: "/components", label: "组件总览" },
  { href: "/docs/changelog", label: "更新日志" },
];
const foundations = [
  { href: "/foundations/colors", label: "颜色" },
  { href: "/foundations/typography", label: "文字" },
  { href: "/foundations/layout", label: "圆角 · 阴影 · 间距" },
  { href: "/foundations/motion", label: "动效" },
  { href: "/foundations/icons", label: "图标" },
];

function NavLink({ href, label, sub }: { href: string; label: string; sub?: string }) {
  // 线上静态站（trailingSlash）的路径带结尾斜杠（/foundations/colors/），比较前去掉
  const pathname = usePathname().replace(/(.)\/$/, "$1");
  const active = pathname === href;
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex h-8 items-center justify-between gap-2 rounded-lg px-2 typo-body-14-400 transition-colors ${
        active ? "bg-default text-foreground" : "text-foreground-secondary hover:text-foreground"
      }`}
    >
      <span className="truncate">
        {label}
        {sub ? <span className={active ? "text-foreground-secondary" : ""}> {sub}</span> : null}
      </span>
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

/** Logo + 版本按钮。notice：这个位置在哪种屏幕宽度下负责弹更新提示（抽屉里的不弹）。 */
function Brand({ notice }: { notice?: "desktop" | "mobile" }) {
  return (
    <div className="flex items-center whitespace-nowrap pl-2">
      <Link href="/" aria-label="DomoAI Design System 首页" className="flex shrink-0 items-center">
        <DomoAILogo variant="white" height={24} className="shrink-0" />
      </Link>
      <VersionSwitcher notice={notice} />
    </div>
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
        <Brand notice="desktop" />
        <NavContent />
      </aside>

      <div className="sticky top-0 z-40 flex h-14 items-center justify-between bg-background px-4 md:hidden">
        <Brand notice="mobile" />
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
