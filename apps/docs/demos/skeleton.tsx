"use client";

import { Button, Skeleton, SkeletonCard, SkeletonListItems, SkeletonTextContent, SkeletonUserProfile, type SkeletonAnimation } from "@domoai/ui";
import { useState } from "react";
import type { ComponentDocs } from "./types";

const ANIMATIONS: SkeletonAnimation[] = ["shimmer", "pulse", "none"];

function AnimationDemo() {
  const [anim, setAnim] = useState<SkeletonAnimation>("shimmer");
  return (
    <div className="flex flex-col items-start gap-5">
      <div className="flex gap-1">
        {ANIMATIONS.map((a) => (
          <Button key={a} size="xs" variant={a === anim ? "primary-white" : "secondary"} onPress={() => setAnim(a)}>
            {a}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap items-start gap-8">
        <SkeletonCard animationType={anim} className="w-[130px]" />
        <SkeletonListItems animationType={anim} className="w-[239px]" />
      </div>
    </div>
  );
}

export const skeletonDocs: ComponentDocs = {
  compare: ["skeleton-card", "skeleton-text-content", "skeleton-user-profile", "skeleton-list-items"],
  preview: () => <SkeletonListItems className="w-[239px]" />,
  examples: [
    {
      id: "presets",
      title: "预设组合",
      description: "对应 Figma 4 个组件集：SkeletonCard、SkeletonTextContent、SkeletonUserProfile、SkeletonListItems。宽度跟随父容器（下方按 Figma 宽度示例）。",
      code: `<SkeletonCard className="w-[130px]" />\n<SkeletonTextContent className="w-[149px]" />\n<SkeletonUserProfile />\n<SkeletonListItems className="w-[239px]" />`,
      render: () => (
        <div className="flex flex-wrap items-start gap-10">
          <SkeletonCard className="w-[130px]" />
          <SkeletonTextContent className="w-[149px]" />
          <SkeletonUserProfile />
          <SkeletonListItems className="w-[239px]" />
        </div>
      ),
    },
    {
      id: "count",
      title: "行数",
      description: "SkeletonTextContent 用 lines、SkeletonListItems 用 rows 控制行数，按真实内容的条数设置。",
      code: `<SkeletonTextContent lines={3} />\n<SkeletonListItems rows={5} />`,
      render: () => (
        <div className="flex flex-wrap items-start gap-10">
          <SkeletonTextContent lines={3} className="w-[200px]" />
          <SkeletonListItems rows={5} className="w-[280px]" />
        </div>
      ),
    },
    {
      id: "animation",
      title: "动画",
      description: "shimmer（默认）：Figma type=start → end 两帧之间的扫光；pulse：呼吸；none：静止（等于 start 帧）。",
      code: ANIMATIONS.map((a) => `<SkeletonCard animationType="${a}" />`).join("\n"),
      render: () => <AnimationDemo />,
    },
    {
      id: "custom",
      title: "用基础 Skeleton 拼装",
      description: "预设不合适时按真实布局拼：尺寸用 className，圆角用 radius（xs 文本行 / md 图片图标 / full 头像）。",
      code: `<div className="flex w-[280px] flex-col gap-3">\n  <Skeleton className="aspect-video w-full" />\n  <div className="flex items-center gap-2">\n    <Skeleton radius="full" className="size-8" />\n    <div className="flex flex-1 flex-col gap-1.5">\n      <Skeleton radius="xs" className="h-1.5 w-2/3" />\n      <Skeleton radius="xs" className="h-1.5 w-1/3" />\n    </div>\n  </div>\n</div>`,
      render: () => (
        <div className="flex w-[280px] flex-col gap-3">
          <Skeleton className="aspect-video w-full" />
          <div className="flex items-center gap-2">
            <Skeleton radius="full" className="size-8" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton radius="xs" className="h-1.5 w-2/3" />
              <Skeleton radius="xs" className="h-1.5 w-1/3" />
            </div>
          </div>
        </div>
      ),
    },
  ],
};
