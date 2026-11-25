/**
 * 生成给 AI 工具读取的组件库说明（遵循 llmstxt.org 约定），输出到 public/，随网站一起发布：
 * - /llms.txt：入口（简介 + 规则 + 文档链接）
 * - /llms-full.txt：规则 + 组件 + Token + 图标，一个文件读完
 * - /ai/install.md、/ai/components.md、/ai/tokens.md、/ai/icons.md、/ai/rules.md：分文件版本
 * 内容来自仓库里的说明文档（AGENTS.md、COMPONENTS.md、TOKENS.md、ICONS.md）和接入步骤（lib/install.ts）。
 * 运行：node scripts/build-llms.ts（docs 的 build 脚本会先运行它）
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { installMarkdown, PACKAGES_VERSION } from "../lib/install.ts";

const docsRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const repo = join(docsRoot, "../..");
const read = (p: string) => readFileSync(join(repo, p), "utf8");

// AGENTS.md 中面向「写页面的人 / AI」的部分（维护者流程与命令不对外）
const agents = read("AGENTS.md");
const cut = agents.indexOf("## 修改或新增组件（维护者）");
const rules = (cut > 0 ? agents.slice(0, cut) : agents)
  .replace(/^# .*\n/, "")
  .replace(/`packages\/ui\/COMPONENTS\.md`/g, "`/ai/components.md`")
  .replace(/`packages\/tokens\/TOKENS\.md`/g, "`/ai/tokens.md`")
  .replace(/`packages\/icons\/ICONS\.md`/g, "`/ai/icons.md`")
  .trim();

const strip = (md: string) => md.replace(/^<!--.*?-->\n/gm, "").trim();
const components = strip(read("packages/ui/COMPONENTS.md"));
const tokens = strip(read("packages/tokens/TOKENS.md"));
const icons = strip(read("packages/icons/ICONS.md"));
const install = installMarkdown();

const intro = `# DomoAI Design System

> DomoAI 的设计系统（深色主题，Next.js + HeroUI v3 + Tailwind v4）。写 DomoAI 页面时只使用这里的组件、Token 和图标，不要自己拼样式。

代码包（当前版本 v${PACKAGES_VERSION}，安装方法见 [安装与接入](ai/install.md)）：\`@domoai/ui\`（组件）、\`@domoai/tokens\`（颜色 / 文字 / 圆角 / 间距等 Token，以 Tailwind 类名使用）、\`@domoai/icons\`（图标）。组件的属性名与 Figma 组件属性一一对应。`;

const llms = `${intro}

## 文档

- [安装与接入](ai/install.md)：在项目里安装组件包、引入样式和字体（项目里还没有 @domoai/ui 时先做这一步）
- [规则](ai/rules.md)：写页面前必读的硬性规则（组件来源、颜色 / 文字 / 圆角 / 间距 / 响应式写法、缺组件时怎么办）
- [组件](ai/components.md)：全部组件、属性、用法、示例代码
- [Token](ai/tokens.md)：颜色、文字样式、圆角、间距、阴影、断点对应的类名，以及与 Figma 变量的对照
- [图标](ai/icons.md)：全部图标组件名和中英文关键词
- [全部合并](llms-full.txt)：以上五份合在一个文件里

## 规则摘要

${rules}
`;

const full = [intro, install, `# 规则\n\n${rules}`, components, tokens, icons].join("\n\n---\n\n") + "\n";

const out = join(docsRoot, "public");
mkdirSync(join(out, "ai"), { recursive: true });
writeFileSync(join(out, "llms.txt"), llms);
writeFileSync(join(out, "llms-full.txt"), full);
writeFileSync(join(out, "ai/install.md"), install + "\n");
writeFileSync(join(out, "ai/rules.md"), `# DomoAI Design System 规则\n\n${rules}\n`);
writeFileSync(join(out, "ai/components.md"), components + "\n");
writeFileSync(join(out, "ai/tokens.md"), tokens + "\n");
writeFileSync(join(out, "ai/icons.md"), icons + "\n");
console.log(`llms: llms.txt ${llms.length} chars, llms-full.txt ${full.length} chars`);
