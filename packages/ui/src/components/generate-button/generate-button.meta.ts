import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const generateButtonMeta: ComponentMeta = {
  name: "GenerateButton",
  description:
    "创作面板的生成按钮：「Generate ⓓ 价格」一起居中、按文字基线对齐，价格字号小一档、颜色弱一档（accent/foreground-secondary），千位加逗号。基于 Button primary / lg，可点时带顶部 1px 高光。",
  figma: { page: "CreationPanel", nodeId: "16051:8624", url: figmaUrl("16051:8624") },
  usage: {
    do: [
      "表单填好、能算出价格时传 `cost`，显示「Generate ⓓ 150」。",
      "表单未填写时不传 `cost` 并加 `isDisabled`：只显示「Generate」，不可点。",
      "开启 Relax（不扣积分）时不传 `cost`、保持可点：只显示「Generate」。",
      "数字直接传 number，组件自动加千位分隔（9999 → 9,999）。",
      "放在底部操作区时可以用 className 给 `flex-1` 撑满剩余宽度；最小宽度固定为内容宽度，不会被压缩，空间不够时先收起旁边的参数。",
    ],
    dont: [
      "不要用普通 Button 拼「Generate (150 credits)」，统一用这个组件。",
      "不要做加载 / 提交中状态：价格由前端即时算，点击后短暂不可点即可（用 `isDisabled`）。",
      "不要用 className 改颜色、高度、圆角。",
    ],
  },
  props: [
    { name: "label", type: "ReactNode", default: '"Generate"', description: "按钮文字", figmaProp: "label" },
    {
      name: "cost",
      type: "number | string",
      description: "积分价格；传了显示积分图标 + 数值（with-cost），不传只显示 label（label-only）",
      figmaProp: "cost / content",
    },
    {
      name: "isDisabled",
      type: "boolean",
      default: "false",
      description: "不可点：opacity = disabled-opacity，去掉顶部高光",
      figmaProp: "state=disabled",
    },
    { name: "onPress", type: "(e: PressEvent) => void", description: "点击生成" },
    { name: "className", type: "string", description: "仅用于布局（margin、flex、宽度）" },
  ],
  examples: [
    { title: "带价格", code: "<GenerateButton cost={150} onPress={generate} />" },
    { title: "未填写", code: "<GenerateButton isDisabled />" },
    { title: "Relax（不扣积分）", code: "<GenerateButton onPress={generate} />" },
    { title: "四位数", code: "<GenerateButton cost={9999} onPress={generate} />" },
  ],
};
