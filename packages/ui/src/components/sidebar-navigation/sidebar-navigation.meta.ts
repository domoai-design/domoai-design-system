import { figmaUrl, type ComponentMeta } from "../../meta.ts";

/** Web 侧栏家族：SidebarNavigation、NavigationItem、SidebarNavigationIcon、SidebarLogo、SidebarAvatar。 */
export const sidebarNavigationMeta: ComponentMeta = {
  name: "SidebarNavigation",
  description: "Web 端左侧导航栏：展开 240px（图标 + 文字）/ 收起 68px（仅图标），含 Logo 区、主导航、次级导航与底部账户入口。",
  figma: { page: "Navigation", nodeId: "956:8802", url: figmaUrl("956:8802") },
  usage: {
    do: [
      "SidebarNavigation：Web 端（xl）页面的左侧导航都用它；`primaryArea` 放一级入口，`secondaryArea` 放 MCP / API / Help 等次级入口，`footer` 放升级入口与 SidebarAvatar。",
      "SidebarNavigation：展开状态需要记忆时用受控的 `isExpanded` + `onExpandedChange`；内部的 NavigationItem / SidebarAvatar / Logo 会自动切换形态，不用逐个传。",
      "NavigationItem：页面入口传 `href`（配合 RouterProvider 走客户端路由），当前页传 `isSelected`（输出 aria-current=\"page\"）。",
      "NavigationItem：一级入口图标用 `<SidebarNavigationIcon variant=\"…\" />`，选中时自动换成 Fill 图标；其他入口传 Line 图标，需要时用 `selectedIcon` 指定 Fill 图标。",
      "SidebarAvatar：已登录时配合 Dropdown 打开账户菜单（不传 href 即渲染为按钮）；未登录时 `isSignedIn={false}` 并传 `onSignIn`。",
    ],
    dont: [
      "NavigationItem：不要用 className 改导航项颜色、高度或圆角。",
      "SidebarNavigation：不要把侧栏写死路由或在组件里判断当前路径；选中态由页面根据路由传 `isSelected`。",
    ],
  },
  props: [
    { name: "SidebarNavigation.isExpanded / defaultExpanded", type: "boolean", default: "true", description: "展开 240px / 收起 68px（受控 / 非受控）", figmaProp: "expand" },
    { name: "SidebarNavigation.onExpandedChange", type: "(isExpanded: boolean) => void", description: "点击 Logo 区收起 / 展开按钮时触发" },
    { name: "SidebarNavigation.primaryArea", type: "ReactNode", description: "主导航，占满剩余高度、过多时滚动，项间距 2px", figmaProp: "primary area（slot）" },
    { name: "SidebarNavigation.secondaryArea", type: "ReactNode", description: "次级导航，项间距 2px", figmaProp: "secondary area（slot）" },
    { name: "SidebarNavigation.footer", type: "ReactNode", description: "底部：升级 / 积分入口与 SidebarAvatar（展开间距 8px，收起 16px）" },
    { name: "SidebarNavigation.logoHref / logo", type: "string / ReactNode", description: "默认 Logo 的跳转地址 / 替换整个 Logo 区" },
    { name: "SidebarNavigation.aria-label", type: "string", default: '"Main"', description: "导航地标的读屏名称" },
    { name: "NavigationItem.children", type: "ReactNode", description: "导航文字（circle 时作为读屏名称）" },
    { name: "NavigationItem.icon / selectedIcon", type: "ReactNode", description: "18px 图标 / 选中时换用的图标" },
    { name: "NavigationItem.isSelected", type: "boolean", default: "false", description: "当前页：品牌色 soft 底，输出 aria-current=\"page\"", figmaProp: "state=selected" },
    { name: "NavigationItem.size", type: '"rounded" | "circle"', default: "跟随侧栏", description: "216×36 图标 + 文字 / 36×36 仅图标", figmaProp: "size" },
    { name: "NavigationItem.href / onPress", type: "string / (e: PressEvent) => void", description: "传 href 渲染为链接，否则渲染为按钮" },
    { name: "NavigationItem.endContent", type: "ReactNode", description: "文字右侧 16px 内容（如展开箭头）", figmaProp: "DownSmallLine / UpSmallLine（隐藏图层）" },
    { name: "SidebarNavigationIcon.variant", type: '"home" | "agent" | "video" | "image" | "quickapps" | "assets"', description: "一级入口图标（Icons 库 Line / Fill 对）", figmaProp: "variant" },
    { name: "SidebarNavigationIcon.isFull", type: "boolean", default: "跟随 NavigationItem 选中态", description: "Fill 图标 + accent/soft-foreground", figmaProp: "isFull" },
    { name: "SidebarLogo.isExpanded / onToggle / href", type: "boolean / () => void / string", default: "跟随侧栏", description: "Logo 区（侧栏自动渲染）：展开 = 完整 Logo + 收起按钮；收起 = 圆形 Logo，悬停显示展开按钮", figmaProp: ".Logo state expand / fold / fold-hover" },
    { name: "SidebarAvatar.isSignedIn", type: "boolean", default: "true", description: "已登录显示头像（+ 用户名），未登录显示 Sign In 按钮", figmaProp: ".Avatar state（Figma 名称与画面相反）" },
    { name: "SidebarAvatar.isExpanded", type: "boolean", default: "跟随侧栏", description: "展开：头像 + 用户名整行 / 宽按钮；收起：40px 头像 / 40px 图标按钮", figmaProp: ".Avatar #1666:2874 / #1666:3104" },
    { name: "SidebarAvatar.src / name", type: "string", description: "头像地址 / 用户名（同时作为读屏名称）" },
    { name: "SidebarAvatar.href / onPress", type: "string / (e: PressEvent) => void", description: "已登录入口的跳转或点击（也可作为 Dropdown 的触发器）" },
    { name: "SidebarAvatar.onSignIn / signInLabel", type: '(e: PressEvent) => void / string', default: '"Sign In"', description: "未登录时的登录按钮" },
  ],
  examples: [
    {
      title: "侧栏",
      code: '<SidebarNavigation\n  logoHref="/"\n  primaryArea={\n    <>\n      <NavigationItem href="/" isSelected icon={<SidebarNavigationIcon variant="home" />}>Home</NavigationItem>\n      <NavigationItem href="/assets" icon={<SidebarNavigationIcon variant="assets" />}>Assets</NavigationItem>\n    </>\n  }\n  secondaryArea={<NavigationItem href="/help" icon={<HelpLineIcon />}>Help</NavigationItem>}\n  footer={<SidebarAvatar src={user.avatar} name={user.name} onPress={openAccountMenu} />}\n/>',
    },
  ],
};
