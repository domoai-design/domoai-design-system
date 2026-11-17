import Link from "next/link";
import { FIGMA_FILE } from "@domoai/ui/meta";

export function TopBar() {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border-tertiary bg-background/80 px-6 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <Link href="/" className="whitespace-nowrap typo-heading-18-700 text-foreground">
          <span className="md:hidden">DomoAI DS</span>
          <span className="hidden md:inline">DomoAI Design System</span>
        </Link>
        <span className="rounded-sm bg-accent-soft px-1.5 typo-body-12-500 text-accent-soft-foreground">V3.0</span>
      </div>
      <nav className="flex items-center gap-4 whitespace-nowrap typo-body-14-400 text-foreground-secondary md:gap-6">
        <Link href="/components" className="hover:text-foreground">
          组件
        </Link>
        <Link href="/foundations/colors" className="hover:text-foreground">
          基础规范
        </Link>
        <a href={FIGMA_FILE} target="_blank" rel="noreferrer" className="hover:text-foreground">
          Figma ↗
        </a>
      </nav>
    </header>
  );
}
