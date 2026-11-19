import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const announcementBannerMeta: ComponentMeta = {
  name: "AnnouncementBanner",
  description: "页面顶部的全宽公告条：一句文案 + 一个行动按钮 + 关闭按钮。用于产品公告、营销活动。",
  figma: { page: "AnnouncementBanner", nodeId: "14127:7953", url: figmaUrl("14127:7953") },
  usage: {
    do: [
      "文案控制在一句话，只放一个行动按钮。",
      "关闭后的再展示规则按活动单独定义（如同一阶段不再出现）。",
      "深色主视觉的活动用 `tone=\"dark\"`。",
    ],
    dont: ["不要同时显示两条 Banner。", "不要用它显示错误或系统状态，那类信息用 Alert / Toast。"],
  },
  props: [
    { name: "children", type: "ReactNode", description: "公告文案（横幅宽度 ≥768px 时 Body/16-500，更窄时 Body/14-500；按横幅自身宽度响应）", figmaProp: "message" },
    { name: "actionLabel", type: "string", description: "行动按钮文字；不传则不显示按钮", figmaProp: "showAction" },
    { name: "actionIcon", type: "ReactNode", description: "按钮文字后的图标（如 `<ArrowRightSmallLineIcon size={16} />`），hover 时右移（Figma 待补）" },
    { name: "href / onAction", type: "string / () => void", description: "按钮跳转地址或回调" },
    { name: "onDismiss", type: "() => void", description: "关闭回调；不传则不显示关闭按钮", figmaProp: "dismissible" },
    { name: "accessory", type: "ReactNode", description: "文案与按钮之间的附加信息（如倒计时），仅横幅宽度 ≥768px 时显示" },
    { name: "tone", type: '"accent" | "dark"', default: '"accent"', description: "accent = Figma 品牌绿；dark = 深色底（Figma 待补）" },
  ],
  examples: [
    { title: "产品公告", code: '<AnnouncementBanner actionLabel="Learn more" href="/lip-sync" onDismiss={hide}>\n  Video lip sync is coming soon\n</AnnouncementBanner>' },
    {
      title: "活动公告",
      code: '<AnnouncementBanner actionLabel="Claim Deal" actionIcon={<ArrowRightSmallLineIcon size={16} />} href="/pricing?promotion_code=BLACKFRIDAY26" onDismiss={hide}>\n  Black Friday Sale: Save up to 37% on DomoAI!\n</AnnouncementBanner>',
    },
    { title: "仅文案（不可关闭）", code: "<AnnouncementBanner>Scheduled maintenance on Nov 30, 02:00–04:00 UTC.</AnnouncementBanner>" },
  ],
};
