import type { Cell, Fixture } from "../types.ts";

// AnnouncementBanner：单个组件（Figma #14127:7953，1440 × 52），message / showAction / dismissible 均为默认值。
// 注意：设计评审后代码已按 REPORT N29 调整（文案 Body/16-500、按钮 32px、关闭按钮 32px、最小高度 48），预期与 Figma 原稿存在差异。
const cells: Cell[] = [
  {
    nodeId: "14127:7953",
    label: "default",
    x: 0,
    y: 0,
    w: 1440,
    h: 52,
    state: "default",
    props: { message: "Video lip sync is coming soon", actionLabel: "Learn more", dismissible: true },
  },
];

export const fixture: Fixture = {
  slug: "announcement-banner",
  title: "AnnouncementBanner",
  figmaNode: "14127:7953",
  baseline: "announcement-banner.png",
  width: 1440,
  height: 52,
  background: "transparent",
  knownDifference: "代码按设计评审后的版本实现（REPORT N29：高 48、Body/16-500、32px 按钮），Figma 尚未同步",
  cells,
};
