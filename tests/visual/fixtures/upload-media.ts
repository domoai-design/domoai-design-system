import type { Cell, Fixture } from "../types.ts";

/**
 * UploadMedia（Figma #12906:88969）：6 个变体。
 * 注意 Figma 中 12906:89130 / 12906:89141 都被命名为「State=hover, platform=web, type=video」，
 * 实际分别是 default / web 与 mobile 的样子，这里按实际外观比对。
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

const cells: Cell[] = [
  cell("12906:88977", "default / web / image", 20, 30, 144, { type: "image", platform: "web" }),
  cell(
    "12906:89008",
    "hover / web / image",
    192,
    30,
    144,
    { type: "image", platform: "web" },
    true,
  ),
  cell("12906:89044", "default / mobile / image", 453, 30, 113, {
    type: "image",
    platform: "mobile",
  }),
  cell("12906:89130", "default / web / video（Figma 误标为 hover）", 24, 213, 144, {
    type: "video",
    platform: "web",
  }),
  cell(
    "12906:89104",
    "hover / web / video",
    192,
    213,
    144,
    { type: "video", platform: "web" },
    true,
  ),
  cell("12906:89141", "default / mobile / video（Figma 误标为 hover / web）", 453, 213, 113, {
    type: "video",
    platform: "mobile",
  }),
];

export const fixture: Fixture = {
  slug: "upload-media",
  title: "UploadMedia",
  figmaNode: "12906:88969",
  baseline: "upload-media.png",
  width: 791,
  height: 415,
  background: "transparent",
  cells,
};
