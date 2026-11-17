import type { ReactNode } from "react";
import { Sidebar } from "../../site/sidebar";
import { Toc } from "../../site/toc";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-[1520px] flex-col md:flex-row">
      <Sidebar />
      <main className="flex min-w-0 flex-1 flex-col gap-5 px-5 pt-8 pb-24 md:px-12 md:pt-16">{children}</main>
      <Toc />
    </div>
  );
}
