import type { Cell, Fixture } from "../types.ts";

/**
 * UploadMedia（Figma #12906:88969）：行 = type（image / video / audio），列 = web default / web hover / mobile default（比对这 9 个）/ web dragging / web playing（要真的拖动、播放才出现，用浏览器脚本检查）。
 */
const cell = (
  nodeId: string,
  label: string,
  x: number,
  y: number,
  size: number,
  props: Record<string, unknown>,
  hover = false,
): Cell => ({
  nodeId,
  label,
  x,
  y,
  w: size,
  h: size,
  state: hover ? "hover" : "default",
  props: hover ? { ...props, hoverAt: [size / 2, size / 2] } : props,
});

const AUDIO_KNOWN = "Figma 示例停在播放中的 00:01（前 10 根亮、播放线在第 10 根之后）；代码未播放时为 00:00、没有亮条、播放线在最左。波形根数、高度、间距、颜色、时间样式与 Figma 一致（把代码强制成同一状态比对：差异 ≤ 2.3%，只剩文字和 2px 波形条的抗锯齿）";

const cells: Cell[] = [
  cell("12906:88977", "default / web / image", 40, 40, 144, { type: "image", platform: "web" }),
  cell("12906:89008", "hover / web / image", 224, 40, 144, { type: "image", platform: "web" }, true),
  cell("12906:89044", "default / mobile / image", 408, 40, 113, { type: "image", platform: "mobile" }),
  cell("12906:89130", "default / web / video", 40, 224, 144, { type: "video", platform: "web" }),
  cell("12906:89104", "hover / web / video", 224, 224, 144, { type: "video", platform: "web" }, true),
  cell("12906:89141", "default / mobile / video", 408, 224, 113, { type: "video", platform: "mobile" }),
  cell("15915:3203", "default / web / audio", 40, 408, 144, { type: "audio", platform: "web" }),
  cell("15915:3286", "hover / web / audio", 224, 408, 144, { type: "audio", platform: "web" }, true),
  cell("15915:3369", "default / mobile / audio", 408, 408, 113, { type: "audio", platform: "mobile" }),
];
for (const c of cells) if ((c.props as { type: string }).type === "audio") c.knownDifference = AUDIO_KNOWN;

export const fixture: Fixture = {
  slug: "upload-media",
  title: "UploadMedia",
  figmaNode: "12906:88969",
  baseline: "upload-media.png",
  width: 929,
  height: 592,
  background: "transparent",
  tolerance: { threshold: 0.04, reason: "视频封面取自 Figma 视频 fill 的首帧导出，缩放取样和 Figma 的视频渲染有亚像素差，差异只在画面边缘" },
  cells,
};
