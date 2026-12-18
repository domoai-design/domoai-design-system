import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const spinnerMeta: ComponentMeta = {
  name: "Spinner",
  description:
    "标准加载动画：surface/tertiary 底环 + 前景色四分之一弧，顺时针匀速旋转（一圈 800ms，减少动态效果时 2400ms）。弧线颜色跟随父元素文字色。",
  figma: { page: "Spinner", nodeId: "15871:68", url: figmaUrl("15871:68") },
  usage: {
    do: [
      "等待时间不确定、又不知道最终布局时用（上传中、Agent 运行中、会话加载中）；知道布局时优先用 Skeleton。",
      "按所在位置选尺寸：和 16px 图标、正文同行用 sm；独立的小区块用 md；卡片 / 上传框中央用 lg。",
      "弧线默认跟随父元素文字色（页面里就是 foreground）；次要位置（如列表行状态）在父元素上加 `text-foreground-tertiary` 弱化。",
      "用 `aria-label` 说明在加载什么（默认 \"Loading\"）。",
    ],
    dont: [
      "不要再用 LoaderLine / LoadingLine 图标或自己画圆环表示加载中，统一用 Spinner。",
      "不要用 className 改尺寸或颜色；尺寸用 `size`，颜色在父元素上设。",
      "不要在按钮里自己塞 Spinner 做提交中状态。",
    ],
  },
  props: [
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      default: '"sm"',
      description: "外框 16 / 24 / 32；圆环外径 14 / 21 / 28，线宽 1.5 / 2 / 2.5",
      figmaProp: "size",
    },
    { name: "aria-label", type: "string", default: '"Loading"', description: "读屏文字（根节点 role=status）" },
    { name: "className", type: "string", description: "仅用于布局（margin、flex）" },
  ],
  examples: [
    { title: "尺寸", code: '<Spinner size="sm" />\n<Spinner size="md" />\n<Spinner size="lg" />' },
    { title: "弱化弧线", code: '<span className="text-foreground-tertiary">\n  <Spinner />\n</span>' },
    { title: "读屏文字", code: '<Spinner size="lg" aria-label="Uploading" />' },
  ],
};
