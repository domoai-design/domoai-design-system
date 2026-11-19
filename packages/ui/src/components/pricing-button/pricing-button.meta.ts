import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const pricingButtonMeta: ComponentMeta = {
  name: "PricingButton",
  description: "价格卡里的购买按钮（Get Pro / Current）。44px 高、12px 圆角。",
  figma: { page: "Pricing", nodeId: "3508:32930", url: figmaUrl("3508:32930") },
  usage: {
    do: ["只在价格卡（Pricing）里使用，撑满卡片宽度。", "用户已订阅的套餐用 `isCurrent`，显示 Current 且不可点。"],
    dont: ["其他页面的主按钮用通用 Button，不要用 PricingButton。"],
  },
  props: [
    { name: "isCurrent", type: "boolean", default: "false", description: "当前套餐：中性底、50% 白字、不可点", figmaProp: "state=current" },
    { name: "isDisabled", type: "boolean", default: "false", description: "禁用（50% 透明度）", figmaProp: "state=disabled" },
    { name: "onPress", type: "(e: PressEvent) => void", description: "点击购买" },
  ],
  examples: [
    { title: "购买", code: "<PricingButton onPress={checkout}>Get Pro</PricingButton>" },
    { title: "当前套餐", code: "<PricingButton isCurrent>Current</PricingButton>" },
  ],
};
