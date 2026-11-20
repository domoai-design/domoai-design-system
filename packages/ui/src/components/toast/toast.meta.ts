import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const toastMeta: ComponentMeta = {
  name: "Toast",
  description:
    "操作结果的即时反馈，自动消失。在应用根部渲染一次 `<ToastProvider />`，之后在任意位置调用 `toast.success / failed / tips(...)`。基于 HeroUI Toast 队列：最多同时显示 3 条，悬停暂停计时。",
  figma: { page: "Toast", nodeId: "664:4866", url: figmaUrl("664:4866") },
  usage: {
    do: [
      "在根 layout 的 `<body>` 末尾放一次 `<ToastProvider />`（client 组件），不要在每个页面重复放。",
      "操作成功用 `toast.success`，失败用 `toast.failed`，一般信息用 `toast.tips`。",
      "标题一句话说明结果，需要补充时用 `description`；最多一个 `action` 按钮（如 Retry、View）。",
      "需要用户处理的 Toast 设 `timeout: 0` 并保留关闭按钮；长任务可先 `tips` 再用 `toast.update(id, \"success\", …)` 原位更新。",
    ],
    dont: [
      "不要用 Toast 承载需要用户确认的关键信息，用 Modal。",
      "不要用 Toast 显示页面内常驻提示，用 Alert。",
      "Figma 的 `credits` 类型属于业务类型，设计系统不提供（决策 D4）。",
    ],
  },
  props: [
    { name: "toast(title, options)", type: "(title: ReactNode, options?: ToastOptions) => string", description: "弹出 tips 类型，返回 key；另有 `toast.success` / `toast.failed` / `toast.tips` / `toast.show(type, …)`", figmaProp: "type" },
    { name: "options.description", type: "ReactNode", description: "第二行描述（Body/14-400 foreground/tertiary）", figmaProp: "showDescription" },
    { name: "options.action", type: "{ label: ReactNode; onPress: () => void | boolean }", description: "右侧 outline xs 按钮；点击后默认关闭，onPress 返回 false 保持打开", figmaProp: "showButton" },
    { name: "options.isClosable", type: "boolean", default: "true", description: "显示关闭按钮", figmaProp: "showClose" },
    { name: "options.timeout", type: "number", default: "4000", description: "自动消失时间（ms），0 = 不自动消失" },
    { name: "options.onClose", type: "() => void", description: "关闭后回调" },
    { name: "toast.update(key, type, title, options)", type: "function", description: "原位更新一条 Toast" },
    { name: "toast.close(key) / toast.clear()", type: "function", description: "关闭一条 / 全部" },
    { name: "ToastProvider.placement", type: '"top" | "top start" | "top end" | "bottom" | "bottom start" | "bottom end"', default: '"top"', description: "出现位置" },
    { name: "ToastProvider.maxVisibleToasts", type: "number", default: "3", description: "同时可见条数" },
    { name: "ToastProvider.toaster", type: "Toaster", default: "toast", description: "使用的队列；`createToaster()` 可创建独立队列" },
    { name: "ToastProvider.container", type: "HTMLElement | null", description: "渲染到指定容器内（局部展示用），默认固定在视口" },
  ],
  examples: [
    {
      title: "在根 layout 放置 Provider",
      code: '// app/layout.tsx\nimport { ToastProvider } from "@domoai/ui";\n\n<body>\n  {children}\n  <ToastProvider />\n</body>',
    },
    { title: "成功 / 失败 / 提示", code: 'toast.success("Action Succeed", { description: "Your video is ready." });\ntoast.failed("Action Failed", { action: { label: "Retry", onPress: retry } });\ntoast.tips("This is an information");' },
    { title: "原位更新", code: 'const id = toast.tips("Uploading…", { timeout: 0, isClosable: false });\nawait upload();\ntoast.update(id, "success", "Upload complete", { timeout: 4000 });' },
  ],
};
