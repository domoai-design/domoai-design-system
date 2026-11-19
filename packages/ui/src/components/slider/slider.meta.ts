import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const sliderMeta: ComponentMeta = {
  name: "Slider",
  description:
    "滑块。`Slider` 支持分档（marks，如 Pricing 的 8,000 / 16,000 / 24,000 Credits）和连续数值；`TickSlider` 是带刻度的速度滑块（Speed 1.0x）；`SliderHandle` 是拖拽手柄条。",
  figma: { page: "Slider", nodeId: "7464:116676", url: figmaUrl("7464:116676") },
  usage: {
    do: [
      "档位不多（2–6 个）、需要直观对比大小时，用 `Slider` 的 `marks`；选中档位的标签可以带图标（`activeIcon`）。",
      "音量、进度等连续数值用不传 `marks` 的 `Slider`（`minValue` / `maxValue` / `step`）。",
      "速度、强度这类有固定步长的小范围数值用 `TickSlider`，右侧实时显示数值（`formatValue`）。",
      "可拖拽调整尺寸的分隔条、抽屉抓手用 `SliderHandle`（只有外观，拖动逻辑自己处理）。",
    ],
    dont: [
      "不要用 className 改轨道 / 手柄颜色和尺寸。",
      "`TickSlider` 的刻度数 = (max - min) / step + 1，超过 20 根会显得拥挤，此时改用连续 `Slider`。",
    ],
  },
  props: [
    {
      name: "marks",
      type: "{ label: ReactNode; activeIcon?: ReactNode }[]",
      description: "Slider：分档模式的档位与标签；不传为连续滑块",
    },
    {
      name: "value / defaultValue",
      type: "number",
      description: "Slider：当前值（分档模式为档位序号，从 0 开始）",
    },
    {
      name: "onChange / onChangeEnd",
      type: "(value: number) => void",
      description: "Slider / TickSlider：值变化 / 拖动结束",
    },
    {
      name: "minValue / maxValue / step",
      type: "number",
      default: "0 / 100 / 1",
      description: "Slider 连续模式的范围与步长（TickSlider 默认 0.5 / 2 / 0.1）",
    },
    {
      name: "orientation",
      type: '"horizontal" | "vertical"',
      default: '"horizontal"',
      description: "Slider 连续模式方向",
      figmaProp: "arrow",
    },
    { name: "aria-label", type: "string", description: "无障碍名称（Slider 必填）" },
    { name: "label", type: "ReactNode", description: "TickSlider：左侧标题（如 Speed）" },
    {
      name: "infoIcon",
      type: "ReactNode | false",
      description: "TickSlider：标题后的信息图标，默认 InfoCircleLine，false 隐藏",
    },
    {
      name: "formatValue",
      type: "(value: number) => string",
      default: "v => `${v.toFixed(1)}x`",
      description: "TickSlider：右侧数值格式",
    },
    {
      name: "arrow",
      type: '"horizontal" | "vertical"',
      default: '"horizontal"',
      description: "SliderHandle：方向（120×4 / 4×120），hover 态自动处理",
      figmaProp: "arrow",
    },
    { name: "isDisabled", type: "boolean", default: "false", description: "禁用" },
  ],
  examples: [
    {
      title: "Credits 档位",
      code: '<Slider aria-label="Monthly credits" marks={[{ label: "8,000" }, { label: "16,000" }, { label: "24,000" }]} value={tier} onChange={setTier} />',
    },
    { title: "连续数值", code: '<Slider aria-label="Volume" defaultValue={50} />' },
    {
      title: "速度（带刻度）",
      code: '<TickSlider label="Speed" value={speed} onChange={setSpeed} />',
    },
    { title: "拖拽手柄", code: '<SliderHandle arrow="vertical" />' },
  ],
};
