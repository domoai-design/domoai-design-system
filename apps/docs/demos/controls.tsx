"use client";

import { CreditLineIcon } from "@domoai/icons";
import { PricingButton, Slider, Stepper, Switch } from "@domoai/ui";
import { useState } from "react";
import type { ComponentDocs } from "./types";

function YearlySwitch() {
  const [yearly, setYearly] = useState(true);
  return (
    <div className="flex items-center gap-2">
      <span className="typo-body-14-700">Monthly</span>
      <Switch aria-label="Bill yearly" isSelected={yearly} onChange={setYearly} />
      <span className="typo-body-14-700">Yearly</span>
    </div>
  );
}

function CreditsSlider() {
  const [tier, setTier] = useState(0);
  return (
    <div className="w-64">
      <Slider
        aria-label="Monthly credits"
        value={tier}
        onChange={setTier}
        marks={["8,000", "16,000", "24,000"].map((label) => ({ label, activeIcon: <CreditLineIcon size={12} /> }))}
      />
    </div>
  );
}

function Seats() {
  const [seats, setSeats] = useState(3);
  return (
    <div className="w-60">
      <Stepper aria-label="Seats" value={seats} min={3} max={50} onChange={setSeats} formatValue={(v) => `${v} Seats`} />
    </div>
  );
}

export const switchDocs: ComponentDocs = {
  compare: [],
  preview: () => <Switch aria-label="Demo" defaultSelected />,
  examples: [
    {
      id: "sizes",
      title: "尺寸与状态",
      code: `<Switch size="sm" defaultSelected />\n<Switch size="md" defaultSelected />\n<Switch size="lg" defaultSelected />\n<Switch size="sm" />\n<Switch size="sm" isDisabled defaultSelected />`,
      render: () => (
        <>
          <Switch aria-label="sm" size="sm" defaultSelected />
          <Switch aria-label="md" size="md" defaultSelected />
          <Switch aria-label="lg" size="lg" defaultSelected />
          <Switch aria-label="off" size="sm" />
          <Switch aria-label="disabled" size="sm" isDisabled defaultSelected />
        </>
      ),
    },
    {
      id: "billing",
      title: "月付 / 年付",
      code: `<span>Monthly</span>\n<Switch aria-label="Bill yearly" isSelected={yearly} onChange={setYearly} />\n<span>Yearly</span>`,
      render: () => <YearlySwitch />,
    },
  ],
};

export const sliderDocs: ComponentDocs = {
  compare: [],
  preview: () => <CreditsSlider />,
  examples: [
    {
      id: "tiers",
      title: "Credits 档位",
      description: "Pricing 页 Pro 卡片：8,000 / 16,000 / 24,000。选中档位带 CreditLine 图标。",
      code: `<Slider aria-label="Monthly credits" value={tier} onChange={setTier}\n  marks={["8,000", "16,000", "24,000"].map((label) => ({ label, activeIcon: <CreditLineIcon size={12} /> }))} />`,
      render: () => <CreditsSlider />,
    },
  ],
};

export const stepperDocs: ComponentDocs = {
  compare: [],
  preview: () => <Seats />,
  examples: [
    {
      id: "seats",
      title: "团队席位",
      description: "最少 3 席；到边界时按钮变为 50% 透明度并禁用。",
      code: `<Stepper aria-label="Seats" value={seats} min={3} max={50} onChange={setSeats} formatValue={(v) => \`\${v} Seats\`} />`,
      render: () => <Seats />,
    },
  ],
};

export const pricingButtonDocs: ComponentDocs = {
  compare: [],
  preview: () => (
    <div className="w-60">
      <PricingButton>Get Pro</PricingButton>
    </div>
  ),
  examples: [
    {
      id: "states",
      title: "状态",
      description: "default / hover（鼠标悬停查看）/ current / disabled。",
      code: `<PricingButton>Get Basic</PricingButton>\n<PricingButton isCurrent>Current</PricingButton>\n<PricingButton isDisabled>Get Basic</PricingButton>`,
      render: () => (
        <div className="flex w-72 flex-col gap-4">
          <PricingButton>Get Basic</PricingButton>
          <PricingButton isCurrent>Current</PricingButton>
          <PricingButton isDisabled>Get Basic</PricingButton>
        </div>
      ),
    },
  ],
};
