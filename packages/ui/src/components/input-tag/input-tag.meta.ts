import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const inputTagMeta: ComponentMeta = {
  name: "InputTag",
  description: "标签输入框：输入文字后回车生成标签，空输入时 Backspace 删除最后一个，点击 × 删除。支持数量上限计数、右侧图标、辅助说明与错误提示。",
  figma: { page: "InputTag", nodeId: "1509:1654", url: figmaUrl("1509:1654") },
  usage: {
    do: [
      "关键词、风格标签等「多个短文本」输入时使用。",
      "需要限制数量时传 `maxTags`，右侧会显示计数，到达上限后不能再添加。",
      "没有可见 label 时必须传 `aria-label`。",
    ],
    dont: ["从固定选项里多选用 SelectionGroup / Dropdown，不要用 InputTag。", "不要用 className 改输入框底色、圆角或高度。"],
  },
  props: [
    { name: "variant", type: '"filled" | "subtle"', default: '"filled"', description: "外观", figmaProp: "variant" },
    { name: "value / defaultValue / onChange", type: "string[] / (value: string[]) => void", description: "受控 / 非受控标签列表", figmaProp: "tagSlot" },
    { name: "placeholder", type: "string", description: "没有标签时的占位文字" },
    { name: "maxTags", type: "number", description: "最多标签数；传入后显示「当前/最大」计数", figmaProp: "showCounter" },
    { name: "allowsDuplicates", type: "boolean", default: "false", description: "是否允许重复标签" },
    { name: "endIcon", type: "ReactNode", description: "右侧 18px 图标", figmaProp: "showEndIcon" },
    { name: "helpText", type: "ReactNode", description: "辅助说明", figmaProp: "showHelpText" },
    { name: "isInvalid / errorMessage", type: "boolean / ReactNode", description: "错误态：红色描边与提示", figmaProp: "state=error" },
    { name: "isDisabled", type: "boolean", description: "禁用（整体 50% 透明度）", figmaProp: "state=disabled" },
  ],
  examples: [
    { title: "基础", code: '<InputTag aria-label="Tags" placeholder="Enter your tag" maxTags={3} helpText="Press Enter to add a tag" />' },
    { title: "初始标签", code: '<InputTag aria-label="Tags" defaultValue={["cat", "neon"]} endIcon={<DownSmallLineIcon />} />' },
    { title: "错误", code: '<InputTag aria-label="Tags" isInvalid errorMessage="Something went wrong, please try again." />' },
  ],
};
