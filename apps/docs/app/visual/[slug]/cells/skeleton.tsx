"use client";

import { SkeletonCard, SkeletonListItems, SkeletonTextContent, SkeletonUserProfile } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

/** 4 个 Skeleton fixture（skeleton-card / -text-content / -user-profile / -list-items）共用；关闭动画，对比 Figma type=start 帧。 */
export function Render({ cell }: { cell: Cell }) {
  const { preset } = cell.props as { preset: "card" | "text-content" | "user-profile" | "list-items" };
  if (preset === "card") return <SkeletonCard animationType="none" />;
  if (preset === "text-content") return <SkeletonTextContent animationType="none" />;
  if (preset === "user-profile") return <SkeletonUserProfile animationType="none" />;
  return <SkeletonListItems animationType="none" />;
}
