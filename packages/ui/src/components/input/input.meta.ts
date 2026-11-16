import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const inputMeta: ComponentMeta = {
  name: "Input",
  description: "单行文本输入。3 种外观，支持左右图标、右侧文字操作（如获取验证码）、辅助说明与错误提示。",
  figma: { page: "Input", nodeId: "663:13773", url: figmaUrl("663:13773") },
  usage: {
    do: [
      "默认用 `filled`；放在半透明 / 图片背景上用 `subtle`；需要强调边界时用 `outline`。",
      "没有可见 label 时必须传 `aria-label`。",
      "验证码等文字操作用 `suffix={<InputAction>…</InputAction>}`。",
    ],
    dont: ["不要用 className 改输入框高度、底色或描边。", "多行输入用 TextArea，不要用 Input。"],
  },
  props: [
    { name: "variant", type: '"filled" | "subtle" | "outline"', default: '"filled"', description: "外观", figmaProp: "variant" },
    { name: "placeholder", type: "string", description: "占位文字" },
    { name: "startIcon", type: "ReactNode", description: "左侧 16px 图标", figmaProp: "showStartIcon" },
    { name: "endIcon", type: "ReactNode", description: "右侧 16px 图标 / 图标按钮", figmaProp: "showEndIcon" },
    { name: "suffix", type: "ReactNode", description: "右侧文字操作", figmaProp: "showSuffix" },
    { name: "helpText", type: "ReactNode", description: "辅助说明", figmaProp: "showHelpText" },
    { name: "isInvalid / errorMessage", type: "boolean / ReactNode", description: "错误态：红色描边、红色文字与提示", figmaProp: "state=error" },
    { name: "isDisabled", type: "boolean", description: "禁用（整体 50% 透明度）", figmaProp: "state=disabled" },
    { name: "value / defaultValue / onChange", type: "string / (value: string) => void", description: "受控 / 非受控值（React Aria TextField）" },
  ],
  examples: [
    { title: "基础", code: '<Input aria-label="Name" placeholder="Enter your content" />' },
    { title: "验证码", code: '<Input aria-label="Code" placeholder="Code" suffix={<InputAction>Get code</InputAction>} />' },
    { title: "错误", code: '<Input aria-label="Email" isInvalid errorMessage="Something went wrong, please try again." />' },
  ],
};
