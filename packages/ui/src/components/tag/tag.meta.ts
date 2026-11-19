import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const tagMeta: ComponentMeta = {
  name: "Tag",
  description: "状态、分类或标记的小标签。filled / soft 两种填充 × 13 种颜色 × 3 个尺寸。",
  figma: { page: "Tag", nodeId: "444:3189", url: figmaUrl("444:3189") },
  usage: {
    do: [
      "「NEW」等新功能标记：`<Tag size=\"xs\" color=\"accent\">NEW</Tag>`。",
      "会员等级、分类用 extended 颜色（yellow / blue / purple …）。",
      "强调程度低用 soft，高用 filled。",
    ],
    dont: ["不要把 Tag 当按钮用；可点击的选项用 SegmentedOption / SelectableCard（Phase 2）。"],
  },
  props: [
    { name: "variant", type: '"soft" | "filled"', default: '"soft"', description: "填充方式", figmaProp: "variant" },
    { name: "color", type: '"default" | "accent" | "black" | "white" | "danger" | "yellow" | "blue" | "purple" | "pink" | "orange" | "teal" | "lime" | "orchid"', default: '"default"', description: "颜色（filled 无 default/black，soft 无 white）", figmaProp: "color" },
    { name: "size", type: '"xs" | "sm" | "md"', default: '"sm"', description: "高度 18 / 26 / 32px", figmaProp: "size" },
    { name: "shape", type: '"rounded" | "pill"', default: '"rounded"', description: "rounded：按尺寸 4 / 6px 圆角；pill：全圆角胶囊（营销场景，Figma 待补变体）" },
    { name: "startIcon", type: "ReactNode", description: "左侧图标", figmaProp: "showStartIcon" },
    { name: "onClose / closeIcon", type: "() => void / ReactNode", description: "关闭按钮", figmaProp: "showCloseIcon" },
  ],
  examples: [
    { title: "新功能标记", code: '<Tag size="xs" color="accent">NEW</Tag>' },
    { title: "实心", code: '<Tag variant="filled" color="purple">Pro</Tag>' },
  ],
};
