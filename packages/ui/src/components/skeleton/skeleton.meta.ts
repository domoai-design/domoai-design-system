import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const skeletonMeta: ComponentMeta = {
  name: "Skeleton",
  description: "内容加载占位。基础 `Skeleton` 色块 + 4 个预设组合：SkeletonCard、SkeletonTextContent、SkeletonUserProfile、SkeletonListItems。默认带扫光动画。",
  figma: { page: "Skeleton", nodeId: "11063:228333", url: figmaUrl("11063:228333") },
  usage: {
    do: [
      "优先用预设组合；预设不合适时用基础 `Skeleton` 按真实布局拼，尺寸用 className 设置。",
      "骨架的尺寸和排布尽量贴近加载完成后的内容，避免加载完成时跳动。",
      "文本行用 `radius=\"xs\"`，图片 / 图标用 `md`，头像用 `full`。",
      "同一区域内的骨架用同一种 `animationType`。",
    ],
    dont: [
      "不要用 className 改骨架颜色。",
      "加载时间很短（< 300ms）时不要闪一下骨架，直接展示内容。",
      "不要用骨架代替按钮的 loading 状态（Button 用 `isPending`）。",
    ],
  },
  props: [
    { name: "Skeleton.animationType", type: '"shimmer" | "pulse" | "none"', default: '"shimmer"', description: "扫光（Figma type=start → end 两帧之间的动画）/ 呼吸 / 静止", figmaProp: "type" },
    { name: "Skeleton.radius", type: '"xs" | "md" | "full"', default: '"md"', description: "圆角 2px / 8px / 全圆" },
    { name: "Skeleton.className", type: "string", description: "宽高与布局，如 `h-[66px] w-full`" },
    { name: "SkeletonCard", type: "{ animationType?, className? }", description: "卡片：66px 图片 + 3 行胶囊文本，内边距 8，宽度跟随父容器（Figma 130px）" },
    { name: "SkeletonTextContent.lines", type: "number", default: "5", description: "段落行数（6px 高、行距 6、圆角 2）" },
    { name: "SkeletonUserProfile", type: "{ animationType?, className? }", description: "24px 圆形头像 + 两行文本" },
    { name: "SkeletonListItems.rows", type: "number", default: "3", description: "列表行数（24px 图标 + 两行文本，行距 8）" },
    { name: "aria-label", type: "string", default: '"Loading"', description: "预设组合根节点为 role=status，读屏文字" },
  ],
  examples: [
    { title: "预设组合", code: "<SkeletonCard className=\"w-[130px]\" />\n<SkeletonTextContent />\n<SkeletonUserProfile />\n<SkeletonListItems rows={3} />" },
    { title: "自定义拼装", code: '<div className="flex flex-col gap-2">\n  <Skeleton className="aspect-video w-full" />\n  <Skeleton radius="xs" className="h-1.5 w-2/3" />\n</div>' },
    { title: "关闭动画", code: '<SkeletonListItems animationType="none" />' },
  ],
};
