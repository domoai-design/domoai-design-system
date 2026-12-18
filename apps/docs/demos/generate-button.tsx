"use client";

import { AdjustLineIcon, DurationLineIcon, RadioAutoLineIcon, Resolution720pLineIcon } from "@domoai/icons";
import { Button, CreationFooter, CreationPanelParams, CreationSettingsPopover, GenerateButton, Popover } from "@domoai/ui";
import { Playground } from "../site/playground";
import { TogglesContent, VideoSettingsContent } from "./creation-panel-parts";
import type { ComponentDocs } from "./types";

/**
 * 电脑端底部操作栏（Figma CreationFooter 区块用法示例「英语 · 150：全部显示」16127:10714，同 CreationPanel 的 ButtonArea）：
 * 参数设置按钮（开关浮层）→ 参数摘要（参数浮层）→ GenerateButton 占剩余宽度。
 */
function FooterExample() {
  return (
    <CreationFooter className="w-[460px] max-w-full">
      <Popover>
        <Button variant="secondary" size="lg" isIconOnly aria-label="More settings">
          <AdjustLineIcon />
        </Button>
        <CreationSettingsPopover size="sm" aria-label="More settings" className="w-[260px]">
          <TogglesContent />
        </CreationSettingsPopover>
      </Popover>
      <Popover>
        <CreationPanelParams
          items={[
            { icon: <RadioAutoLineIcon />, label: "Auto" },
            { icon: <DurationLineIcon />, label: "30s" },
            { icon: <Resolution720pLineIcon />, label: "720P" },
          ]}
        />
        <CreationSettingsPopover aria-label="Video settings">
          <VideoSettingsContent />
        </CreationSettingsPopover>
      </Popover>
      <GenerateButton cost={150} className="flex-1" />
    </CreationFooter>
  );
}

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
  compare: ["generate-button", "creation-footer-web"],
  // 底部操作区示例里有参数 / 开关浮层（surface 底），用页面背景才能和操作栏、浮层分开
  canvas: "page",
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
        "GenerateButton 放在底部操作栏最右，用 className 给 flex-1 占满剩余宽度；最小宽度固定为内容宽度，不会被压缩或裁切。电脑端顺序：参数设置按钮（开关浮层）→ 参数摘要 CreationPanelParams（参数浮层）→ GenerateButton，在 CreationPanel 里直接放进 footer 插槽（插槽自带这层操作栏样式），单独展示时用 CreationFooter。手机端用 CreationFooterMobile（参数胶囊 + GenerateButton），见 CreationPanel「移动端：底部操作区」。",
      code: `{/* 在 CreationPanel 里放进 footer={<>…</>}；单独展示时外面包 CreationFooter */}
<CreationFooter className="w-[460px]">
  <Popover>
    <Button variant="secondary" size="lg" isIconOnly aria-label="More settings">
      <AdjustLineIcon />
    </Button>
    <CreationSettingsPopover size="sm" aria-label="More settings" className="w-[260px]">
      <CreationSettingsToggle title="No Watermark" isSelected={noWatermark} onChange={setNoWatermark} />
      {/* … */}
    </CreationSettingsPopover>
  </Popover>
  <Popover>
    <CreationPanelParams
      items={[
        { icon: <RadioAutoLineIcon />, label: "Auto" },
        { icon: <DurationLineIcon />, label: "30s" },
        { icon: <Resolution720pLineIcon />, label: "720P" },
      ]}
    />
    <CreationSettingsPopover aria-label="Video settings">
      <CreationSettingsSection label="Ratio">
        <SelectionGroup type="selectableCard" aria-label="Ratio" value={ratio} onChange={setRatio} options={ratioOptions} />
      </CreationSettingsSection>
      {/* … */}
    </CreationSettingsPopover>
  </Popover>
  <GenerateButton cost={150} className="flex-1" onPress={generate} />
</CreationFooter>`,
      render: () => <FooterExample />,
    },
  ],
};
