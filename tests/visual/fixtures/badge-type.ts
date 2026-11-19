import type { Fixture } from "../types.ts";

// BadgeType：32px 白色图标块 + 右上角 count / dot 角标（Figma #1202:6965）。
// 格子向右上外扩到包含角标：count 外扩 5px，dot 外扩 2px（props.offset 为渲染时的顶部留白）。
export const fixture: Fixture = {
  slug: "badge-type",
  title: "BadgeType",
  figmaNode: "1202:6965",
  baseline: "badge-type.png",
  width: 64,
  height: 168,
  background: "transparent",
  cells: [
    { nodeId: "1202:7092", label: "count", x: 16, y: 11, w: 37, h: 37, state: "default", props: { badge: "count", offset: 5 } },
    { nodeId: "1202:7128", label: "dot", x: 16, y: 66, w: 34, h: 34, state: "default", props: { badge: "dot", offset: 2 } },
    { nodeId: "2407:5070", label: "none", x: 16, y: 120, w: 32, h: 32, state: "default", props: { badge: "none", offset: 0 } },
  ],
};
