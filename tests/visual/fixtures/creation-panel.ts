import type { Fixture } from "../types.ts";

// CreationPanel（Figma #1919:3142）：每个 type × state 变体单独一个用例（460 × 852），基线是该变体节点的 Figma 截图。
// 渲染器 cells/creation-panel.tsx 直接用文档站示例 CreationPanelPreset（同一份 spec）。
const VARIANTS: [id: string, state: "default" | "filled", nodeId: string][] = [
  ["omni-reference", "default", "8933:129763"],
  ["omni-reference", "filled", "9837:137504"],
  ["image-to-video", "default", "1919:3141"],
  ["image-to-video", "filled", "9837:138325"],
  ["i2v-seedance", "default", "4314:52028"],
  ["i2v-seedance", "filled", "9837:138964"],
  ["character-to-video", "default", "1919:3135"],
  ["character-to-video", "filled", "9837:139691"],
  ["frames-to-video", "default", "1919:3136"],
  ["frames-to-video", "filled", "9837:140079"],
  ["multi-frame", "default", "1919:3131"],
  ["multi-frame", "filled", "9837:140522"],
  ["video-to-video", "default", "1919:3134"],
  ["video-to-video", "filled", "15959:10490"],
  ["text-to-video", "default", "1919:3140"],
  ["text-to-video", "filled", "15959:10604"],
  ["talking-avatar", "default", "1919:3133"],
  ["talking-avatar", "filled", "12444:77964"],
  ["text-to-speech", "default", "1919:3138"],
  ["text-to-speech", "filled", "15959:10732"],
  ["tts-multi", "default", "1947:2104"],
  ["tts-multi", "filled", "15959:10824"],
  ["video-upscale", "default", "1919:3132"],
  ["video-upscale", "filled", "12444:75554"],
  ["text-to-image", "default", "1919:3139"],
  ["text-to-image", "filled", "15959:10976"],
  ["image-editing", "default", "1919:3137"],
  ["image-editing", "filled", "15959:11066"],
  ["image-upscale", "default", "1919:3339"],
  ["image-upscale", "filled", "15959:11171"],
];

export const fixtures: Fixture[] = VARIANTS.map(([id, state, nodeId]) => {
  const slug = `creation-panel-${id}${state === "filled" ? "-filled" : ""}`;
  return {
    slug,
    title: `CreationPanel / ${id} / ${state}`,
    figmaNode: nodeId,
    baseline: `${slug}.png`,
    width: 460,
    height: 852,
    background: "transparent",
    cells: [{ nodeId, label: `${id} ${state}`, x: 0, y: 0, w: 460, h: 852, state: "default", props: { id, state } }],
  };
});

// 手机端面板（Figma platform=mobile，375×601：面板 367×593，四周各留 4）
for (const [state, nodeId] of [["default", "15984:55519"], ["filled", "15984:96718"]] as const) {
  const slug = `creation-panel-omni-mobile${state === "filled" ? "-filled" : ""}`;
  fixtures.push({
    slug,
    title: `CreationPanel / omni-reference / mobile / ${state}`,
    figmaNode: nodeId,
    baseline: `${slug}.png`,
    width: 375,
    height: 601,
    background: "transparent",
    cells: [{ nodeId, label: `mobile ${state}`, x: 4, y: 4, w: 367, h: 593, state: "default", props: { id: "omni-reference", state, platform: "mobile" } }],
  });
}

// 提示词弹窗（Figma PromptModal 16652:30820 / 30821）。web 的 Figma 截图带阴影区（左右 26、上 16、下 20）。
// 正文 Figma 按段落排（段间距 12），代码里是用户输入的换行，所以只整体列为已知差异，头部和底栏单独比对。
const promptModal = (platform: "web" | "mobile", nodeId: string, width: number, height: number, frame: [number, number, number, number], parts: [string, string, [number, number, number, number]][]): Fixture => ({
  slug: `prompt-modal-${platform}`,
  title: `PromptModal / ${platform}`,
  figmaNode: nodeId,
  baseline: `prompt-modal-${platform}.png`,
  width,
  height,
  background: "transparent",
  cells: parts.map(([label, selector, [dx, dy, w, h]], i) => ({
    nodeId,
    label,
    x: frame[0] + dx,
    y: frame[1] + dy,
    w,
    h,
    state: "default",
    props: { part: "prompt-modal", platform, frame, render: i === 0 },
    selector: `[data-cell="0"] ${selector}`,
    ...(selector === ".domo-prompt-modal" ? { knownDifference: "正文段间距：Figma 是 12，代码里是输入的换行；头部、底栏和尺寸另有格子比对" } : {}),
  })),
});
fixtures.push(
  promptModal("web", "16652:30820", 692, 596, [20, 16, 640, 560], [
    ["whole", ".domo-prompt-modal", [0, 0, 640, 560]],
    ["title", ".domo-prompt-modal__header", [1, 1, 638, 48]],
    ["footer", ".domo-textarea__footer", [1, 495, 638, 64]],
  ]),
  promptModal("mobile", "16652:30821", 375, 429, [0, 0, 375, 429], [
    ["whole", ".domo-prompt-modal", [0, 0, 375, 429]],
    ["title", ".domo-prompt-modal__header", [0, 0, 375, 52]],
    ["footer", ".domo-textarea__footer", [0, 369, 375, 60]],
  ]),
);

// 配套部件（Figma CreationPanel 区块的 Web / Mobile）。菜单在 Dropdown 里常开，按选择器截图；
// 参数 / 开关面板的 Figma 截图带 shadow/200 的阴影区域（左右 32、上 16、下 48），格子放在 (32, 16)。
const part = (slug: string, title: string, figmaNode: string, width: number, height: number, cell: Partial<Fixture["cells"][number]>): Fixture => ({
  slug,
  title,
  figmaNode,
  baseline: `${slug}.png`,
  width,
  height,
  background: "transparent",
  cells: [{ nodeId: figmaNode, label: title, x: 0, y: 0, w: width, h: height, state: "default", props: { part: slug }, ...cell }],
});

fixtures.push(
  part("creation-function-menu-video", "CreationFunctionMenu / grid / AI Video", "15948:137816", 460, 482, { selector: ".domo-function-menu" }),
  part("creation-function-menu-image", "CreationFunctionMenu / grid / AI Image", "15948:137884", 460, 200, { selector: ".domo-function-menu" }),
  part("creation-function-menu-mobile", "CreationFunctionMenu / list", "2939:61932", 359, 368, { selector: ".domo-function-menu" }),
  part("creation-settings-video", "CreationSettings / 参数面板", "6353:54355", 508, 492, { x: 32, y: 16, w: 444, h: 428 }),
  part("creation-settings-toggles", "CreationSettings / 开关面板", "2688:6637", 324, 420, { x: 32, y: 16, w: 260, h: 356 }),
  part("creation-chatbox", "CreationChatBox", "6138:202020", 375, 56, {}),
);

// 模型菜单（Figma CreationPanel「Web」区块的视频模型菜单 16346:17429，同 1.0.0 的 1.1.2）：最多露出 5 个半 = 391、超出滚动。
// Figma 截图带 shadow/200 的阴影区（左右 32、上 16、下 48）。
fixtures.push({
  slug: "creation-model-menu",
  title: "CreationModelMenu / 图生视频（最多露出 5 个半）",
  figmaNode: "16346:17429",
  baseline: "creation-model-menu.png",
  width: 508,
  height: 455,
  background: "transparent",
  cells: [{ nodeId: "16346:17429", label: "model / DomoAI 2.6 selected", x: 32, y: 16, w: 444, h: 391, state: "default", props: { part: "creation-model-menu" }, selector: ".domo-dropdown__popover" }],
});

// 多帧模式：MoreFramesUpload（2888:38026，web 128 / mobile 67×90）与 MoreFramesPrompt（2888:38113，360 宽）
type TileVariant = "add" | "text" | "prompt" | "filled";
const tile = (nodeId: string, variant: TileVariant, size: "web" | "mobile", state: "default" | "hover" | "disabled", x: number, y: number): Fixture["cells"][number] => ({
  nodeId,
  label: `${size} / ${variant} / ${state}`,
  x,
  y,
  w: size === "web" ? 128 : 67,
  h: size === "web" ? 128 : 90,
  state: state === "hover" ? "hover" : "default",
  props: { part: "frame-tile", variant, size, disabled: state === "disabled" },
});
fixtures.push({
  slug: "creation-frame-tiles",
  title: "CreationFrame tiles（MoreFramesUpload）",
  figmaNode: "2888:38026",
  baseline: "creation-frame-tiles.png",
  width: 755,
  height: 613,
  background: "transparent",
  cells: [
    tile("2888:38036", "add", "web", "default", 20, 20),
    tile("2888:38040", "add", "web", "hover", 20, 168),
    tile("2888:38038", "add", "web", "disabled", 20, 317),
    tile("2888:38027", "text", "web", "default", 168, 20),
    tile("2888:38030", "text", "web", "hover", 168, 168),
    tile("2888:38033", "text", "web", "disabled", 168, 316),
    tile("2888:38049", "prompt", "web", "default", 316, 20),
    tile("2888:38044", "prompt", "web", "hover", 316, 168),
    tile("12805:19021", "filled", "web", "default", 168, 465),
    tile("2888:38042", "filled", "web", "hover", 20, 465),
    tile("2888:38054", "add", "mobile", "default", 494, 20),
    tile("2888:38056", "add", "mobile", "hover", 494, 168),
    tile("2888:38058", "add", "mobile", "disabled", 494, 317),
    { ...tile("2888:38060", "filled", "mobile", "default", 494, 465), knownDifference: "67×90 竖图裁切的照片重采样差异（发丝边缘）；删除 / 编辑按钮的位置和尺寸一致" },
    tile("2888:38062", "text", "mobile", "default", 581, 20),
    tile("2888:38065", "text", "mobile", "hover", 581, 168),
    tile("2888:38068", "text", "mobile", "disabled", 581, 317),
    { ...tile("2888:38071", "prompt", "mobile", "default", 668, 20), knownDifference: "末行省略：Figma 按字符截断（the conte…），浏览器 line-clamp 按单词截断（the…）；行数、字号、时长位置一致" },
    { ...tile("2888:38076", "prompt", "mobile", "hover", 668, 168), knownDifference: "末行省略：Figma 按字符截断（the conte…），浏览器 line-clamp 按单词截断（the…）；行数、字号、时长位置一致" },
  ],
});
fixtures.push({
  slug: "creation-frame-prompt",
  title: "CreationFramePrompt（MoreFramesPrompt）",
  figmaNode: "2888:38113",
  baseline: "creation-frame-prompt.png",
  width: 464,
  height: 644,
  background: "transparent",
  cells: [
    { nodeId: "2888:38114", label: "Default", x: 52, y: 44, w: 360, h: 260, state: "default", props: { part: "frame-prompt", filled: false } },
    { nodeId: "2888:38132", label: "Filled", x: 52, y: 324, w: 360, h: 260, state: "default", props: { part: "frame-prompt", filled: true } },
  ],
});
