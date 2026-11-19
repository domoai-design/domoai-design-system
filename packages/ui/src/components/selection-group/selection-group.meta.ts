import type { ComponentMeta } from "../../meta.ts";

export const selectionGroupMeta: ComponentMeta = {
  name: "SelectionGroup",
  description: "一组互斥选项的分段控件，选中项为白色胶囊（如 Monthly / Yearly、Basic / Standard / Pro / Team）。",
  figma: {
    page: "SelectionGroup",
    nodeId: "14192:21950",
    url: "https://www.figma.com/design/pOmJayvXkysQFVncy6xOfp/DomoAI-Web-UI-V3.0?node-id=14192-21950",
  },
  usage: {
    do: ["2–5 个互斥选项、切换后立即生效时使用。", "必须传 `aria-label` 说明这组选项是什么。", "移动端底部平分宽度的切换用 `variant=\"plain\"`。"],
    dont: ["只有开 / 关两种状态时用 Switch。", "选项超过 5 个或文字很长时用 Dropdown。", "不要用它做页面导航，导航用 Tabs。"],
  },
  props: [
    { name: "options", type: "{ id: string; label: ReactNode; isDisabled?: boolean }[]", description: "选项列表" },
    { name: "value / onChange", type: "string / (value) => void", description: "受控选中项" },
    { name: "variant", type: '"filled" | "plain"', default: '"filled"', description: "filled 有 surface/tertiary 底；plain 无底、选项平分宽度", figmaProp: "type" },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "选项高度 28 / 32 / 36px（plain 固定 36px）" },
    { name: "aria-label", type: "string", description: "必填，读屏用" },
  ],
  examples: [
    {
      title: "月付 / 年付",
      code: '<SelectionGroup aria-label="Billing" size="sm" value={billing} onChange={setBilling} options={[{ id: "monthly", label: "Monthly" }, { id: "yearly", label: "Yearly" }]} />',
    },
  ],
};
