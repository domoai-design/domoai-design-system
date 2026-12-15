import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const topBarMobileMeta: ComponentMeta = {
  name: "TopBarMobile",
  description: "移动端顶栏（375×52）：左侧 DomoAI Logo，右侧操作组；背景模糊、无底色。",
  figma: { page: "Navigation", nodeId: "6764:108028", url: figmaUrl("6764:108028") },
  usage: {
    do: [
      "TopBarMobile：已登录（Figma variant=LoggedIn）的 actions 放积分入口、`<TopBarMobileAction>`（通知）和 `<Avatar size=\"sm\">`。",
      "TopBarMobile：未登录（variant=NotLoggedIn）的 actions 放语言切换 `<TopBarMobileAction>` 和 primary「Get Started」按钮。",
      "TopBarMobileAction：顶栏里的纯图标操作都用它（图标自动为 foreground/secondary），必须写 aria-label。",
    ],
    dont: ["不要在 Web 端（xl）使用 TopBarMobile；Web 端用 SidebarNavigation。"],
  },
  props: [
    { name: "TopBarMobile.actions", type: "ReactNode", description: "右侧操作组（间距 8px）", figmaProp: "variant（LoggedIn / NotLoggedIn 由内容体现）" },
    { name: "TopBarMobile.logo", type: "ReactNode", description: "替换左侧 Logo（默认 DomoAILogo white）" },
    { name: "TopBarMobile.logoHref", type: "string", description: "默认 Logo 的跳转地址" },
    { name: "TopBarMobile.children", type: "ReactNode", description: "完全自定义内容（忽略 logo / actions）", figmaProp: "Content（slot）" },
    { name: "TopBarMobileAction", type: "ButtonProps（无 variant / size）", description: "ghost 36px 纯图标按钮，图标 foreground/secondary；需 aria-label" },
  ],
  examples: [
    {
      title: "移动端顶栏（已登录）",
      code: '<TopBarMobile\n  logoHref="/"\n  actions={\n    <>\n      <TopBarMobileAction aria-label="Inbox" onPress={openInbox}><InboxLineIcon /></TopBarMobileAction>\n      <Avatar src={user.avatar} name={user.name} size="sm" />\n    </>\n  }\n/>',
    },
  ],
};
