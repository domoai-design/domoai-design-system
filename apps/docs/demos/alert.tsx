"use client";

import { HelpFillIcon } from "@domoai/icons";
import { Alert, type AlertType } from "@domoai/ui";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

const TEXT = "Due to Alipay restrictions, you can only upgrade plans after the current subscription ends and is canceled.";
const TYPES: AlertType[] = ["warning", "tip"];

/** 调参面板：type 对应 Figma type；icon 关闭 = `icon={null}`（隐藏默认的 TipsFill 图标）。 */
function AlertPlayground() {
  return (
    <Playground
      defaults={{ type: "warning" as AlertType, icon: true }}
      controls={[
        { prop: "type", type: "segmented", options: TYPES },
        { prop: "icon", type: "switch" },
      ]}
      code={(v) => {
        const attrs = [v.type !== "warning" ? `type="${v.type}"` : "", v.icon ? "" : "icon={null}"].filter(Boolean);
        return `import { Alert } from "@domoai/ui";\n\n<Alert${attrs.map((a) => ` ${a}`).join("")}>\n  ${TEXT}\n</Alert>`;
      }}
    >
      {(v) => (
        <div className="w-[352px] max-w-full">
          <Alert type={v.type} icon={v.icon ? undefined : null}>
            {TEXT}
          </Alert>
        </div>
      )}
    </Playground>
  );
}

export const alertDocs: ComponentDocs = {
  compare: ["alert"],
  preview: () => (
    <div className="w-[352px] max-w-full">
      <Alert type="warning">{TEXT}</Alert>
    </div>
  ),
  playground: AlertPlayground,
  examples: [
    {
      id: "types",
      title: "类型",
      description: "对应 Figma type：warning（黄色警示，默认）用于限制 / 风险提醒；tip（中性灰）用于一般补充说明。",
      code: TYPES.map((t) => `<Alert type="${t}">\n  ${TEXT}\n</Alert>`).join("\n"),
      render: () => (
        <div className="flex w-[352px] max-w-full flex-col gap-5">
          {TYPES.map((t) => (
            <Alert key={t} type={t}>
              {TEXT}
            </Alert>
          ))}
        </div>
      ),
    },
    {
      id: "width",
      title: "宽度与换行",
      description: "Alert 撑满父容器宽度，文字超长时自动换行，图标与文字垂直居中。",
      code: `<Alert type="tip">Relax Mode doesn't use credits.</Alert>\n<div className="w-[240px]">\n  <Alert type="warning">${TEXT}</Alert>\n</div>`,
      render: () => (
        <div className="flex w-[480px] max-w-full flex-col gap-5">
          <Alert type="tip">Relax Mode doesn&apos;t use credits.</Alert>
          <div className="w-[240px]">
            <Alert type="warning">{TEXT}</Alert>
          </div>
        </div>
      ),
    },
    {
      id: "icon",
      title: "替换 / 隐藏图标",
      description: "icon 传其他 @domoai/icons 图标（尺寸固定 14px、颜色跟随类型），传 null 隐藏。",
      code: `<Alert type="tip" icon={<HelpFillIcon />}>Not sure which plan fits? Compare plans below.</Alert>\n<Alert type="warning" icon={null}>Prices are shown in USD.</Alert>`,
      render: () => (
        <div className="flex w-[352px] max-w-full flex-col gap-5">
          <Alert type="tip" icon={<HelpFillIcon />}>
            Not sure which plan fits? Compare plans below.
          </Alert>
          <Alert type="warning" icon={null}>
            Prices are shown in USD.
          </Alert>
        </div>
      ),
    },
  ],
};
