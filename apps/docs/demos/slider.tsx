"use client";

import { CreditLineIcon } from "@domoai/icons";
import { Slider, SliderHandle, TickSlider } from "@domoai/ui";
import { useState } from "react";
import type { ComponentDocs } from "./types";

function CreditsSlider() {
  const [tier, setTier] = useState(0);
  return (
    <div className="w-64">
      <Slider
        aria-label="Monthly credits"
        value={tier}
        onChange={setTier}
        marks={["8,000", "16,000", "24,000"].map((label) => ({
          label,
          activeIcon: <CreditLineIcon size={12} />,
        }))}
      />
    </div>
  );
}

function ContinuousDemo() {
  const [value, setValue] = useState(40);
  return (
    <div className="flex w-72 flex-col gap-3">
      <Slider aria-label="Strength" value={value} onChange={setValue} />
      <span className="typo-body-12-400 text-foreground-tertiary">Strength: {value}</span>
      <Slider aria-label="Disabled" defaultValue={60} isDisabled />
      <div className="h-24">
        <Slider aria-label="Vertical" orientation="vertical" defaultValue={30} />
      </div>
    </div>
  );
}

function SpeedDemo() {
  const [speed, setSpeed] = useState(1);
  return (
    <div className="w-[444px] max-w-full">
      <TickSlider label="Speed" value={speed} onChange={setSpeed} />
    </div>
  );
}

export const sliderDocs: ComponentDocs = {
  compare: ["slider", "slider-thumb"],
  preview: () => <CreditsSlider />,
  examples: [
    {
      id: "tiers",
      title: "分档（Credits）",
      description:
        "Pricing 页 Pro 卡片：8,000 / 16,000 / 24,000。传 marks 后 value 是档位序号，选中档位带 CreditLine 图标。",
      code: `<Slider aria-label="Monthly credits" value={tier} onChange={setTier}\n  marks={["8,000", "16,000", "24,000"].map((label) => ({ label, activeIcon: <CreditLineIcon size={12} /> }))} />`,
      render: () => <CreditsSlider />,
    },
    {
      id: "continuous",
      title: "连续数值",
      description:
        "不传 marks：4px 轨道（悬停变亮）、白色填充、10px 手柄。支持 minValue / maxValue / step、禁用与竖向。",
      code: `<Slider aria-label="Strength" value={value} onChange={setValue} />\n<Slider aria-label="Disabled" defaultValue={60} isDisabled />\n<Slider aria-label="Vertical" orientation="vertical" defaultValue={30} />`,
      render: () => <ContinuousDemo />,
    },
    {
      id: "speed",
      title: "带刻度（Speed）",
      description:
        "TickSlider：每个步长一根刻度（默认 0.5–2.0，步长 0.1），当前值为强调色手柄，两侧刻度渐隐；右侧显示数值。可拖动、点击刻度或用方向键调整。",
      code: `<TickSlider label="Speed" value={speed} onChange={setSpeed} />\n<TickSlider label="Strength" minValue={0} maxValue={1} step={0.1} formatValue={(v) => \`\${Math.round(v * 100)}%\`} infoIcon={false} />`,
      render: () => (
        <div className="flex w-full flex-col gap-3">
          <SpeedDemo />
          <div className="w-[444px] max-w-full">
            <TickSlider
              label="Strength"
              minValue={0}
              maxValue={1}
              step={0.1}
              defaultValue={0.5}
              formatValue={(v) => `${Math.round(v * 100)}%`}
              infoIcon={false}
            />
          </div>
        </div>
      ),
    },
    {
      id: "handle",
      title: "拖拽手柄",
      description:
        "SliderHandle：arrow horizontal（120×4）/ vertical（4×120），悬停变亮。用于面板分隔条、抽屉抓手，拖动逻辑由使用方处理。",
      code: `<SliderHandle arrow="horizontal" />\n<SliderHandle arrow="vertical" />`,
      render: () => (
        <div className="flex items-center gap-8">
          <SliderHandle arrow="horizontal" />
          <SliderHandle arrow="vertical" />
        </div>
      ),
    },
  ],
};
