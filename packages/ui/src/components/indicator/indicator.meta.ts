import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const indicatorMeta: ComponentMeta = {
  name: "Indicator",
  description: "轮播图 / 横滑卡片底部的分页指示器。primary 为圆点，secondary 的当前项为自动播放进度条；鼠标移入时外扩为深色胶囊。",
  figma: { page: "Indicator", nodeId: "949:6458", url: figmaUrl("949:6458") },
  usage: {
    do: [
      "轮播、引导页、横滑卡片的页码提示，放在内容底部居中（绝对定位由业务布局决定）。",
      "可手动切换时传 `onChange`，每个点是可聚焦的按钮（aria-label 默认 `Go to slide N`）。",
      "自动播放的轮播用 `variant=\"secondary\"`，把当前页已播放比例传给 `progress`（0–1）。",
      "触屏设备上需要常显深色底时传 `isHovered`。",
    ],
    dont: ["不要用于超过 8 页的分页，长列表用页码分页。", "不要用 className 改点的颜色和尺寸。"],
  },
  props: [
    { name: "variant", type: '"primary" | "secondary"', default: '"primary"', description: "圆点 / 当前项为 32px 进度条", figmaProp: "variant" },
    { name: "total", type: "number", description: "总页数" },
    { name: "selectedIndex", type: "number", description: "当前页（从 0 开始）" },
    { name: "onChange", type: "(index: number) => void", description: "点击某个点；不传则仅展示" },
    { name: "progress", type: "number", default: "1", description: "secondary 当前项进度 0–1" },
    { name: "isHovered", type: "boolean", description: "强制 hover 外观（padding 8 + surface 底色）；默认跟随鼠标", figmaProp: "hover" },
    { name: "getItemLabel", type: "(index: number) => string", description: "每个点的无障碍名称" },
  ],
  examples: [
    { title: "圆点", code: "<Indicator total={4} selectedIndex={index} onChange={setIndex} />" },
    { title: "自动播放进度", code: '<Indicator variant="secondary" total={4} selectedIndex={index} progress={elapsed / duration} onChange={setIndex} />' },
  ],
};
