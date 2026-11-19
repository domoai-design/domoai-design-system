import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const popoverMeta: ComponentMeta = {
  name: "Popover",
  description: "新手引导气泡：带箭头指向触发元素，可含标题、正文、配图、步骤进度和上一步 / 下一步按钮。12 个方向。",
  figma: { page: "Popover", nodeId: "745:9897", url: figmaUrl("745:9897") },
  usage: {
    do: [
      "功能引导、分步教程：每一步用一个 Popover 指向对应的界面元素，底部显示「1 of 5」进度和 Prev / Next。",
      "placement 用 HeroUI 写法：\"right top\" / \"bottom start\" / \"left bottom\" 等；空间不够时会自动翻转。",
      "没有 title 时传 `aria-label`。",
    ],
    dont: [
      "简短的文字提示用 Tooltip，不要用 Popover。",
      "菜单、选项列表用 Dropdown。",
      "不要用 className 改气泡宽度、颜色、圆角。",
    ],
  },
  props: [
    { name: "Popover.isOpen / onOpenChange", type: "boolean / (open: boolean) => void", description: "受控打开状态（不传则点击触发器切换）" },
    {
      name: "placement",
      type: '"right top" | "right" | "right bottom" | "bottom start" | "bottom" | "bottom end" | "top start" | "top" | "top end" | "left top" | "left" | "left bottom"',
      default: '"right top"',
      description: "浮层位置（Figma right-start / buttom / left start 等已统一为 HeroUI 写法）",
      figmaProp: "placement",
    },
    { name: "title", type: "ReactNode", description: "标题 Body/16-700", figmaProp: "showHeader" },
    { name: "children", type: "ReactNode", description: "正文 Body/14-400 secondary", figmaProp: "contentSlot" },
    { name: "image / imageAlt", type: "string", description: "配图（328×184，radius/md）", figmaProp: "showImage" },
    { name: "progress", type: "ReactNode", description: "步骤进度，如 \"1 of 5\"", figmaProp: "showProgress" },
    { name: "onPrev / prevLabel", type: '() => void / ReactNode', default: '"Prev"', description: "传了 onPrev 才显示 outline 上一步按钮", figmaProp: "showPrevButton" },
    { name: "onNext / nextLabel", type: '() => void / ReactNode', default: '"Next"', description: "传了 onNext 才显示 primary 下一步按钮", figmaProp: "showNextButton" },
    { name: "isClosable", type: "boolean", default: "true", description: "右上角关闭按钮" },
    { name: "offset", type: "number", default: "8", description: "气泡与触发元素的距离（px）" },
  ],
  examples: [
    {
      title: "分步引导",
      code: '<Popover isOpen={open} onOpenChange={setOpen}>\n  <Button variant="secondary">Upload</Button>\n  <PopoverContent placement="bottom start" title="Header Title" image={cover} progress="1 of 5" onPrev={prev} onNext={next}>\n    This is the body text.\n  </PopoverContent>\n</Popover>',
    },
    { title: "只有文字", code: '<Popover>\n  <Button variant="ghost" isIconOnly aria-label="Help"><HelpFillIcon /></Button>\n  <PopoverContent placement="top" title="Tips">You can drag to reorder.</PopoverContent>\n</Popover>' },
  ],
};
