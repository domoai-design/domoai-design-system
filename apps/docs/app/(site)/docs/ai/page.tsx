import { Code, H2, P, PageHeader, Table } from "../../../../site/prose";

export default function AiPage() {
  return (
    <>
      <PageHeader title="AI 使用规范" description="让 Claude Code / Cursor 等 AI 写页面时遵守设计系统。规则写在仓库根目录的 AGENTS.md，AI 打开项目时会自动读取。" />
      <H2 id="read-first">AI 写页面前会先读</H2>
      <Table
        head={["文件", "内容"]}
        rows={[
          [<Code key="1">packages/ui/COMPONENTS.md</Code>, "有哪些组件、属性怎么传、什么时候用"],
          [<Code key="2">packages/tokens/TOKENS.md</Code>, "颜色、文字、圆角、间距、断点对应的类名"],
          [<Code key="3">packages/icons/ICONS.md</Code>, "可用图标"],
        ]}
      />
      <H2 id="rules">硬性规则</H2>
      <Table
        head={["要做", "不要做"]}
        rows={[
          ["组件从 @domoai/ui 引入", "直接引入 HeroUI"],
          ["颜色用语义类（bg-surface、text-foreground-secondary）", "写死颜色、用 Tailwind 默认色板"],
          ["文字用 typo-*（typo-body-14-500）", "拆开写字号和字重"],
          ["响应式只用 md:（tablet）和 xl:（desktop）", "sm:、lg:、2xl:"],
          ["设计系统里没有的东西，先组合现有组件，再考虑新增组件", "在页面里手写一个新样式"],
        ]}
      />
      <H2 id="check">自动检查</H2>
      <P>
        工程师运行 <Code>pnpm lint</Code> 时，会自动检查页面代码有没有违反上面的规则，并指出具体位置。
      </P>
    </>
  );
}
