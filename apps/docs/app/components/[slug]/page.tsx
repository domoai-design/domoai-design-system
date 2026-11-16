import { componentMetas } from "@domoai/ui/meta";
import { notFound } from "next/navigation";
import { Demo } from "./demo";
import { Nav } from "../../nav";

export function generateStaticParams() {
  return componentMetas.map((m) => ({ slug: m.name.toLowerCase() }));
}

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const meta = componentMetas.find((m) => m.name.toLowerCase() === slug);
  if (!meta) notFound();
  return (
    <div className="flex">
      <Nav />
      <main className="flex min-w-0 flex-1 flex-col gap-10 px-12 py-10">
        <header className="flex flex-col gap-2">
          <h1 className="typo-heading-32-700">{meta.name}</h1>
          <p className="typo-body-16-400 text-foreground-secondary">{meta.description}</p>
          <a href={meta.figma.url} target="_blank" rel="noreferrer" className="typo-body-14-400 text-link hover:text-link-hover">
            Figma：{meta.figma.page} / {meta.figma.nodeId} ↗
          </a>
        </header>

        <section className="flex flex-col gap-4">
          <h2 className="typo-heading-20-500">示例</h2>
          <div className="overflow-x-auto rounded-xl border border-border-secondary bg-background-secondary p-6">
            <Demo slug={slug} />
          </div>
        </section>

        <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <h2 className="typo-heading-20-500">何时使用</h2>
            {meta.usage.do.map((t) => (
              <p key={t} className="typo-body-14-400 text-foreground-secondary">✓ {t}</p>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <h2 className="typo-heading-20-500">不要这样做</h2>
            {meta.usage.dont.map((t) => (
              <p key={t} className="typo-body-14-400 text-foreground-secondary">✕ {t}</p>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="typo-heading-20-500">Props</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="typo-body-12-500 text-foreground-tertiary">
                  <th className="py-2 pe-4">Prop</th>
                  <th className="py-2 pe-4">类型</th>
                  <th className="py-2 pe-4">默认</th>
                  <th className="py-2 pe-4">说明</th>
                  <th className="py-2">Figma</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-secondary">
                {meta.props.map((p) => (
                  <tr key={p.name} className="align-top typo-body-14-400">
                    <td className="py-2 pe-4 typo-code-12-500 text-foreground">{p.name}</td>
                    <td className="py-2 pe-4 typo-code-12-400 text-foreground-secondary">{p.type}</td>
                    <td className="py-2 pe-4 typo-code-12-400 text-foreground-tertiary">{p.default ?? "—"}</td>
                    <td className="py-2 pe-4 text-foreground-secondary">{p.description}</td>
                    <td className="py-2 typo-code-12-400 text-foreground-tertiary">{p.figmaProp ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="typo-heading-20-500">代码</h2>
          {meta.examples.map((e) => (
            <div key={e.title} className="flex flex-col gap-2">
              <span className="typo-body-14-500 text-foreground-secondary">{e.title}</span>
              <pre className="overflow-x-auto rounded-lg bg-surface p-4 typo-code-12-400 text-foreground">{e.code}</pre>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
