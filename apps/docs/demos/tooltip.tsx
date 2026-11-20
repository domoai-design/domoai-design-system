"use client";

import { CubeLineIcon, InfoCircleLineIcon, OptimizeLineIcon, UpgradeFillIcon } from "@domoai/icons";
import { Button, Tooltip, TooltipTrigger, type TooltipPlacement } from "@domoai/ui";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

const PLACEMENTS: TooltipPlacement[] = ["top", "bottom", "left", "right"];

const PG_PLACEMENTS: TooltipPlacement[] = ["top", "top start", "top end", "bottom", "bottom start", "bottom end", "left", "right"];

/**
 * 调参面板：placement / icon（Figma showIcon）/ isDisabled；isOpen 打开时提示常显，方便看不同方向（关闭时为非受控，悬停或聚焦显示）。
 */
function TooltipPlayground() {
  return (
    <Playground
      canvas="page"
      defaults={{ placement: "top" as TooltipPlacement, icon: false, isOpen: false, isDisabled: false }}
      controls={[
        { prop: "placement", type: "select", options: PG_PLACEMENTS },
        { prop: "icon", type: "switch" },
        { prop: "isOpen", type: "switch" },
        { prop: "isDisabled", type: "switch" },
      ]}
      code={(v) => {
        const attrs = [
          `content="Upscale"`,
          v.icon ? "icon={<UpgradeFillIcon />}" : "",
          v.placement !== "top" ? `placement="${v.placement}"` : "",
          v.isOpen ? "isOpen" : "",
          v.isDisabled ? "isDisabled" : "",
        ].filter(Boolean);
        const icons = ["OptimizeLineIcon", ...(v.icon ? ["UpgradeFillIcon"] : [])];
        return `import { Button, Tooltip } from "@domoai/ui";\nimport { ${icons.join(", ")} } from "@domoai/icons";\n\n<Tooltip ${attrs.join(" ")}>\n  <Button variant="secondary" isIconOnly aria-label="Upscale">\n    <OptimizeLineIcon />\n  </Button>\n</Tooltip>`;
      }}
    >
      {(v) => (
        <Tooltip
          key={String(v.isOpen)}
          content="Upscale"
          icon={v.icon ? <UpgradeFillIcon /> : undefined}
          placement={v.placement}
          isOpen={v.isOpen || undefined}
          isDisabled={v.isDisabled}
        >
          <Button variant="secondary" isIconOnly aria-label="Upscale">
            <OptimizeLineIcon />
          </Button>
        </Tooltip>
      )}
    </Playground>
  );
}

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
  playground: TooltipPlayground,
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
      description: "图标、文字等不可聚焦的元素包一层 TooltipTrigger，键盘用户也能聚焦查看。包住纯图标时要传 aria-label（读屏名称）。",
      code: `<Tooltip content="Credits never expire">
  <TooltipTrigger aria-label="More info"><InfoCircleLineIcon size={16} className="text-foreground-secondary" /></TooltipTrigger>
</Tooltip>`,
      render: () => (
        <Tooltip content="Credits never expire">
          <TooltipTrigger aria-label="More info">
            <InfoCircleLineIcon size={16} className="text-foreground-secondary" />
          </TooltipTrigger>
        </Tooltip>
      ),
    },
  ],
};
