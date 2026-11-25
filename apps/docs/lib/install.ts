/**
 * 业务项目接入步骤（单一来源）：文档站「安装与使用」页和给 AI 读的 /ai/install.md（scripts/build-llms.ts）共用。
 * 组件包发布在 GitHub Releases（scripts/pack-packages.ts + .github/workflows/release-packages.yml），版本号取 packages/ui/package.json。
 */
import ui from "../../../packages/ui/package.json" with { type: "json" };

export const PACKAGES_VERSION: string = ui.version;
export const PACKAGES_REPO = "domoai-design/domoai-design-system";
export const RELEASES_URL = `https://github.com/${PACKAGES_REPO}/releases`;

export const tarballUrl = (pkg: "ui" | "icons" | "tokens") =>
  `${RELEASES_URL}/download/v${PACKAGES_VERSION}/domoai-${pkg}-${PACKAGES_VERSION}.tgz`;

export interface InstallStep {
  id: string;
  title: string;
  text: string;
  code: string;
}

export const installRequirements = "适用于 Next.js 16（App Router）+ React 19 + Tailwind CSS v4 的项目，只有深色主题。";

export const installSteps: InstallStep[] = [
  {
    id: "install",
    title: "安装",
    text: "三个包装同一个版本（组件、图标、Token）。不需要 npm 账号，安装包直接从 GitHub 下载；用 npm 的项目把 pnpm add 换成 npm install。",
    code: `pnpm add ${tarballUrl("ui")} \\
  ${tarballUrl("icons")} \\
  ${tarballUrl("tokens")}
pnpm add -D tailwindcss @tailwindcss/postcss`,
  },
  {
    id: "postcss",
    title: "启用 Tailwind",
    text: "在项目根目录新建 postcss.config.mjs（已经在用 Tailwind v4 的项目跳过这一步）。",
    code: `export default { plugins: { "@tailwindcss/postcss": {} } };`,
  },
  {
    id: "css",
    title: "引入样式",
    text: 'app/globals.css 里只写这一行。它已经包含 Tailwind、HeroUI 和 DomoAI 的 Token，不要再写 @import "tailwindcss"。',
    code: `@import "@domoai/ui/styles.css";`,
  },
  {
    id: "layout",
    title: "根布局：字体、深色主题、Toast",
    text: "字体用 next/font 加载，变量名必须是 --font-sans-loaded / --font-display-loaded / --font-mono-loaded。<html> 加上 dark 类和 data-theme=\"dark\"。",
    code: `// app/layout.tsx
import type { ReactNode } from "react";
import { Host_Grotesk, Instrument_Serif, Roboto_Mono } from "next/font/google";
import { ToastProvider } from "@domoai/ui";
import "./globals.css";

const sans = Host_Grotesk({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-sans-loaded" });
const display = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-display-loaded" });
const mono = Roboto_Mono({ subsets: ["latin"], variable: "--font-mono-loaded" });

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={\`dark \${sans.variable} \${display.variable} \${mono.variable}\`} data-theme="dark">
      <body className="min-h-dvh bg-background text-foreground typo-body-14-400">
        {children}
        <ToastProvider />
      </body>
    </html>
  );
}`,
  },
  {
    id: "use",
    title: "使用组件",
    text: "组件只从 @domoai/ui 引入，图标从 @domoai/icons 引入；服务端组件里也可以直接 import。颜色、文字、圆角、间距用 Token 类名（见「颜色」「文字」等页面）。",
    code: `import { Button } from "@domoai/ui";
import { CubeLineIcon } from "@domoai/icons";

<Button variant="primary" startIcon={<CubeLineIcon />}>Generate</Button>`,
  },
];

export const upgradeText = "升级时把三个链接里的版本号换成新版本，重新执行一次 pnpm add。";

/** 给 AI 读的 Markdown 版本（/ai/install.md、llms-full.txt） */
export function installMarkdown() {
  const steps = installSteps.map((s, i) => {
    const lang = s.id === "install" ? "bash" : s.id === "css" ? "css" : s.id === "postcss" ? "js" : "tsx";
    return `## ${i + 1}. ${s.title}\n\n${s.text}\n\n\`\`\`${lang}\n${s.code}\n\`\`\``;
  });
  return `# 安装与接入（当前版本 v${PACKAGES_VERSION}）\n\n${installRequirements}\n\n${steps.join("\n\n")}\n\n## 升级\n\n全部版本：${RELEASES_URL} 。${upgradeText}`;
}
