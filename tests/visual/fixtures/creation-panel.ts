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
