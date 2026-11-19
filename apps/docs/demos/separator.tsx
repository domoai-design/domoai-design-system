"use client";

import { Separator, type SeparatorVariant } from "@domoai/ui";
import type { ComponentDocs } from "./types";

const VARIANTS: SeparatorVariant[] = ["primary", "secondary", "tertiary"];

export const separatorDocs: ComponentDocs = {
  compare: ["separator"],
  preview: () => (
    <div className="w-48">
      <Separator>OR</Separator>
    </div>
  ),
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
