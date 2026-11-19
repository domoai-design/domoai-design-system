import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const breadcrumbsMeta: ComponentMeta = {
  name: "Breadcrumbs",
  description: "面包屑导航：显示当前页面在层级中的位置，前面的层级可点击返回。",
  figma: { page: "Breadcrumbs", nodeId: "9721:142865", url: figmaUrl("9721:142865") },
  usage: {
    do: [
      "层级 ≥ 2 的页面（如 项目 → 文件夹 → 文件）在标题上方放面包屑。",
      "最后一项是当前页，不传 href；它会自动设为 aria-current=\"page\"，显示为白色、不可点击。",
      "站内跳转配合 RouterProvider 走 Next.js 客户端路由（同 Link）。",
    ],
    dont: ["不要手写「文字 + 箭头图标」拼面包屑。", "层级只有一层时不要显示面包屑。"],
  },
  props: [
    { name: "Breadcrumbs.children", type: "ReactNode", description: "一组 BreadcrumbsItem", figmaProp: "Item（slot）" },
    { name: "Breadcrumbs.onAction", type: "(key: Key) => void", description: "点击某一项（不使用 href 时）" },
    { name: "Breadcrumbs.isDisabled", type: "boolean", default: "false", description: "整体禁用" },
    { name: "BreadcrumbsItem.href", type: "string", description: "跳转地址，当前页省略" },
    { name: "BreadcrumbsItem.children", type: "ReactNode", description: "显示文字" },
  ],
  examples: [
    {
      title: "基础",
      code: '<Breadcrumbs>\n  <BreadcrumbsItem href="/">Home</BreadcrumbsItem>\n  <BreadcrumbsItem href="/projects">Projects</BreadcrumbsItem>\n  <BreadcrumbsItem>Untitled</BreadcrumbsItem>\n</Breadcrumbs>',
    },
  ],
};
