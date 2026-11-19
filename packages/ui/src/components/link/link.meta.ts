import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const linkMeta: ComponentMeta = {
  name: "Link",
  description: "文字链接，用于页面跳转。default / blue 两种颜色 × 4 个尺寸，可带左右图标或纯图标；支持 Next.js 客户端路由。",
  figma: { page: "Button", nodeId: "6474:51455", url: figmaUrl("6474:51455") },
  usage: {
    do: [
      "跳转（站内页面、外链、协议条款）用 Link；触发操作（提交、打开弹窗）用 Button。",
      "正文中需要突出的链接用 `color=\"blue\"`；工具栏、页脚等弱链接用默认 `default`。",
      "Next.js 项目在根布局包一层 RouterProvider（见下方示例），之后所有 `href` 都走客户端路由，无需再包 next/link。",
      "需要 next/link 的 prefetch 时，用 `render` 渲染 NextLink：`render={(props) => (\"href\" in props ? <NextLink {...props} /> : <span {...props} />)}`。",
      "外链传 `target=\"_blank\"`（React Aria 会自动补 rel=\"noopener noreferrer\"），纯图标链接必须加 `aria-label`。",
    ],
    dont: ["不要把 Link 写成 `<a className=…>` 或用 Button 包 next/link。", "不要用 className 改颜色、字号、下划线。"],
  },
  props: [
    { name: "href", type: "string", description: "链接地址（站内地址配合 RouterProvider 走客户端路由）" },
    { name: "color", type: '"default" | "blue"', default: '"default"', description: "颜色：60% 白（hover 变白）/ 链接蓝", figmaProp: "color" },
    { name: "size", type: '"xs" | "sm" | "md" | "lg"', default: '"md"', description: "字号 10 / 12 / 14 / 16px，图标 10 / 14 / 16 / 20px", figmaProp: "size" },
    { name: "isIconOnly", type: "boolean", default: "false", description: "纯图标链接（图标 10 / 14 / 18 / 22px），children 传图标", figmaProp: "isIconOnly" },
    { name: "startIcon", type: "ReactNode", description: "左侧图标", figmaProp: "showStartIcon" },
    { name: "endIcon", type: "ReactNode", description: "右侧图标", figmaProp: "showEndIcon" },
    { name: "isDisabled", type: "boolean", default: "false", description: "禁用（50% 透明度）", figmaProp: "state=disabled" },
    { name: "target / rel / download", type: "string", description: "原生 <a> 属性" },
    { name: "render", type: "(props, renderProps) => ReactElement", description: "替换渲染的元素（如 next/link 的 NextLink），需透传 props" },
    { name: "onPress", type: "(e: PressEvent) => void", description: "点击回调（React Aria）" },
  ],
  examples: [
    { title: "基础", code: '<Link href="/pricing">Pricing</Link>\n<Link color="blue" href="/terms">Terms of Service</Link>' },
    { title: "带图标", code: '<Link color="blue" size="sm" href="/docs" endIcon={<RightSmallLineIcon />}>Learn more</Link>' },
    {
      title: "Next.js 路由（app/providers.tsx）",
      code: '"use client";\nimport { RouterProvider } from "@domoai/ui";\nimport { useRouter } from "next/navigation";\n\nexport function Providers({ children }: { children: React.ReactNode }) {\n  const router = useRouter();\n  return <RouterProvider navigate={router.push}>{children}</RouterProvider>;\n}',
    },
    {
      title: "使用 next/link（需要 prefetch 时）",
      code: 'import NextLink from "next/link";\n\n<Link href="/pricing" render={(props) => ("href" in props ? <NextLink {...props} /> : <span {...props} />)}>Pricing</Link>',
    },
  ],
};
