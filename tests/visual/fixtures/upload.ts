import type { Cell, Fixture } from "../types.ts";

/**
 * Upload（Figma #1545:2447，2026-12-16 重排为 media × size 行、state 列的矩阵）：比对 39 个变体，坐标为子组件相对组件集的位置。
 * 跳过 state=menu-open（点击后在浮层里渲染的菜单，菜单本身见 Dropdown 用例）。
 * hover 用 props.hoverAt（相对格子的坐标）放一个不拦截事件的定位点，测试脚本悬停到该点上。
 * desktop 的 filled-landscape / filled-portrait 在 Figma 里常显按钮（代码悬停才显示），按 hover 比对。
 */
type P = Record<string, unknown>;
const c = (
  nodeId: string,
  label: string,
  x: number,
  y: number,
  w: number,
  h: number,
  props: P,
  hoverAt?: [number, number],
): Cell => ({
  nodeId,
  label,
  x,
  y,
  w,
  h,
  state: hoverAt ? "hover" : "default",
  props: hoverAt ? { ...props, hoverAt } : props,
});

const D = { size: "desktop" };
const M = { size: "mobile" };
// 列：default / hover / menu-open（不比） / uploading / filled / filled-hover / filled-landscape / filled-portrait
const COL = { default: 40, hover: 524, uploading: 1492, filled: 1976, filledHover: 2460, landscape: 2944, portrait: 3428 };
const DW = 444;
const DH = 218;
const MS = 136;
const CENTER: [number, number] = [DW / 2, DH / 2];

type Media = "image" | "video" | "audio";
function singleMediaRows(media: Media, ids: Record<string, string>, yDesktop: number, yMobile: number): Cell[] {
  const out: Cell[] = [];
  const d = { ...D, media };
  const m = { ...M, media };
  const add = (key: string, cell: (id: string) => Cell) => {
    if (ids[key]) out.push(cell(ids[key]!));
  };
  add("dDefault", (id) => c(id, `${media} / default / desktop`, COL.default, yDesktop, DW, DH, { ...d, state: "default" }));
  add("dHover", (id) => c(id, `${media} / hover / desktop`, COL.hover, yDesktop, DW, DH, { ...d, state: "default" }, [DW / 2, 80]));
  add("dUploading", (id) => c(id, `${media} / uploading / desktop`, COL.uploading, yDesktop, DW, DH, { ...d, state: "uploading" }));
  add("dFilled", (id) => c(id, `${media} / filled / desktop`, COL.filled, yDesktop, DW, DH, { ...d, state: "filled" }));
  add("dFilledHover", (id) => c(id, `${media} / filled-hover / desktop`, COL.filledHover, yDesktop, DW, DH, { ...d, state: "filled" }, CENTER));
  add("dLandscape", (id) => c(id, `${media} / filled-landscape / desktop`, COL.landscape, yDesktop, DW, DH, { ...d, state: "filled", fit: "contain", ratio: "landscape" }, CENTER));
  add("dPortrait", (id) => c(id, `${media} / filled-portrait / desktop`, COL.portrait, yDesktop, DW, DH, { ...d, state: "filled", fit: "contain", ratio: "portrait" }, CENTER));
  add("mDefault", (id) => c(id, `${media} / default / mobile`, COL.default, yMobile, MS, MS, { ...m, state: "default" }));
  add("mHover", (id) => c(id, `${media} / hover / mobile`, COL.hover, yMobile, MS, MS, { ...m, state: "default" }, [MS / 2, 40]));
  add("mUploading", (id) => c(id, `${media} / uploading / mobile`, COL.uploading, yMobile, MS, MS, { ...m, state: "uploading" }));
  add("mFilled", (id) => c(id, `${media} / filled / mobile`, COL.filled, yMobile, MS, MS, { ...m, state: "filled" }));
  add("mLandscape", (id) => c(id, `${media} / filled-landscape / mobile`, COL.landscape, yMobile, 351, DH, { ...m, state: "filled", fit: "contain", ratio: "landscape" }));
  add("mPortrait", (id) => c(id, `${media} / filled-portrait / mobile`, COL.portrait, yMobile, 351, DH, { ...m, state: "filled", fit: "contain", ratio: "portrait" }));
  return out;
}

const R2V_D = { ...D, media: "r2v" };
const R2V_M = { ...M, media: "r2v" };
const cells: Cell[] = [
  ...singleMediaRows(
    "image",
    { dDefault: "1545:2448", dHover: "9777:46420", dUploading: "1545:2455", dFilled: "15851:322", dFilledHover: "1545:2464", dLandscape: "15824:206", dPortrait: "15824:218", mDefault: "1784:2103", mHover: "9777:46452", mUploading: "1784:2113", mFilled: "2658:6707", mLandscape: "15824:230", mPortrait: "15824:242" },
    40,
    341,
  ),
  ...singleMediaRows(
    "video",
    { dDefault: "15856:363", dHover: "15856:376", dUploading: "15856:438", dFilled: "12459:80094", dFilledHover: "12446:80077", dLandscape: "15856:7775", dPortrait: "15856:7788", mDefault: "15856:447", mHover: "15856:458", mUploading: "15856:469", mFilled: "12906:88439", mLandscape: "15856:7801", mPortrait: "15856:7814" },
    607,
    908,
  ),
  ...singleMediaRows(
    "audio",
    { dDefault: "15856:478", dHover: "15856:491", dUploading: "15856:553", dFilled: "2658:6696", dFilledHover: "15913:28", mDefault: "15856:562", mHover: "15856:573", mUploading: "15856:584", mFilled: "1784:2122" },
    1174,
    1475,
  ),
  c("9777:44725", "r2v / default / desktop", COL.default, 1659, DW, DH, { ...R2V_D, state: "default" }),
  c("9777:44750", "r2v / hover / desktop", COL.hover, 1659, DW, DH, { ...R2V_D, state: "default" }, [DW / 2, 150]),
  c("15856:7442", "r2v / uploading / desktop", COL.uploading, 1659, DW, 144, { ...R2V_D, state: "uploading" }),
  // 第二行第二格的视频是 hover 态（显示替换 / 编辑按钮）
  c("9777:47291", "r2v / filled / desktop", COL.filled, 1659, DW, 444, { ...R2V_D, state: "filled" }, [222, 222]),
  c("15856:593", "r2v / default / mobile", COL.default, 2143, MS, MS, { ...R2V_M, state: "default" }),
  c("15856:604", "r2v / hover / mobile", COL.hover, 2143, MS, MS, { ...R2V_M, state: "default" }, [MS / 2, 40]),
  c("15856:7739", "r2v / uploading / mobile", COL.uploading, 2143, 351, 113, { ...R2V_M, state: "uploading" }),
  c("15856:7569", "r2v / filled / mobile", COL.filled, 2143, 351, 351, { ...R2V_M, state: "filled" }),
];

/** 已知差异（Figma 自身问题，代码不跟随） */
const KNOWN: Record<string, string> = {
  "1784:2122": "Figma 示例停在播放中的 00:01（前 10 根亮、播放线在第 10 根之后）；代码未播放时为 00:00、没有亮条、播放线在最左。波形根数、高度、间距、颜色、时间样式与 Figma 一致（把代码强制成同一状态比对：差异 ≤ 2.3%，只剩文字和 2px 波形条的抗锯齿）",
  "9777:44750":
    "按 Web UI 原型 12428:177864（2026-12-11 确认）：悬停空白处图标组不动，只有悬停单张图标时放大，见 upload-r2v-icon-hover；本变体（整体上移、变亮）待 Figma 同步",
};
for (const cell of cells) if (KNOWN[cell.nodeId]) cell.knownDifference = KNOWN[cell.nodeId];

export const fixture: Fixture = {
  slug: "upload",
  title: "Upload",
  figmaNode: "1545:2447",
  baseline: "upload.png",
  width: 3912,
  height: 2534,
  background: "transparent",
  tolerance: { threshold: 0.04, reason: "视频封面取自 Figma 视频 fill 的首帧导出，缩放取样和 Figma 的视频渲染有亚像素差，差异只在画面边缘" },
  cells,
};

/**
 * r2v 图标组悬停动效的终态（Figma Web UI A018 Upload 原型 12428:177864，组件集 8810:43228）：
 * default / icon-hover-1（视频卡）/ icon-hover-2（音频卡）/ icon-hover-3（图片卡）。
 * 基准图：图标区域（x 130–320、y 10–106）取自 Web UI 变体导出（底色 rgb 18），其余取自设计系统 r2v default（Web UI 文件的标题仍是旧的 60% 白）。
 * 测试时关掉了过渡，比的是停稳后的位置和尺寸；过渡本身（Bouncy 弹簧 / ease-out 250ms）见 upload.tsx R2vIcons。
 */
const R2V = { ...D, media: "r2v", state: "default" };
export const r2vIconHoverFixture: Fixture = {
  slug: "upload-r2v-icon-hover",
  title: "Upload r2v 图标悬停（Web UI 原型）",
  figmaNode: "8810:43228",
  baseline: "upload-r2v-icon-hover.png",
  knownDifference:
    "Web UI 原型 12428:177864 仍是旧版（带 Assets 按钮、高 220），DS 已去掉 Assets 按钮（2026-12-17 定方案 A），图标组和文字整体下移；悬停放大逻辑未变，原型同步后重新导出基准图",
  width: 948,
  height: 500,
  background: "rgb(18 18 18)",
  cells: [
    c("8810:43153", "default", 20, 20, 444, 220, R2V),
    c("8815:117", "icon-hover-1（视频卡）", 484, 20, 444, 220, R2V, [181, 66]),
    c("8815:135", "icon-hover-2（音频卡）", 20, 260, 444, 220, R2V, [263, 66]),
    c("8815:153", "icon-hover-3（图片卡）", 484, 260, 444, 220, R2V, [222, 63]),
  ],
};
