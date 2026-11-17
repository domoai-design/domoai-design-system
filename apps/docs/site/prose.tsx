import type { ReactNode } from "react";

/** 页面排版基础件：标题带 id，供右侧「本页目录」使用。 */
export function PageHeader({ title, description, children }: { title: string; description?: ReactNode; children?: ReactNode }) {
  return (
    <header className="flex flex-col gap-3 pb-4">
      <h1 className="typo-heading-36-700 text-foreground">{title}</h1>
      {description ? <p className="typo-body-16-400 text-foreground-secondary">{description}</p> : null}
      {children}
    </header>
  );
}

export function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-20 pt-6 typo-heading-24-700 text-foreground">
      {children}
    </h2>
  );
}

export function H3({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h3 id={id} className="scroll-mt-20 pt-2 typo-heading-18-500 text-foreground">
      {children}
    </h3>
  );
}

export function P({ children }: { children: ReactNode }) {
  return <p className="typo-body-14-400 text-foreground-secondary">{children}</p>;
}

export function Code({ children }: { children: ReactNode }) {
  return <code className="rounded-xs bg-default px-1 typo-code-12-400 text-foreground">{children}</code>;
}

export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border-secondary">
      <table className="w-full text-left">
        <thead className="bg-background-secondary">
          <tr>
            {head.map((h) => (
              <th key={h} className="px-4 py-2.5 typo-body-12-500 text-foreground-tertiary">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border-tertiary">
          {rows.map((r, i) => (
            <tr key={i} className="align-top">
              {r.map((c, j) => (
                <td key={j} className="px-4 py-2.5 typo-body-14-400 text-foreground-secondary">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
