import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const sliderMeta: ComponentMeta = {
  name: "Slider",
  description: "在几个固定档位之间拖动选择（如 Pro 套餐的 8,000 / 16,000 / 24,000 Credits）。",
  figma: { page: "Slider", nodeId: "7464:116703", url: figmaUrl("7464:116703") },
  usage: {
    do: ["档位不多（2–6 个）、需要直观对比大小时使用。", "选中档位的标签可以带图标（`activeIcon`）。"],
    dont: ["连续数值（音量、速度）请等连续型 Slider 变体，不要用分档模拟。"],
  },
  props: [
    { name: "marks", type: "{ label: ReactNode; activeIcon?: ReactNode }[]", description: "档位与下方标签" },
    { name: "value", type: "number", description: "当前档位序号（受控，从 0 开始）" },
    { name: "onChange", type: "(index: number) => void", description: "切换档位" },
    { name: "aria-label", type: "string", description: "无障碍名称（必填）" },
  ],
  examples: [
    {
      title: "Credits 档位",
      code: '<Slider aria-label="Monthly credits" marks={[{ label: "8,000" }, { label: "16,000" }, { label: "24,000" }]} value={tier} onChange={setTier} />',
    },
  ],
};
