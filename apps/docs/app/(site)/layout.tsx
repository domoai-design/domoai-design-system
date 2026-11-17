import type { ReactNode } from "react";
import { Sidebar } from "../../site/sidebar";
import { Toc } from "../../site/toc";
import { TopBar } from "../../site/topbar";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <TopBar />
      <div className="mx-auto flex max-w-[1600px]">
        <Sidebar />
        <main className="flex min-w-0 flex-1 flex-col gap-6 px-6 py-10 md:px-12">{children}</main>
        <Toc />
      </div>
    </>
  );
}
