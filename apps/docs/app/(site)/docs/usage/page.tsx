import { CodeBlock } from "../../../../site/demo-block";
import { Code, H2, P, PageHeader } from "../../../../site/prose";

export default function UsagePage() {
  return (
    <>
      <PageHeader title="安装与使用" description="在 DomoAI 的 Next.js 项目中接入设计系统（给工程师看）。" />
      <H2 id="css">1. 引入样式</H2>
      <P>在 app/globals.css 中只需要一行：</P>
      <div className="overflow-hidden rounded-xl border border-border-secondary"><CodeBlock code={'@import "@domoai/ui/styles.css";'} /></div>
      <H2 id="fonts">2. 加载字体</H2>
      <div className="overflow-hidden rounded-xl border border-border-secondary">
        <CodeBlock
          code={`import { Host_Grotesk, Instrument_Serif, Roboto_Mono } from "next/font/google";

const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-sans-loaded" });
const display = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-display-loaded" });
const mono = Roboto_Mono({ subsets: ["latin"], variable: "--font-mono-loaded" });

// <html className={\`dark \${sans.variable} \${display.variable} \${mono.variable}\`} data-theme="dark">`}
        />
      </div>
      <H2 id="config">3. Next.js 配置</H2>
      <div className="overflow-hidden rounded-xl border border-border-secondary">
        <CodeBlock code={`// next.config.ts\nexport default { transpilePackages: ["@domoai/ui", "@domoai/icons", "@domoai/tokens"] };`} />
      </div>
      <H2 id="use">4. 使用组件</H2>
      <div className="overflow-hidden rounded-xl border border-border-secondary">
        <CodeBlock code={`import { Button } from "@domoai/ui";\nimport { CubeLineIcon } from "@domoai/icons";\n\n<Button variant="primary" startIcon={<CubeLineIcon />}>Generate</Button>`} />
      </div>
      <P>
        组件只从 <Code>@domoai/ui</Code> 引入，不要直接引入 HeroUI。
      </P>
    </>
  );
}
