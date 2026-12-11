# DomoAI Design System — 开发规则（AI 与工程师共用）

这个仓库是 DomoAI Design System V3.0 的代码实现，**也是唯一事实来源**。规范变更先改代码，设计师再同步 Figma。

## 写页面前先读

1. `packages/ui/COMPONENTS.md`：有哪些组件，props 怎么传，什么时候用。
2. `packages/tokens/TOKENS.md`：颜色、文字样式、圆角、间距、断点、动效对应的类名。
3. `packages/icons/ICONS.md`：可用图标。

## 动效分工

- 简单变色（背景、文字、描边颜色、透明度）：CSS transition，`transition-colors` 默认就是预设 fast + standard。
- 组件库里的进场 / 退场、位移、尺寸、布局变化、弹簧：Motion（`motion/react`），transition 传 `motionSpring("snappy" | "smooth" | "bouncy")` 或 `motionTween(时长, 曲线)`（`@domoai/tokens`）。开启「减少动态效果」时用 `useReducedMotion()` 跳过位移和缩放。
- 例外：浮层（Popover、菜单、Tooltip、Modal、Drawer、Toast）的出现 / 消失用 CSS 动画，统一写在 `packages/ui/src/motion.css`。React Aria 等元素上的 CSS 动画播完才移除浮层，用 Motion 驱动会把退场截断。
- 活动页 / 主视觉的编排：GSAP，`registerGsapEases(CustomEase)` 后用 `gsapEase()` / `gsapDuration()`。GSAP 只装在页面项目里，不进组件包。
- 预设的数值与用途见 `packages/tokens/TOKENS.md`「动效」和文档站「动效」页；Figma 原型用 Custom bezier / Custom spring 填同样的数。

## 硬性规则（`pnpm lint` 会检查 apps/ 下的代码）

| 要做 | 不要做 |
|---|---|
| 组件从 `@domoai/ui` 引入 | 直接 `import … from "@heroui/react"` |
| 颜色用语义类：`bg-surface`、`text-foreground-secondary`、`border-border` | `bg-blue-500`、`#fff`、`rgb()`、`bg-[#…]`（Tailwind 默认色板已经移除） |
| 文字用 `typo-*`：`typo-body-14-500`、`typo-heading-24-700` | `text-sm font-medium` 这类拆开的写法 |
| 圆角用 `rounded-xs/sm/sm-plus/md/lg/xl/2xl/3xl/full` | `rounded-[10px]` |
| 间距用 Tailwind 4px 刻度（Figma space/12 → `p-3`） | 不在 Figma 间距表里的数值 |
| 响应式只用 `md:`（≥768 tablet）和 `xl:`（≥1280 desktop），默认写 mobile | `sm:`、`lg:`、`2xl:` |
| 图标用 `@domoai/icons`，颜色跟随 `text-*` | 内联 SVG、第三方图标库 |
| 动效用预设：颜色变化 `transition-colors`（默认 fast + standard），位移 / 展开 `duration-normal ease-enter`，弹簧 `ease-spring-snappy duration-spring-snappy` | `duration-300`、`ease-out`、`cubic-bezier(…)`、CSS 里写死的毫秒数 |
| 组件的 `className` 只用来调布局（margin、flex、宽度） | 用 `className` 改组件的颜色、圆角、高度 |

确实需要豁免的单行，在行尾加 `// design-lint-ignore <原因>`。

## 设计系统里没有你要的东西时

不要在页面里自己拼一个。按下面的顺序处理：

1. 先看能不能用现有组件组合出来（Agent 模型选择面板就是 Dropdown、Tag、SelectionGroup 组合出来的）。
2. 组合不出来的话，在 `packages/ui` 新增组件或变体（流程见下一节），新增的同时通知设计师在 Figma 补齐。

## 修改或新增组件（维护者）

- 组件目录：`packages/ui/src/components/<name>/`
  - `<name>.tsx`：组件实现。优先包装 HeroUI v3 组件，HeroUI 没有的用 react-aria-components 实现。
  - `<name>.css`：在 HeroUI BEM 类上覆盖样式（`.button.domo-button--primary`），只引用 Token 变量。
  - `<name>.meta.ts`：Figma 节点、props、用法、示例。文档站和 COMPONENTS.md 都从这里生成。
  - `index.ts`：导出入口。
- 新组件要在这四处登记：`src/index.ts`（导出）、`src/metas.ts`（元数据）、`src/styles.css`（CSS 导入）、`apps/docs/demos/index.tsx`（示例）。
- Token 改动：编辑 `packages/tokens/src/*.ts`，然后运行 `pnpm tokens`，会同时生成 CSS、JSON 和 TOKENS.md。
- 测试与线上两个环境：
  - 测试（`dev` 分支）：日常改动都推到 dev，自动更新测试环境 https://domoai-design.github.io/staging/ 。不改版本号、不建 Release、不弹更新提示，改多少次都行。
  - 线上（`main` 分支）：确认要发布时，在 dev 上加版本记录、改版本号，再把 dev 合并到 main。之后自动完成：创建 Release（`v<版本>`，附三个 .tgz，说明取自 releases.ts）、更新线上文档站、把这个版本的网站存成快照 `/v/<x.y>/`（顶部版本菜单可切换）。main 只在发布时更新；只改网站说明、急需上线的小改动可以直接推 main（不改版本号）。
- 发布新版本：在 `apps/docs/lib/releases.ts` 最前面加一条版本记录（版本号、日期、2–3 条更新要点、改动列表，汇总这次发布包含的所有改动），同时把 `packages/{tokens,icons,ui}/package.json` 的 `version` 改成同一个号（两处不一致时文档站构建会失败）。版本号规则：新增组件或修改规范升第二位（3.1.0，老访客会看到更新提示），只有修 bug 升第三位（3.1.1，刷新 V3.1 快照，不弹提示）。本地试打包：`node scripts/pack-packages.ts`（输出到 `release/`）。组件文件第一行必须是 `"use client";`，打包时会检查。
- 视觉回归：在 `tests/visual/fixtures.ts` 里加用例，在 `tests/visual/baseline/` 里放 Figma 截图，然后运行 `pnpm test:visual`。

## 常用命令

```bash
pnpm install
pnpm dev            # 文档站 http://localhost:3100
pnpm build          # 构建全部包
pnpm lint           # 类型检查 + 设计规范检查
pnpm tokens         # 重新生成 Token
pnpm icons          # 重新生成图标组件
pnpm test:visual    # Figma 像素比对（需先启动文档站：pnpm --filter @domoai/docs build && pnpm --filter @domoai/docs start）
```
