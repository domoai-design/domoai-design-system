import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const badgeMeta: ComponentMeta = {
  name: "Badge",
  description: "数字徽标与红点。accent / neutral / dot 三种样式 × sm / md 两个尺寸；可单独跟在文字后，也可用 BadgeAnchor 挂在图标按钮右上角。",
  figma: { page: "Badge", nodeId: "726:8033", url: figmaUrl("726:8033") },
  usage: {
    do: [
      "未读数、数量提示用 accent；Tab 标题后的计数等弱提示用 neutral。",
      "只需提示「有新内容」不需要数量时用 `variant=\"dot\"`，并提供 `aria-label`。",
      "挂在图标按钮右上角时用 `<BadgeAnchor>` 包住按钮与 Badge（对应 Figma BadgeType）。",
      "数量过大时自行截断，例如 `{count > 99 ? \"99+\" : count}`。",
    ],
    dont: ["不要用 Badge 表示状态或分类文字（如 NEW、Pro），那是 Tag。", "不要用 className 改颜色和尺寸。"],
  },
  props: [
    { name: "variant", type: '"accent" | "neutral" | "dot"', default: '"accent"', description: "样式：品牌色底 / 半透明白底 / 红色圆点", figmaProp: "variant" },
    { name: "size", type: '"xs" | "sm" | "md"', default: '"md"', description: "高度 15 / 20 / 24px（dot 为 8 / 8 / 12px）。xs 来自 BadgeType 的计数角标", figmaProp: "size" },
    { name: "children", type: "ReactNode", description: "数字或短文本。单字符为正圆，多字符左右各 4px 内边距（Figma digits 自动决定）", figmaProp: "digits" },
    { name: "BadgeAnchor", type: "component", description: "角标定位容器：count 角标外扩 5px、dot 外扩 2px 到右上角", figmaProp: "BadgeType.badge" },
  ],
  examples: [
    { title: "数字", code: "<Badge>9</Badge>\n<Badge variant=\"neutral\" size=\"sm\">99</Badge>" },
    { title: "红点", code: '<Badge variant="dot" aria-label="有新消息" />' },
    {
      title: "挂在图标按钮上",
      code: '<BadgeAnchor>\n  <Button variant="primary-white" size="sm" isIconOnly aria-label="Cube"><CubeLineIcon /></Button>\n  <Badge size="xs">9</Badge>\n</BadgeAnchor>',
    },
  ],
};
