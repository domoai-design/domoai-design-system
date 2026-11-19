import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const tabberMeta: ComponentMeta = {
  name: "Tabber",
  description: "移动端底部标签栏（375×54），若干 TabberItem 等分宽度；标签项可带品牌色小圆点，或作为 38px 纯图标大按钮。",
  figma: { page: "Navigation", nodeId: "1413:258", url: figmaUrl("1413:258") },
  usage: {
    do: [
      "Tabber：只在 mobile 布局使用，固定在页面底部；Web 端用 SidebarNavigation。",
      "TabberItem：页面入口传 `href` + `isActive`（输出 aria-current），图标传 Line，`activeIcon` 传对应的 Fill。",
      "TabberItem：中间的创作入口用 `isIconOnly` 并传 `onPress`；文字仍要写，作为读屏名称。",
    ],
    dont: ["不要在 Tabber 里放超过 5 个标签项。", "不要用 className 改标签项颜色或高度。"],
  },
  props: [
    { name: "Tabber.children", type: "ReactNode", description: "若干 TabberItem，自动等分宽度", figmaProp: "content（slot）" },
    { name: "Tabber.aria-label", type: "string", default: '"Main"', description: "导航地标的读屏名称" },
    { name: "TabberItem.children", type: "ReactNode", description: "标签文字（Body/10），isIconOnly 时作为读屏名称" },
    { name: "TabberItem.icon / activeIcon", type: "ReactNode", description: "图标 18px（纯图标 38px）/ 选中时换用的图标" },
    { name: "TabberItem.isActive", type: "boolean", default: "false", description: "当前页：品牌色 + Body/10-700，输出 aria-current", figmaProp: "active（default 取反）" },
    { name: "TabberItem.isIconOnly", type: "boolean", default: "false", description: "38px 纯图标大按钮，无选中样式", figmaProp: "only icon" },
    { name: "TabberItem.showBadge / badgeLabel", type: "boolean / string", default: "false", description: "图标右上角 6px 品牌色圆点 / 圆点的读屏文字", figmaProp: "showBadge" },
    { name: "TabberItem.href", type: "string", description: "链接地址（不传则渲染为按钮，用 onPress）" },
    { name: "TabberItem.onPress", type: "(e: PressEvent) => void", description: "点击回调（React Aria）" },
  ],
  examples: [
    {
      title: "底部标签栏",
      code: '<Tabber>\n  <TabberItem href="/" isActive icon={<HomeLineIcon />} activeIcon={<HomeFillIcon />}>Home</TabberItem>\n  <TabberItem isIconOnly icon={<PlusLineIcon />} onPress={create}>Create</TabberItem>\n  <TabberItem href="/inbox" showBadge badgeLabel="New messages" icon={<InboxLineIcon />}>Inbox</TabberItem>\n</Tabber>',
    },
  ],
};
