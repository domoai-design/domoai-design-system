# DomoAI Design System

DomoAI Design System V3.0（Figma）的代码实现，基于 Next.js 16、HeroUI v3、Tailwind CSS v4，只有深色主题。

| 包 | 内容 |
|---|---|
| `@domoai/tokens` | 设计 Token 的唯一来源（TS 源文件 → CSS 变量 + Tailwind 主题 + `typo-*` 工具类） |
| `@domoai/icons` | 从 Figma 导出的图标，生成为 React 组件 |
| `@domoai/ui` | 组件（在 HeroUI v3 基础上定制） |
| `apps/docs` | 文档站：Token 页、组件页，以及视觉比对用的测试页 |
| `tests/visual` | Figma 截图与渲染结果的像素比对 |

## 在业务应用里使用

```css
/* app/globals.css */
@import "@domoai/ui/styles.css";
```

```tsx
// app/layout.tsx：字体用 next/font 加载，变量名必须和 @domoai/tokens 约定的一致
import { Host_Grotesk, Instrument_Serif, Roboto_Mono } from "next/font/google";
const sans = Host_Grotesk({ subsets: ["latin"], variable: "--font-sans-loaded" });
const display = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-display-loaded" });
const mono = Roboto_Mono({ subsets: ["latin"], variable: "--font-mono-loaded" });
// <html className={`dark ${sans.variable} ${display.variable} ${mono.variable}`} data-theme="dark">
```

```tsx
import { Button, Input } from "@domoai/ui";
import { CubeLineIcon } from "@domoai/icons";

<Button variant="primary" startIcon={<CubeLineIcon />}>Generate</Button>;
```

`next.config.ts` 中需要设置 `transpilePackages: ["@domoai/ui", "@domoai/icons", "@domoai/tokens"]`。

开发规则见 [AGENTS.md](./AGENTS.md)，组件清单见 [COMPONENTS.md](./packages/ui/COMPONENTS.md)，Token 清单见 [TOKENS.md](./packages/tokens/TOKENS.md)。
