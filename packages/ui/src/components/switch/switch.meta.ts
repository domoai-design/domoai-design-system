import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const switchMeta: ComponentMeta = {
  name: "Switch",
  description: "两种状态之间立即切换的开关（如月付 / 年付）。sm / md / lg 三个尺寸；开为 accent 轨道，关为白 10% 轨道，禁用 50%。",
  figma: { page: "Switch", nodeId: "1347:6258", url: figmaUrl("1347:6258") },
  usage: {
    do: ["切换后立即生效的设置用 Switch。", "开关旁边有文字说明时，给 Switch 传 `aria-label`。"],
    dont: ["需要“确认 / 提交”才生效的选项不要用 Switch，用 Checkbox。", "三个以上的互斥选项用 SelectionGroup。"],
  },
  props: [
    { name: "size", type: '"sm" | "md" | "lg"', default: '"sm"', description: "轨道 40×24 / 48×28 / 56×32px，滑块 16 / 20 / 24px", figmaProp: "size" },
    { name: "isSelected", type: "boolean", description: "受控：是否打开", figmaProp: "isSelected" },
    { name: "defaultSelected", type: "boolean", description: "非受控初始值" },
    { name: "onChange", type: "(isSelected: boolean) => void", description: "切换回调" },
    { name: "isDisabled", type: "boolean", default: "false", description: "禁用（50% 透明度）", figmaProp: "state=disabled" },
  ],
  examples: [
    { title: "月付 / 年付", code: '<Switch aria-label="Yearly billing" isSelected={yearly} onChange={setYearly} />' },
    { title: "尺寸", code: '<Switch aria-label="Auto upscale" size="lg" defaultSelected />' },
  ],
};
