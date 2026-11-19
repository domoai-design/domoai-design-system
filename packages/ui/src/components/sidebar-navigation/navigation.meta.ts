import { figmaUrl, type ComponentMeta } from "../../meta.ts";
import { avatarMeta } from "../avatar/avatar.meta.ts";
import { tabberMeta } from "../tabber/tabber.meta.ts";
import { topBarMobileMeta } from "../top-bar-mobile/top-bar-mobile.meta.ts";
import { sidebarNavigationMeta } from "./sidebar-navigation.meta.ts";

const parts = [sidebarNavigationMeta, topBarMobileMeta, tabberMeta, avatarMeta];

/**
 * 文档站 /components/navigation 与 COMPONENTS.md 使用的合并元数据（Figma Navigation 页的全部基础件）。
 * 各部件的 props / 用法分别维护在自己目录的 *.meta.ts 中。
 */
export const navigationMeta: ComponentMeta = {
  name: "Navigation",
  description:
    "导航基础件：Web 侧栏 SidebarNavigation（NavigationItem、SidebarNavigationIcon、SidebarLogo、SidebarAvatar）、移动端顶栏 TopBarMobile、移动端底部标签栏 Tabber / TabberItem，以及头像 Avatar。",
  figma: { page: "Navigation", nodeId: "954:8526", url: figmaUrl("954:8526") },
  usage: {
    do: parts.flatMap((p) => p.usage.do),
    dont: parts.flatMap((p) => p.usage.dont),
  },
  props: parts.flatMap((p) => p.props),
  examples: parts.flatMap((p) => p.examples),
};
