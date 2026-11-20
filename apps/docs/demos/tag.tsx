"use client";

import { CloseSmallLineIcon, CubeLineIcon } from "@domoai/icons";
import { Tag, type TagColor, type TagShape, type TagSize, type TagTone, type TagVariant } from "@domoai/ui";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

const SOFT: Exclude<TagColor, "white">[] = ["default", "accent", "black", "danger", "yellow", "blue", "purple", "pink", "orange", "teal", "lime", "orchid"];
const FILLED: Exclude<TagColor, "default" | "black">[] = ["white", "accent", "danger", "yellow", "blue", "purple", "pink", "orange", "teal", "lime", "orchid"];
const TAG_VARIANTS: TagVariant[] = ["soft", "filled"];
const TAG_SIZES: TagSize[] = ["xs", "sm", "md"];
const SHAPES: TagShape[] = ["rounded", "pill"];
const noop = () => {};

/** Figma 里不存在的组合（filled 没有 default / black，soft 没有 white）返回 null。 */
function toTone(variant: TagVariant, color: TagColor): TagTone | null {
  if (variant === "filled") return color === "default" || color === "black" ? null : { variant: "filled", color };
  return color === "white" ? null : { variant: "soft", color };
}

/** 调参面板（与 HeroUI 文档一致）：参数名即 prop 名，代码随选择实时更新。 */
function TagPlayground() {
  return (
    <Playground
      defaults={{ variant: "soft" as TagVariant, color: "default" as TagColor, size: "sm" as TagSize, shape: "rounded" as TagShape, startIcon: false, onClose: false }}
      controls={[
        { prop: "variant", type: "segmented", options: TAG_VARIANTS },
        { prop: "color", type: "select", options: (v) => (v.variant === "filled" ? FILLED : SOFT) },
        { prop: "size", type: "segmented", options: TAG_SIZES },
        { prop: "shape", type: "segmented", options: SHAPES },
        { prop: "startIcon", type: "switch" },
        { prop: "onClose", type: "switch" },
      ]}
      code={(v) => {
        if (!toTone(v.variant, v.color)) return `// variant="${v.variant}" 没有 color="${v.color}"（Figma 也没有这个组合），请换一个颜色。`;
        const attrs = [
          v.variant !== "soft" ? `variant="${v.variant}"` : "",
          v.color !== "default" ? `color="${v.color}"` : "",
          v.size !== "sm" ? `size="${v.size}"` : "",
          v.shape !== "rounded" ? `shape="${v.shape}"` : "",
          v.startIcon ? "startIcon={<CubeLineIcon />}" : "",
          v.onClose ? "onClose={remove} closeIcon={<CloseSmallLineIcon />}" : "",
        ].filter(Boolean);
        const icons = [v.onClose ? "CloseSmallLineIcon" : "", v.startIcon ? "CubeLineIcon" : ""].filter(Boolean);
        return `import { Tag } from "@domoai/ui";\n${icons.length ? `import { ${icons.join(", ")} } from "@domoai/icons";\n` : ""}\n<Tag${attrs.map((a) => ` ${a}`).join("")}>Pro</Tag>`;
      }}
    >
      {(v) => {
        const tone = toTone(v.variant, v.color);
        return tone ? (
          <Tag {...tone} size={v.size} shape={v.shape} startIcon={v.startIcon ? <CubeLineIcon /> : undefined} onClose={v.onClose ? noop : undefined} closeIcon={<CloseSmallLineIcon />}>
            Pro
          </Tag>
        ) : (
          <span className="typo-body-12-400 text-foreground-tertiary">
            variant=&quot;{v.variant}&quot; 没有 color=&quot;{v.color}&quot;，请换一个颜色
          </span>
        );
      }}
    </Playground>
  );
}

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
  playground: TagPlayground,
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
