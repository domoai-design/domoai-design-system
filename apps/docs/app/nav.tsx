import { componentMetas } from "@domoai/ui/meta";
import Link from "next/link";

export function Nav() {
  return (
    <nav className="sticky top-0 flex h-dvh w-60 shrink-0 flex-col gap-6 overflow-y-auto border-r border-border-secondary px-5 py-8">
      <Link href="/" className="typo-heading-18-700 text-foreground">
        DomoAI DS
      </Link>
      <div className="flex flex-col gap-1">
        <span className="typo-body-12-500 text-foreground-tertiary">Foundations</span>
        <Link href="/tokens" className="typo-body-14-400 text-foreground-secondary hover:text-foreground">
          Tokens
        </Link>
      </div>
      <div className="flex flex-col gap-1">
        <span className="typo-body-12-500 text-foreground-tertiary">Components</span>
        {componentMetas.map((m) => (
          <Link key={m.name} href={`/components/${m.name.toLowerCase()}`} className="typo-body-14-400 text-foreground-secondary hover:text-foreground">
            {m.name}
          </Link>
        ))}
      </div>
    </nav>
  );
}
