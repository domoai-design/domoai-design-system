import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const avatarMeta: ComponentMeta = {
  name: "Avatar",
  description: "圆形用户头像，无图时显示姓名首字母。sm 32 / md 36 / lg 40px，尺寸取自 Navigation 页（顶栏、侧栏账户入口）。",
  figma: { page: "Navigation", nodeId: "1666:2874", url: figmaUrl("1666:2874") },
  usage: {
    do: [
      "Avatar：移动端顶栏右上角用 `size=\"sm\"`（32px）。",
      "Avatar：侧栏底部的账户入口不要自己拼，用 `SidebarAvatar`（已处理登录 / 未登录、展开 / 收起）。",
      "Avatar：头像旁边已经显示用户名时传 `alt=\"\"`，避免读屏重复朗读。",
    ],
    dont: ["Avatar：不要用 className 改头像尺寸或圆角；需要新尺寸先在设计系统中新增。"],
  },
  props: [
    { name: "Avatar.src", type: "string", description: "头像图片地址，不传或加载失败时显示首字母" },
    { name: "Avatar.name", type: "string", description: "用户名：图片替代文本 + 无图时的首字母" },
    { name: "Avatar.alt", type: "string", description: "图片替代文本，默认取 name" },
    { name: "Avatar.fallback", type: "ReactNode", description: "自定义无图时的内容" },
    { name: "Avatar.size", type: '"sm" | "md" | "lg"', default: '"md"', description: "32 / 36 / 40px" },
  ],
  examples: [
    { title: "基础", code: '<Avatar src={user.avatarUrl} name={user.name} />' },
    { title: "顶栏", code: '<Avatar src={user.avatarUrl} name={user.name} size="sm" />' },
  ],
};
