import type { Fixture } from "../types.ts";

// CreationPanel（Figma #1919:3142）：每个 type × state 变体单独一个用例（460 × 852），基线是该变体节点的 Figma 截图。
// 渲染器 cells/creation-panel.tsx 直接用文档站示例 CreationPanelPreset（同一份 spec）。
const VARIANTS: [id: string, state: "default" | "filled", nodeId: string][] = [
  ["omni-reference", "default", "8933:129763"],
  ["omni-reference", "filled", "9837:137504"],
  ["image-to-video", "default", "1919:3141"],
  ["image-to-video", "filled", "9837:138325"],
  ["i2v-seedance", "default", "4314:52028"],
  ["character-to-video", "default", "1919:3135"],
  ["character-to-video", "filled", "9837:139691"],
  ["frames-to-video", "default", "1919:3136"],
  ["frames-to-video", "filled", "9837:140079"],
  ["multi-frame", "default", "1919:3131"],
  ["multi-frame", "filled", "9837:140522"],
  ["video-to-video", "default", "1919:3134"],
  ["text-to-video", "default", "1919:3140"],
  ["talking-avatar", "default", "1919:3133"],
  ["talking-avatar", "filled", "12444:77964"],
  ["text-to-speech", "default", "1919:3138"],
  ["tts-multi", "default", "1947:2104"],
  ["video-upscale", "default", "1919:3132"],
  ["video-upscale", "filled", "12444:75554"],
  ["text-to-image", "default", "1919:3139"],
  ["image-editing", "default", "1919:3137"],
  ["image-upscale", "default", "1919:3339"],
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
  part("creation-function-menu-video", "CreationFunctionMenu / grid / AI Video", "3036:144629", 460, 388, { selector: ".domo-function-menu" }),
  part("creation-function-menu-image", "CreationFunctionMenu / grid / AI Image", "3036:144603", 460, 200, { selector: ".domo-function-menu" }),
  part("creation-function-menu-mobile", "CreationFunctionMenu / list", "2939:61932", 359, 368, { selector: ".domo-function-menu" }),
  part("creation-settings-video", "CreationSettings / 参数面板", "6353:54355", 508, 492, { x: 32, y: 16, w: 444, h: 428 }),
  part("creation-settings-toggles", "CreationSettings / 开关面板", "2688:6637", 324, 420, { x: 32, y: 16, w: 260, h: 356 }),
  part("creation-chatbox", "CreationChatBox", "6138:202020", 375, 56, {}),
);
