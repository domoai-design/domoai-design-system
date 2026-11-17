import * as Icons from "@domoai/icons";
import { DomoAILogo } from "@domoai/icons/brand";
import { Code, H2, P, PageHeader } from "../../../../site/prose";

export default function IconsPage() {
  const entries = Object.entries(Icons).filter(([name]) => name.endsWith("Icon")) as [string, (p: { size?: number }) => React.ReactNode][];
  return (
    <>
      <PageHeader title="图标" description="从 Figma Icons 页导出的图标，颜色跟随文字颜色（text-*），尺寸用 size 属性。">
        <P>
          用法：<Code>{'import { CubeLineIcon } from "@domoai/icons"'}</Code>。Figma 图标库共 352 个，目前已导出 {entries.length} 个样板用图标，其余 {352 - entries.length} 个在 Phase 2 批量导出。
        </P>
      </PageHeader>
      <H2 id="brand">品牌 Logo</H2>
      <P>
        Figma：Brand 页 / Logo。用法：<Code>{'<DomoAILogo variant="full" />'}</Code>（头像 + 字样）或 <Code>{'<DomoAILogo variant="icon" />'}</Code>（仅头像）。
      </P>
      <div className="flex flex-wrap gap-3">
        {(["full", "icon"] as const).map((v) => (
          <div key={v} className="flex min-w-56 flex-col items-center gap-4 rounded-3xl bg-background-secondary p-2">
            <div className="flex h-32 w-full items-center justify-center rounded-2xl bg-background">
              <DomoAILogo variant={v} height={v === "full" ? 36 : 40} />
            </div>
            <span className="pb-2 typo-code-12-400 text-foreground-tertiary">variant=&quot;{v}&quot;</span>
          </div>
        ))}
      </div>
      <H2 id="all">全部图标</H2>
      <div className="grid grid-cols-3 gap-3 md:grid-cols-6">
        {entries.map(([name, Icon]) => (
          <div key={name} className="flex flex-col items-center gap-3 rounded-xl border border-border-secondary p-5 text-foreground">
            <Icon size={28} />
            <span className="typo-body-10-400 text-foreground-tertiary">{name}</span>
          </div>
        ))}
      </div>
    </>
  );
}
