import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const tooltipMeta: ComponentMeta = {
  name: "Tooltip",
  description: "悬停或键盘聚焦时显示的简短文字提示，可在文字右侧带一个 16px 图标。无箭头。",
  figma: { page: "Tooltip", nodeId: "744:4723", url: figmaUrl("744:4723") },
  usage: {
    do: [
      "给纯图标按钮补充名称或快捷说明（按钮本身仍要有 aria-label）。",
      "触发元素用可聚焦的组件（Button 等）；图标、文字这类普通元素包一层 `TooltipTrigger`。",
      "文字保持一行、简短。",
    ],
    dont: ["不要在 Tooltip 里放按钮、链接等可交互内容（用 Popover）。", "不要用 Tooltip 承载完成任务必需的信息（触屏设备看不到）。"],
  },
  props: [
    { name: "content", type: "ReactNode", description: "提示文字（Body/14-400）" },
    { name: "icon", type: "ReactNode", description: "文字右侧 16px 图标", figmaProp: "showIcon" },
    { name: "placement", type: '"top" | "bottom" | "left" | "right" | "top start" | …', default: '"top"', description: "浮层位置（HeroUI 写法）" },
    { name: "offset", type: "number", default: "3", description: "与触发元素的距离（px）" },
    { name: "crossOffset", type: "number", default: "0", description: "沿触发元素边缘方向的偏移（px），如 placement=\"left\" 时正值向下移" },
    { name: "delay / closeDelay", type: "number", description: "显示 / 隐藏延时（ms），默认取 HeroUI 设置" },
    { name: "isOpen / defaultOpen / onOpenChange", type: "boolean / boolean / (open: boolean) => void", description: "受控 / 非受控打开状态" },
    { name: "isDisabled", type: "boolean", default: "false", description: "禁用提示" },
    { name: "children", type: "ReactNode", description: "触发元素（可聚焦组件，或包在 TooltipTrigger 里）" },
  ],
  examples: [
    { title: "图标按钮提示", code: '<Tooltip content="Upscale">\n  <Button variant="ghost" isIconOnly aria-label="Upscale"><OptimizeLineIcon /></Button>\n</Tooltip>' },
    { title: "带图标", code: '<Tooltip content="Tooltip" icon={<CubeLineIcon />}>\n  <Button variant="secondary">Hover me</Button>\n</Tooltip>' },
    { title: "普通元素触发", code: '<Tooltip content="Credits never expire">\n  <TooltipTrigger><InfoCircleLineIcon size={16} /></TooltipTrigger>\n</Tooltip>' },
  ],
};
