import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const tabsMeta: ComponentMeta = {
  name: "Tabs",
  description: "标签页：在同一区域切换几组平级内容。primary（品牌色下划线）/ secondary（胶囊分段）/ modal（弹窗内白色下划线）× web / mobile 两种密度，标签可带计数徽标。",
  figma: { page: "Tabs", nodeId: "1202:3129", url: figmaUrl("1202:3129") },
  usage: {
    do: [
      "页面级内容分组用 primary；桌面端 `density=\"web\"`（20px 字号），移动端 `density=\"mobile\"`（16px）。",
      "弹窗 / 抽屉内的分组用 `variant=\"modal\"`。",
      "工具栏内的小范围筛选用 secondary（胶囊）。",
      "数量提示用 Tab 的 `badge`（neutral Badge）。",
      "TabList 必须有 `aria-label`；每个 Tab 的 `id` 与 TabPanel 的 `id` 对应。只做导航（每个 Tab 跳不同路由）时给 Tab 传 `href`，不渲染 TabPanel。",
    ],
    dont: [
      "不要只放标签栏不放 TabPanel：每个 Tab 都要有同 id 的 TabPanel（读屏软件靠它跳到对应内容）。只是切换选项、没有对应内容区时，用 SelectionGroup（分段）。",
      "不要用 Tabs 做单选表单项，表单里的单选用 SelectionGroup / Radio。",
      "不要用 className 改标签的颜色、字号、下划线。",
    ],
  },
  props: [
    { name: "Tabs.variant", type: '"primary" | "secondary" | "modal"', default: '"primary"', description: "容器样式", figmaProp: "variant" },
    { name: "Tabs.density", type: '"web" | "mobile"', default: '"web"', description: "web 用 md 标签，mobile 用 sm 标签（modal 固定 sm）", figmaProp: "density" },
    { name: "Tabs.selectedKey / defaultSelectedKey", type: "Key", description: "当前选中的标签（受控 / 非受控）" },
    { name: "Tabs.onSelectionChange", type: "(key: Key) => void", description: "切换回调" },
    { name: "Tabs.disabledKeys", type: "Iterable<Key>", description: "禁用的标签", figmaProp: ".TabsElement state=disabled" },
    { name: "TabList.aria-label", type: "string", description: "标签栏的无障碍名称（必填）", figmaProp: "TabItem（slot）" },
    { name: "Tab.id", type: "Key", description: "与 TabPanel.id 对应" },
    { name: "Tab.badge", type: "ReactNode", description: "文字后的计数徽标（primary / modal）", figmaProp: ".TabsElement showBadge" },
    { name: "Tab.startIcon / endIcon", type: "ReactNode", description: "胶囊样式的左右图标（14 / 16px）" },
    { name: "Tab.href", type: "string", description: "导航型标签：点击跳转（配合 RouterProvider 走客户端路由）" },
    { name: "Tab.isDisabled", type: "boolean", default: "false", description: "禁用", figmaProp: ".TabsElement state=disabled" },
    { name: "Tab.variant / size", type: '"primary" | "secondary" | "tertiary" / "sm" | "md"', description: "单个标签样式与尺寸，默认由 Tabs 推导（一般不传）", figmaProp: ".TabsElement variant / size" },
  ],
  examples: [
    {
      title: "基础",
      code: '<Tabs defaultSelectedKey="images">\n  <TabList aria-label="Assets">\n    <Tab id="images" badge={9}>Images</Tab>\n    <Tab id="videos">Videos</Tab>\n  </TabList>\n  <TabPanel id="images">…</TabPanel>\n  <TabPanel id="videos">…</TabPanel>\n</Tabs>',
    },
    {
      title: "胶囊（secondary）",
      code: '<Tabs variant="secondary" density="mobile" selectedKey={tab} onSelectionChange={setTab}>\n  <TabList aria-label="Filter">\n    <Tab id="all">All</Tab>\n    <Tab id="liked">Liked</Tab>\n  </TabList>\n</Tabs>',
    },
  ],
};
