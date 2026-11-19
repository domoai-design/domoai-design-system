import type { ComponentMeta } from "../../meta.ts";

export const stepperMeta: ComponentMeta = {
  name: "Stepper",
  description: "用减号 / 加号调整一个整数（如团队席位数）。",
  figma: {
    page: "（待补）Pricing / Team 卡片 UploadPlan",
    nodeId: "14208:80834",
    url: "https://www.figma.com/design/pOmJayvXkysQFVncy6xOfp/DomoAI-Web-UI-V3.0?node-id=14208-80834",
  },
  usage: {
    do: ["数值范围小、通常只加减几步时使用。", "用 `formatValue` 带上单位（3 Seats）。"],
    dont: ["需要直接输入大数字时用 NumberField。"],
  },
  props: [
    { name: "value", type: "number", description: "当前值（受控）" },
    { name: "onChange", type: "(value: number) => void", description: "变化回调" },
    { name: "min / max / step", type: "number", default: "0 / ∞ / 1", description: "范围与步长；到边界时对应按钮禁用（50% 透明度）" },
    { name: "formatValue", type: "(value: number) => ReactNode", description: "中间显示的文字" },
    { name: "aria-label", type: "string", description: "无障碍名称（必填）" },
  ],
  examples: [{ title: "团队席位", code: '<Stepper aria-label="Seats" value={seats} min={3} onChange={setSeats} formatValue={(v) => `${v} Seats`} />' }],
};
