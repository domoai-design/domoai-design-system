"use client";

import { CubeLineIcon } from "@domoai/icons";
import { Badge, BadgeAnchor, Button } from "@domoai/ui";
import type { ComponentDocs } from "./types";

export const badgeDocs: ComponentDocs = {
  compare: ["badge", "badge-type"],
  preview: () => (
    <div className="flex items-center gap-2">
      <Badge>9</Badge>
      <Badge variant="neutral">99</Badge>
      <Badge variant="dot" aria-label="New" />
    </div>
  ),
  examples: [
    {
      id: "variants",
      title: "样式",
      description: "accent：品牌色底黑字；neutral：20% 白底白字；dot：红色圆点（不显示内容）。",
      code: `<Badge>9</Badge>\n<Badge variant="neutral">9</Badge>\n<Badge variant="dot" aria-label="New" />`,
      render: () => (
        <>
          <Badge>9</Badge>
          <Badge variant="neutral">9</Badge>
          <Badge variant="dot" aria-label="New" />
        </>
      ),
    },
    {
      id: "sizes",
      title: "尺寸与位数",
      description: "md 24px（Body/14-500）/ sm 20px（Body/12-500）；dot 为 12 / 8px。单个字符为正圆，多个字符左右 4px 内边距（Figma digits 自动决定）。",
      code: `<Badge size="md">9</Badge>\n<Badge size="md">99</Badge>\n<Badge size="sm">9</Badge>\n<Badge size="sm">99</Badge>\n<Badge variant="dot" size="md" />\n<Badge variant="dot" size="sm" />`,
      render: () => (
        <>
          {(["md", "sm"] as const).map((s) => (
            <div key={s} className="flex items-center gap-2">
              <Badge size={s}>9</Badge>
              <Badge size={s}>99</Badge>
              <Badge size={s} variant="neutral">
                9
              </Badge>
              <Badge size={s} variant="neutral">
                99
              </Badge>
              <Badge size={s} variant="dot" aria-label="New" />
            </div>
          ))}
        </>
      ),
    },
    {
      id: "anchor",
      title: "挂在图标按钮上（BadgeType）",
      description: "BadgeAnchor 把 Badge 定位到右上角：计数角标外扩 5px（用 xs 15px 尺寸），红点外扩 2px。",
      code: `<BadgeAnchor>
  <Button variant="primary-white" size="sm" isIconOnly aria-label="Cube"><CubeLineIcon /></Button>
  <Badge size="xs">9</Badge>
</BadgeAnchor>
<BadgeAnchor>
  <Button variant="primary-white" size="sm" isIconOnly aria-label="Cube"><CubeLineIcon /></Button>
  <Badge variant="dot" size="sm" aria-label="New" />
</BadgeAnchor>`,
      render: () => (
        <>
          <BadgeAnchor>
            <Button variant="primary-white" size="sm" isIconOnly aria-label="Cube">
              <CubeLineIcon />
            </Button>
            <Badge size="xs">9</Badge>
          </BadgeAnchor>
          <BadgeAnchor>
            <Button variant="primary-white" size="sm" isIconOnly aria-label="Cube">
              <CubeLineIcon />
            </Button>
            <Badge variant="dot" size="sm" aria-label="New" />
          </BadgeAnchor>
        </>
      ),
    },
    {
      id: "overflow",
      title: "数量截断",
      description: "Badge 不做截断，超过两位时由业务传 99+。",
      code: `<Badge>{count > 99 ? "99+" : count}</Badge>`,
      render: () => <Badge>99+</Badge>,
    },
  ],
};
