import type { Cell, Fixture } from "../types.ts";

// Skeleton：4 个组件集，各取 type=start 帧（扫光高光在色块左侧外面，静止时只显示色块）。渲染时关闭动画。
// 4 个 fixture 共用一个渲染器 cells/skeleton.tsx（按 props.preset 区分）。
const make = (slug: string, title: string, figmaNode: string, width: number, height: number, cell: Omit<Cell, "state" | "label" | "props">, preset: string): Fixture => ({
  slug,
  title,
  figmaNode,
  baseline: `${slug}.png`,
  width,
  height,
  background: "transparent",
  cells: [{ ...cell, label: "type=start", state: "default", props: { preset } }],
});

export const fixtures: Fixture[] = [
  make("skeleton-card", "SkeletonCard", "11063:228408", 326, 152, { nodeId: "11063:228409", x: 16, y: 16, w: 130, h: 120 }, "card"),
  make("skeleton-text-content", "SkeletonTextContent", "11063:228425", 364, 86, { nodeId: "11063:228426", x: 16, y: 16, w: 149, h: 54 }, "text-content"),
  make("skeleton-user-profile", "SkeletonUserProfile", "11063:228456", 294, 56, { nodeId: "11063:228457", x: 16, y: 16, w: 97, h: 24 }, "user-profile"),
  make("skeleton-list-items", "SkeletonListItems", "11063:228481", 580, 125, { nodeId: "11063:228482", x: 16, y: 16, w: 239, h: 88 }, "list-items"),
];
