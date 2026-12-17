"use client";

import { Spinner, type SpinnerSize } from "@domoai/ui";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

const SIZES: SpinnerSize[] = ["sm", "md", "lg"];

/** 调参面板：size 对应 Figma size；muted 演示在父元素上用 text-foreground-tertiary 弱化弧线。 */
function SpinnerPlayground() {
  return (
    <Playground
      defaults={{ size: "sm" as SpinnerSize, muted: false }}
      controls={[
        { prop: "size", type: "segmented", options: SIZES },
        { prop: "muted", type: "switch", label: "父元素 text-foreground-tertiary" },
      ]}
      code={(v) => {
        const attrs = v.size !== "sm" ? ` size="${v.size}"` : "";
        return v.muted
          ? `import { Spinner } from "@domoai/ui";\n\n<span className="text-foreground-tertiary">\n  <Spinner${attrs} />\n</span>`
          : `import { Spinner } from "@domoai/ui";\n\n<Spinner${attrs} />`;
      }}
    >
      {(v) => (
        <span className={v.muted ? "inline-flex text-foreground-tertiary" : "inline-flex"}>
          <Spinner size={v.size} />
        </span>
      )}
    </Playground>
  );
}

export const spinnerDocs: ComponentDocs = {
  compare: ["spinner"],
  preview: () => (
    <div className="flex items-center gap-4">
      {SIZES.map((s) => (
        <Spinner key={s} size={s} />
      ))}
    </div>
  ),
  playground: SpinnerPlayground,
  examples: [
    {
      id: "sizes",
      title: "尺寸",
      description:
        "sm 16 / md 24 / lg 32（外框）。圆环按图标比例四周留边：外径 14 / 21 / 28，线宽 1.5 / 2 / 2.5。和 16px 图标、正文同行用 sm，卡片 / 上传框中央用 lg。",
      code: SIZES.map((s) => `<Spinner size="${s}" />`).join("\n"),
      render: () => (
        <div className="flex items-center gap-8">
          {SIZES.map((s) => (
            <div key={s} className="flex flex-col items-center gap-3">
              <Spinner size={s} />
              <span className="typo-code-12-400 text-foreground-tertiary">{s}</span>
            </div>
          ))}
        </div>
      ),
    },
    {
      id: "muted",
      title: "弱化弧线",
      description: "弧线颜色是 currentColor，跟随父元素文字色。次要位置（列表行、会话历史）在父元素上加 text-foreground-tertiary。",
      code: `<span className="text-foreground-tertiary">\n  <Spinner />\n</span>`,
      render: () => (
        <div className="flex items-center gap-8">
          <Spinner />
          <span className="inline-flex text-foreground-tertiary">
            <Spinner />
          </span>
        </div>
      ),
    },
    {
      id: "inline",
      title: "和文字同行",
      description: "sm 与 16px 图标同尺寸，放在状态行里和文字垂直居中。",
      code: `<div className="flex items-center gap-2">\n  <Spinner aria-label="Generating" />\n  <span className="typo-body-14-400 text-foreground-secondary">Generating video…</span>\n</div>`,
      render: () => (
        <div className="flex items-center gap-2">
          <Spinner aria-label="Generating" />
          <span className="typo-body-14-400 text-foreground-secondary">Generating video…</span>
        </div>
      ),
    },
  ],
};
