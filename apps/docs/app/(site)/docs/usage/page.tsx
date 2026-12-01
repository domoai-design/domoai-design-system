import { Link } from "@domoai/ui";
import { installRequirements, installSteps, PACKAGES_VERSION, RELEASES_URL, upgradeText } from "../../../../lib/install";
import { CodeBlock } from "../../../../site/demo-block";
import { Code, H2, P, PageHeader } from "../../../../site/prose";

export default function UsagePage() {
  return (
    <>
      <PageHeader title="安装与使用" description={`在其他项目里接入 DomoAI Design System（当前版本 v${PACKAGES_VERSION}）。${installRequirements}`} />
      {/* 亲密性：标题 → 说明 8px、说明 → 代码 16px；步骤之间 52px（页面 gap 20 + 标题上边距 32） */}
      {installSteps.map((s, i) => (
        <section key={s.id} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <H2 id={s.id}>{`${i + 1}. ${s.title}`}</H2>
            <P>{s.text}</P>
          </div>
          <CodeBlock code={s.code} />
        </section>
      ))}
      <section className="flex flex-col gap-2">
        <H2 id="upgrade">升级</H2>
        <P>
          新版本发布在{" "}
          <Link color="blue" href={RELEASES_URL} target="_blank">
            GitHub Releases
          </Link>
          。{upgradeText}
        </P>
      </section>
      <section className="flex flex-col gap-2">
        <H2 id="ai">让 AI 按规范写页面</H2>
        <P>
          把「AI 使用规范」页里的提示词发给 Claude、Cursor 等工具，AI 会先读 <Code>/llms-full.txt</Code>（规则、组件、Token、图标和本页的接入步骤），再写页面。
        </P>
      </section>
    </>
  );
}
