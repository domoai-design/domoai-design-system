"use client";

import { CubeLineIcon, InfoCircleLineIcon, OptimizeLineIcon } from "@domoai/icons";
import { Button, Tooltip, TooltipTrigger, type TooltipPlacement } from "@domoai/ui";
import type { ComponentDocs } from "./types";

const PLACEMENTS: TooltipPlacement[] = ["top", "bottom", "left", "right"];

export const tooltipDocs: ComponentDocs = {
  canvas: "page",
  compare: ["tooltip"],
  preview: () => (
    <Tooltip content="Tooltip" icon={<CubeLineIcon />}>
      <Button size="sm" variant="secondary">
        Hover me
      </Button>
    </Tooltip>
  ),
  examples: [
    {
      id: "basic",
      title: "基础",
      description: "悬停或键盘聚焦触发元素时显示。纯图标按钮仍需 aria-label。",
      code: `<Tooltip content="Upscale">
  <Button variant="ghost" isIconOnly aria-label="Upscale"><OptimizeLineIcon /></Button>
</Tooltip>`,
      render: () => (
        <Tooltip content="Upscale">
          <Button variant="ghost" isIconOnly aria-label="Upscale">
            <OptimizeLineIcon />
          </Button>
        </Tooltip>
      ),
    },
    {
      id: "icon",
      title: "带图标",
      description: "icon 对应 Figma 的 showIcon：文字右侧 16px 图标，颜色 foreground/default。",
      code: `<Tooltip content="Tooltip" icon={<CubeLineIcon />}>
  <Button variant="secondary">Hover me</Button>
</Tooltip>`,
      render: () => (
        <Tooltip content="Tooltip" icon={<CubeLineIcon />}>
          <Button variant="secondary">Hover me</Button>
        </Tooltip>
      ),
    },
    {
      id: "placement",
      title: "方向",
      description: "placement 用 HeroUI 写法，默认 top；空间不够时自动翻转。",
      code: PLACEMENTS.map((p) => `<Tooltip content="${p}" placement="${p}">…</Tooltip>`).join("\n"),
      render: () => (
        <>
          {PLACEMENTS.map((p) => (
            <Tooltip key={p} content={p} placement={p}>
              <Button variant="outline" size="sm">
                {p}
              </Button>
            </Tooltip>
          ))}
        </>
      ),
    },
    {
      id: "trigger",
      title: "普通元素触发",
      description: "图标、文字等不可聚焦的元素包一层 TooltipTrigger，键盘用户也能聚焦查看。",
      code: `<Tooltip content="Credits never expire">
  <TooltipTrigger><InfoCircleLineIcon size={16} className="text-foreground-secondary" /></TooltipTrigger>
</Tooltip>`,
      render: () => (
        <Tooltip content="Credits never expire">
          <TooltipTrigger>
            <InfoCircleLineIcon size={16} className="text-foreground-secondary" />
          </TooltipTrigger>
        </Tooltip>
      ),
    },
  ],
};
