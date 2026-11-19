import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const radioMeta: ComponentMeta = {
  name: "Radio",
  description: "单选圆点。sm / md 两个尺寸，可带右侧文字；必须放在 RadioGroup 中使用（方向键切换）。",
  figma: { page: "Radio", nodeId: "6023:128004", url: figmaUrl("6023:128004") },
  usage: {
    do: [
      "2 个以上互斥选项、并且需要看到全部选项文字时用 RadioGroup + Radio。",
      "给 RadioGroup 传 `aria-label`（或用 aria-labelledby 关联可见标题）。",
      "只有圆点没有文字时，给 Radio 传 `aria-label`。",
    ],
    dont: [
      "可以多选的场景用 Checkbox。",
      "紧凑的分段切换（Monthly / Yearly、比例、分辨率）用 SelectionGroup。",
      "不要单独使用 Radio（必须在 RadioGroup 内）。",
    ],
  },
  props: [
    { name: "value", type: "string", description: "选项取值（必填）" },
    { name: "size", type: '"sm" | "md"', default: '"sm"', description: "圆点 16 / 20px；选中描边 1.5 / 2px，内圆 8 / 10px", figmaProp: "size" },
    { name: "isDisabled", type: "boolean", default: "false", description: "禁用（整体 50% 透明度）", figmaProp: "state=disabled" },
    { name: "children", type: "ReactNode", description: "右侧文字（Body/14-400，间距 8px），对应 Figma Radio 组件" },
    { name: "RadioGroup.value / onChange", type: "string / (value: string) => void", description: "受控选中值（也可用 defaultValue）", figmaProp: "isSelected" },
    { name: "RadioGroup.orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "横向间距 24px，纵向 12px" },
    { name: "RadioGroup.isDisabled", type: "boolean", description: "整组禁用" },
  ],
  examples: [
    {
      title: "单选组",
      code: '<RadioGroup aria-label="Quality" value={quality} onChange={setQuality}>\n  <Radio value="standard">Standard</Radio>\n  <Radio value="high">High</Radio>\n</RadioGroup>',
    },
    { title: "纵向排列", code: '<RadioGroup aria-label="Plan" orientation="vertical" defaultValue="pro">…</RadioGroup>' },
  ],
};
