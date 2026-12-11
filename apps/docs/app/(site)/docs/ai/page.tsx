import { AiPrompt } from "../../../../site/ai-prompt";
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
          [<Code key="2">packages/tokens/TOKENS.md</Code>, "颜色、文字、圆角、间距、断点、动效对应的类名"],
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
          ["动效用预设：颜色变化 transition-colors，位移 duration-normal ease-enter，弹簧 motionSpring()", "duration-300、自定的曲线和弹簧参数"], // design-lint-ignore 说明文字中提到被禁用的类名
          ["设计系统里没有的东西，先组合现有组件，再考虑新增组件", "在页面里手写一个新样式"],
        ]}
      />
      <H2 id="external">其他项目里的 AI 怎么读</H2>
      <P>
        网站上有一组专门给 AI 读的说明文件（不需要登录，包含安装步骤、组件用法和规则）。在 Claude、Cursor 等工具里把下面这段话发给 AI，它就会先读说明再写页面。
      </P>
      <Table
        head={["地址", "内容"]}
        rows={[
          [<Code key="1">/llms.txt</Code>, "入口：简介、规则摘要和下面几份文件的链接"],
          [<Code key="2">/llms-full.txt</Code>, "安装 + 规则 + 组件 + Token + 图标，一个文件读完（推荐）"],
          [<Code key="6">/ai/install.md</Code>, "在项目里安装组件包、引入样式和字体"],
          [<Code key="3">/ai/components.md</Code>, "全部组件、属性、用法、示例代码"],
          [<Code key="4">/ai/tokens.md</Code>, "颜色、文字、圆角、间距等类名，以及与 Figma 变量的对照"],
          [<Code key="5">/ai/icons.md</Code>, "全部图标和中英文关键词"],
        ]}
      />
      <AiPrompt />
      <H2 id="check">自动检查</H2>
      <P>
        工程师运行 <Code>pnpm lint</Code> 时，会自动检查页面代码有没有违反上面的规则，并指出具体位置。
      </P>
    </>
  );
}
