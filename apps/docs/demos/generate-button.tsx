"use client";

import { GenerateButton } from "@domoai/ui";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

const COSTS = ["none", "150", "9999"] as const;
const LABELS = ["Generate", "Generieren"] as const;

/** 调参面板：cost=none 对应 Figma content=label-only；isDisabled 对应 state=disabled（hover 直接悬停预览）。 */
function GenerateButtonPlayground() {
  return (
    <Playground
      defaults={{ cost: "150" as (typeof COSTS)[number], label: "Generate" as (typeof LABELS)[number], isDisabled: false }}
      controls={[
        { prop: "cost", type: "segmented", options: COSTS },
        { prop: "label", type: "segmented", options: LABELS },
        { prop: "isDisabled", type: "switch" },
      ]}
      code={(v) => {
        const attrs = [
          v.label !== "Generate" ? `label="${v.label}"` : "",
          v.cost !== "none" ? `cost={${v.cost}}` : "",
          v.isDisabled ? "isDisabled" : "onPress={generate}",
        ].filter(Boolean);
        return `import { GenerateButton } from "@domoai/ui";\n\n<GenerateButton ${attrs.join(" ")} />`;
      }}
    >
      {(v) => (
        <GenerateButton
          label={v.label}
          cost={v.cost === "none" ? undefined : Number(v.cost)}
          isDisabled={v.isDisabled}
        />
      )}
    </Playground>
  );
}

export const generateButtonDocs: ComponentDocs = {
  compare: ["generate-button"],
  preview: () => <GenerateButton cost={150} />,
  playground: GenerateButtonPlayground,
  examples: [
    {
      id: "states",
      title: "三种情况",
      description:
        "填好后传 cost，显示「Generate ⓓ 价格」；未填写不传 cost 并 isDisabled，只显示 Generate、不可点；Relax（不扣积分）不传 cost、保持可点。",
      code: `<GenerateButton cost={150} onPress={generate} />\n<GenerateButton isDisabled />\n<GenerateButton onPress={generate} />`,
      render: () => (
        <div className="flex flex-wrap items-center gap-4">
          <GenerateButton cost={150} />
          <GenerateButton isDisabled />
          <GenerateButton />
        </div>
      ),
    },
    {
      id: "thousands",
      title: "千位分隔",
      description: "数值自动加千位逗号（9999 → 9,999）。动词和价格按文字基线对齐，价格小一档、颜色弱一档。",
      code: `<GenerateButton cost={9999} onPress={generate} />`,
      render: () => <GenerateButton cost={9999} />,
    },
    {
      id: "footer",
      title: "底部操作区",
      description:
        "放在底部操作区时用 className 给 flex-1 撑满剩余宽度；最小宽度固定为内容宽度，不会被压缩或裁切，空间不够时先收起旁边的参数。",
      code: `<div className="flex items-center gap-2">\n  {params}\n  <GenerateButton cost={150} className="flex-1" onPress={generate} />\n</div>`,
      render: () => (
        <div className="flex w-[375px] max-w-full items-center gap-2 rounded-2xl bg-background p-3">
          <span className="flex h-11 shrink-0 items-center rounded-full bg-default px-4 typo-body-14-500 text-foreground">16:9 | 5s | 720P</span>
          <GenerateButton cost={150} className="flex-1" />
        </div>
      ),
    },
  ],
};
