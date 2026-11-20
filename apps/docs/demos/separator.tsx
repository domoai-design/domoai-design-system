"use client";

import { Separator, type SeparatorOrientation, type SeparatorVariant } from "@domoai/ui";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

const VARIANTS: SeparatorVariant[] = ["primary", "secondary", "tertiary"];

const ORIENTATIONS: SeparatorOrientation[] = ["horizontal", "vertical"];

/**
 * 调参面板：variant / orientation 对应 Figma 同名属性；children 对应 showText + text（中间文字 "OR"）。
 * 竖向分割线撑满父容器高度，代码里带上给它高度的 flex 容器。
 */
function SeparatorPlayground() {
  return (
    <Playground
      defaults={{ variant: "primary" as SeparatorVariant, orientation: "horizontal" as SeparatorOrientation, children: false }}
      controls={[
        { prop: "variant", type: "segmented", options: VARIANTS },
        { prop: "orientation", type: "segmented", options: ORIENTATIONS },
        { prop: "children", type: "switch" },
      ]}
      code={(v) => {
        const attrs = [v.variant !== "primary" ? `variant="${v.variant}"` : "", v.orientation !== "horizontal" ? `orientation="${v.orientation}"` : ""].filter(Boolean);
        const open = `<Separator${attrs.map((a) => ` ${a}`).join("")}`;
        const el = v.children ? `${open}>OR</Separator>` : `${open} />`;
        const body = v.orientation === "vertical" ? `<div className="flex h-40">\n  ${el}\n</div>` : el;
        return `import { Separator } from "@domoai/ui";\n\n${body}`;
      }}
    >
      {(v) =>
        v.orientation === "vertical" ? (
          <div className="flex h-40">
            <Separator variant={v.variant} orientation="vertical">
              {v.children ? "OR" : undefined}
            </Separator>
          </div>
        ) : (
          <div className="w-full max-w-sm">
            <Separator variant={v.variant}>{v.children ? "OR" : undefined}</Separator>
          </div>
        )
      }
    </Playground>
  );
}

export const separatorDocs: ComponentDocs = {
  compare: ["separator"],
  preview: () => (
    <div className="w-48">
      <Separator>OR</Separator>
    </div>
  ),
  playground: SeparatorPlayground,
  examples: [
    {
      id: "variants",
      title: "强度",
      description: "primary：border（20% 白）/ secondary：border-secondary（10%）/ tertiary：border-tertiary（5%）。",
      code: VARIANTS.map((v) => `<Separator variant="${v}" />`).join("\n"),
      render: () => (
        <div className="flex w-full max-w-sm flex-col gap-6">
          {VARIANTS.map((v) => (
            <Separator key={v} variant={v} />
          ))}
        </div>
      ),
    },
    {
      id: "with-text",
      title: "带文字",
      description: "文字 Body/12-500、40% 白，左右留 12px。常用于登录方式之间的 OR。",
      code: VARIANTS.map((v) => `<Separator variant="${v}">OR</Separator>`).join("\n"),
      render: () => (
        <div className="flex w-full max-w-sm flex-col gap-6">
          {VARIANTS.map((v) => (
            <Separator key={v} variant={v}>
              OR
            </Separator>
          ))}
        </div>
      ),
    },
    {
      id: "vertical",
      title: "竖向",
      description: "放在 flex 行中，高度跟随父容器；带文字时文字上下留 8px。",
      code: `<div className="flex h-6 items-center gap-3">
  <span>Images</span>
  <Separator orientation="vertical" />
  <span>Videos</span>
</div>
<div className="flex h-40">
  <Separator orientation="vertical">OR</Separator>
</div>`,
      render: () => (
        <div className="flex items-center gap-10">
          <div className="flex h-6 items-center gap-3 typo-body-14-400 text-foreground-secondary">
            <span>Images</span>
            <Separator orientation="vertical" />
            <span>Videos</span>
          </div>
          <div className="flex h-40">
            {VARIANTS.map((v) => (
              <Separator key={v} variant={v} orientation="vertical">
                OR
              </Separator>
            ))}
          </div>
        </div>
      ),
    },
  ],
};
