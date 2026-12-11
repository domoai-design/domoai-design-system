import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const selectionGroupMeta: ComponentMeta = {
  name: "SelectionGroup",
  description:
    "一组选项，四种形态对应 Figma `type`：segmentedOption 分段胶囊（Monthly / Yearly）、selectableCard 平分宽度的卡片（Agent 面板的 Ratio / Resolution / Audio）、radio 单选、checkbox 多选。",
  figma: { page: "Radio", nodeId: "683:1175", url: figmaUrl("683:1175") },
  usage: {
    do: [
      "2–5 个互斥选项、切换后立即生效时用 segmentedOption（宽度随内容）。",
      "选项需要撑满面板宽度、或带 24px 图标（比例、分辨率、开关项）时用 selectableCard。",
      "需要读清楚每个选项的文字、表单里的单选 / 多选用 radio / checkbox。",
      "必须传 `aria-label`，或用 `aria-labelledby` 关联可见标题（如面板里的「Ratio」）。",
      "移动端底部平分宽度的套餐切换用 `variant=\"plain\"`。",
    ],
    dont: [
      "只有开 / 关两种状态时用 Switch。",
      "选项超过 5 个或文字很长时用 Dropdown。",
      "不要用它做页面导航，导航用 Tabs。",
    ],
  },
  props: [
    { name: "type", type: '"segmentedOption" | "selectableCard" | "radio" | "checkbox"', default: '"segmentedOption"', description: "选项形态", figmaProp: "type" },
    { name: "options", type: "{ id; label; icon?; labelIcon?; isDisabled? }[]", description: "选项列表。icon：分段 14px 在文字左侧 / 卡片 24px 在文字上方；labelIcon：卡片文字左侧 12px（Figma showLabelIcon）", figmaProp: "showIcon / showLabelIcon" },
    { name: "value / defaultValue / onChange", type: "K / K[]（checkbox）", description: "选中项（受控 / 非受控）；checkbox 为数组", figmaProp: "state=selected" },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "仅 segmentedOption：选项高度 24 / 28 / 32px（lg 为 Body/16）", figmaProp: ".SegmentedOption size" },
    { name: "variant", type: '"filled" | "plain"', default: '"filled"', description: "仅 segmentedOption：filled 有 surface/tertiary 底；plain 无底、选项平分宽度、固定 36px" },
    { name: "isDisabled", type: "boolean", default: "false", description: "整组禁用；单个选项用 option.isDisabled", figmaProp: "state=disabled" },
    { name: "aria-label / aria-labelledby", type: "string", description: "读屏用的组名（二选一，必填）" },
    { name: "columns", type: "number", description: "卡片式按 N 列网格排布、自动换行（如 4s–15s 时长 6 列）；不传则一行平分" },
  ],
  examples: [
    {
      title: "月付 / 年付",
      code: '<SelectionGroup aria-label="Billing" size="sm" value={billing} onChange={setBilling} options={[{ id: "monthly", label: "Monthly" }, { id: "yearly", label: "Yearly" }]} />',
    },
    {
      title: "Agent 面板：Ratio",
      code: '<SelectionGroup type="selectableCard" aria-label="Ratio" value={ratio} onChange={setRatio} options={[{ id: "auto", label: "Auto", icon: <RadioAutoLineIcon /> }, { id: "3:4", label: "3:4", icon: <Ratio3x4LineIcon /> }]} />',
    },
    {
      title: "Agent 面板：Resolution / Audio",
      code: '<SelectionGroup type="selectableCard" aria-label="Audio" value={audio} onChange={setAudio} options={[{ id: "on", label: "On" }, { id: "off", label: "Off" }]} />',
    },
  ],
};
