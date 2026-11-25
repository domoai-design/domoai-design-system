# DomoAI Design System

DomoAI Design System V3.0（Figma）的代码实现，基于 Next.js 16、HeroUI v3、Tailwind CSS v4，只有深色主题。

| 包 | 内容 |
|---|---|
| `@domoai/tokens` | 设计 Token 的唯一来源（TS 源文件 → CSS 变量 + Tailwind 主题 + `typo-*` 工具类） |
| `@domoai/icons` | 从 Figma 导出的图标，生成为 React 组件 |
| `@domoai/ui` | 组件（在 HeroUI v3 基础上定制） |
| `apps/docs` | 文档站：Token 页、组件页，以及视觉比对用的测试页 |
| `tests/visual` | Figma 截图与渲染结果的像素比对 |

## 在其他项目里使用

组件包发布在本仓库的 [GitHub Releases](https://github.com/domoai-design/domoai-design-system/releases)（不经过 npm），用 .tgz 链接安装。完整步骤（安装、Tailwind、样式、字体、根布局）见文档站 [安装与使用](https://domoai-design.github.io/docs/usage/)；给 AI 读的版本是 [/ai/install.md](https://domoai-design.github.io/ai/install.md)。

```bash
pnpm add https://github.com/domoai-design/domoai-design-system/releases/download/v<版本>/domoai-ui-<版本>.tgz \
  https://github.com/domoai-design/domoai-design-system/releases/download/v<版本>/domoai-icons-<版本>.tgz \
  https://github.com/domoai-design/domoai-design-system/releases/download/v<版本>/domoai-tokens-<版本>.tgz
```

本仓库 `apps/` 下的应用直接用工作区里的源码，不需要安装；`next.config.ts` 里设置 `transpilePackages: ["@domoai/ui", "@domoai/icons", "@domoai/tokens"]`。

开发规则见 [AGENTS.md](./AGENTS.md)，组件清单见 [COMPONENTS.md](./packages/ui/COMPONENTS.md)，Token 清单见 [TOKENS.md](./packages/tokens/TOKENS.md)。
