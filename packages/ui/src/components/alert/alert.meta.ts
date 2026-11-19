import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const alertMeta: ComponentMeta = {
  name: "Alert",
  description: "页面内的静态提示条：图标 + 一段说明文字。`warning` 用于限制 / 风险提醒，`tip` 用于中性补充说明。",
  figma: { page: "Alert", nodeId: "1954:8179", url: figmaUrl("1954:8179") },
  usage: {
    do: [
      "放在相关内容附近（表单、套餐卡、支付方式下方），说明限制条件或注意事项。",
      "需要用户注意但不阻断操作时用 `warning`；一般性补充说明用 `tip`。",
      "文字控制在 1–2 行，长说明放到帮助文档链接里。",
    ],
    dont: [
      "不要用 Alert 反馈操作结果（成功 / 失败），那类即时反馈用 Toast。",
      "不要用 Alert 做全站公告，用 AnnouncementBanner。",
      "不要用 className 改底色或文字颜色。",
    ],
  },
  props: [
    { name: "type", type: '"tip" | "warning"', default: '"warning"', description: "warning：warning/soft 底 + 黄色图标与文字；tip：default 灰底 + 白色图标与文字", figmaProp: "type" },
    { name: "children", type: "ReactNode", description: "提示文字（Body/12-400，可换行）" },
    { name: "icon", type: "ReactNode | null", default: "<TipsFillIcon />", description: "替换左侧 14px 图标；传 null 隐藏" },
    { name: "className", type: "string", description: "仅用于布局，默认撑满父容器宽度" },
  ],
  examples: [
    { title: "警示", code: '<Alert type="warning">Due to Alipay restrictions, you can only upgrade plans after the current subscription ends and is canceled.</Alert>' },
    { title: "提示", code: '<Alert type="tip">Relax Mode doesn\'t use credits — it just takes longer.</Alert>' },
  ],
};
