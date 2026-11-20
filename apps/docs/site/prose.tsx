import type { ReactNode } from "react";

/** 页面标题区：标题 + 副标题，右侧可放操作按钮（Figma、上一个 / 下一个）。 */
export function PageHeader({ title, description, actions, children }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; children?: ReactNode }) {
  return (
    <header className="flex flex-col gap-3 pb-2">
      <div className="flex flex-col-reverse gap-4 md:flex-row md:items-start md:justify-between">
        <h1 className="typo-heading-36-700 text-foreground">{title}</h1>
        {actions ? <div className="flex shrink-0 items-center gap-2">{actions}</div> : null}
      </div>
      {description ? <p className="typo-body-16-400 text-foreground-tertiary">{description}</p> : null}
      {children}
    </header>
  );
}

/** 二级标题；toc 传入时用于右侧目录的显示文字。 */
export function H2({ id, children, toc }: { id: string; children: ReactNode; toc?: string }) {
  return (
    <h2 id={id} data-toc-label={toc} className="mt-8 scroll-mt-20 typo-heading-24-500 text-foreground">
      {children}
    </h2>
  );
}

export function H3({ id, children, toc }: { id: string; children: ReactNode; toc?: string }) {
  return (
    <h3 id={id} data-toc-label={toc} className="mt-4 scroll-mt-20 typo-heading-18-500 text-foreground">
      {children}
    </h3>
  );
}

export function P({ children }: { children: ReactNode }) {
  return <p className="typo-body-14-400 text-foreground-secondary">{children}</p>;
}

export function Code({ children }: { children: ReactNode }) {
  return <code className="rounded-sm bg-default px-1.5 py-0.5 typo-code-12-400 text-foreground">{children}</code>;
}

/** 外层卡片：深灰底 + 8px 内边距，内部放黑色预览区或表格（与示例卡片同一层级风格）。 */
export function Card({ children }: { children: ReactNode }) {
  return <div className="rounded-3xl bg-background-secondary p-2">{children}</div>;
}

export function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div tabIndex={0} role="region" aria-label="表格" className="scrollbar-subtle overflow-x-auto rounded-sm outline-none focus-visible:focus-ring">
      <table className="w-full min-w-[640px] text-left">
        <thead>
          <tr className="border-b border-border-secondary">
            {head.map((h) => (
              <th key={h} className="px-3 py-3 typo-body-12-400 text-foreground-tertiary first:ps-0">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border-tertiary">
          {rows.map((r, i) => (
            <tr key={i} className="align-top">
              {r.map((c, j) => (
                <td key={j} className="px-3 py-3.5 typo-body-14-400 text-foreground-secondary first:ps-0">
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
