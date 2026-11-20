import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const separatorMeta: ComponentMeta = {
  name: "Separator",
  description: "分割线：横向或竖向的 1px 线，可在中间放一段文字（如登录方式之间的 OR）。三种强度。",
  figma: { page: "Separator", nodeId: "9608:136704", url: figmaUrl("9608:136704") },
  usage: {
    do: [
      "区块之间的分隔用 primary；列表项、卡片内的轻分隔用 secondary / tertiary。",
      "两组可选方式之间（如邮箱登录 / 第三方登录）用带文字的分割线：`<Separator>OR</Separator>`。",
      "竖向分割线放在 flex 行里，高度跟随父容器（需要时用 className 限制高度，如 `h-4`）。",
    ],
    dont: ["不要用 border-b / <hr> 自己画分割线。", "不要用 className 改线条颜色或粗细。"],
  },
  props: [
    { name: "variant", type: '"primary" | "secondary" | "tertiary"', default: '"primary"', description: "线条强度：border / border-secondary / border-tertiary", figmaProp: "variant" },
    { name: "orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "方向", figmaProp: "orientation" },
    { name: "children", type: "ReactNode", description: "中间文字（Body/12-500、foreground-tertiary；Figma 为 muted，按无障碍对比度调整）", figmaProp: "showText / text" },
    { name: "isDecorative", type: "boolean", default: "false", description: "纯装饰，对读屏隐藏（仅无文字时）" },
  ],
  examples: [
    { title: "横向", code: "<Separator />\n<Separator variant=\"secondary\" />\n<Separator variant=\"tertiary\" />" },
    { title: "带文字", code: "<Separator>OR</Separator>" },
    { title: "竖向", code: '<div className="flex h-6 items-center gap-3">\n  <span>Images</span>\n  <Separator orientation="vertical" />\n  <span>Videos</span>\n</div>' },
  ],
};
