import type { ReactNode } from "react";
import { Sidebar } from "../../site/sidebar";
import { Toc } from "../../site/toc";
import { OldVersionBanner, StagingBanner } from "../../site/version";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <StagingBanner />
      <OldVersionBanner />
      <div className="flex w-full flex-col md:flex-row">
        <Sidebar />
        <main className="min-w-0 flex-1 px-5 pt-8 pb-24 md:px-10 md:pt-16 xl:px-12">
          <div className="mx-auto flex w-full max-w-[860px] flex-col gap-5">{children}</div>
        </main>
        <Toc />
      </div>
    </>
  );
}
