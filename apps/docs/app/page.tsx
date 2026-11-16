import { componentMetas } from "@domoai/ui/meta";
import Link from "next/link";
import { Nav } from "./nav";

export default function Home() {
  return (
    <div className="flex">
      <Nav />
      <main className="flex max-w-4xl flex-col gap-8 px-12 py-10">
        <header className="flex flex-col gap-3">
          <h1 className="typo-display-56 text-foreground">DomoAI Design System</h1>
          <p className="typo-body-16-400 text-foreground-secondary">
            V3.0 的代码实现，也是唯一事实来源。页面只从 <code className="typo-code-14-400">@domoai/ui</code> /{" "}
            <code className="typo-code-14-400">@domoai/icons</code> 引用组件，样式只用设计 Token。
          </p>
        </header>
        <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Link href="/tokens" className="rounded-xl bg-surface p-5 hover:bg-surface-secondary">
            <div className="typo-heading-18-500 text-foreground">Tokens</div>
            <div className="mt-1 typo-body-14-400 text-foreground-tertiary">颜色、文字样式、圆角、阴影、断点</div>
          </Link>
          {componentMetas.map((m) => (
            <Link key={m.name} href={`/components/${m.name.toLowerCase()}`} className="rounded-xl bg-surface p-5 hover:bg-surface-secondary">
              <div className="typo-heading-18-500 text-foreground">{m.name}</div>
              <div className="mt-1 typo-body-14-400 text-foreground-tertiary">{m.description}</div>
            </Link>
          ))}
        </section>
      </main>
    </div>
  );
}
