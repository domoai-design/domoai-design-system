import * as Icons from "@domoai/icons";
import { Code, H2, P, PageHeader } from "../../../../site/prose";

export default function IconsPage() {
  const entries = Object.entries(Icons).filter(([name]) => name.endsWith("Icon")) as [string, (p: { size?: number }) => React.ReactNode][];
  return (
    <>
      <PageHeader title="图标" description="从 Figma Icons 页导出的图标，颜色跟随文字颜色（text-*），尺寸用 size 属性。">
        <P>
          用法：<Code>{'import { CubeLineIcon } from "@domoai/icons"'}</Code>。目前已导出 {entries.length} 个样板用图标，其余 352 个在 Phase 2 批量导出。
        </P>
      </PageHeader>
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
