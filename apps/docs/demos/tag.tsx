"use client";

import { CubeLineIcon } from "@domoai/icons";
import { Tag, type TagColor } from "@domoai/ui";
import type { ComponentDocs } from "./types";

const SOFT: Exclude<TagColor, "white">[] = ["default", "accent", "black", "danger", "yellow", "blue", "purple", "pink", "orange", "teal", "lime", "orchid"];
const FILLED: Exclude<TagColor, "default" | "black">[] = ["white", "accent", "danger", "yellow", "blue", "purple", "pink", "orange", "teal", "lime", "orchid"];

export const tagDocs: ComponentDocs = {
  compare: [],
  preview: () => (
    <div className="flex gap-2">
      <Tag color="accent">NEW</Tag>
      <Tag variant="filled" color="purple">
        Pro
      </Tag>
    </div>
  ),
  examples: [
    {
      id: "soft",
      title: "Soft（浅色底）",
      code: SOFT.map((c) => `<Tag color="${c}">${c}</Tag>`).join("\n"),
      render: () => (
        <>
          {SOFT.map((c) => (
            <Tag key={c} color={c}>
              {c}
            </Tag>
          ))}
        </>
      ),
    },
    {
      id: "filled",
      title: "Filled（实色底）",
      code: FILLED.map((c) => `<Tag variant="filled" color="${c}">${c}</Tag>`).join("\n"),
      render: () => (
        <>
          {FILLED.map((c) => (
            <Tag key={c} variant="filled" color={c}>
              {c}
            </Tag>
          ))}
        </>
      ),
    },
    {
      id: "pill",
      title: "全圆角（pill）",
      description: "shape=\"pill\"：全圆角胶囊，用于营销场景（如 Pricing 卡片的活动折扣标签）。",
      code: `<Tag size="xs" shape="pill" variant="filled" color="yellow">Save 37%</Tag>\n<Tag size="sm" shape="pill" color="accent">Relax Unlimited</Tag>`,
      render: () => (
        <>
          <Tag size="xs" shape="pill" variant="filled" color="yellow">
            Save 37%
          </Tag>
          <Tag size="sm" shape="pill" color="accent">
            Relax Unlimited
          </Tag>
        </>
      ),
    },
    {
      id: "sizes",
      title: "尺寸",
      description: "xs 18px / sm 26px（默认）/ md 32px。",
      code: `<Tag size="xs" color="accent">NEW</Tag>\n<Tag size="sm" color="accent">NEW</Tag>\n<Tag size="md" color="accent">NEW</Tag>`,
      render: () => (
        <>
          <Tag size="xs" color="accent">NEW</Tag>
          <Tag size="sm" color="accent">NEW</Tag>
          <Tag size="md" color="accent">NEW</Tag>
        </>
      ),
    },
    {
      id: "icon",
      title: "带图标",
      code: `<Tag color="blue" startIcon={<CubeLineIcon />}>Model</Tag>`,
      render: () => (
        <>
          <Tag size="xs" color="blue" startIcon={<CubeLineIcon />}>Model</Tag>
          <Tag color="blue" startIcon={<CubeLineIcon />}>Model</Tag>
          <Tag size="md" color="blue" startIcon={<CubeLineIcon />}>Model</Tag>
        </>
      ),
    },
  ],
};
