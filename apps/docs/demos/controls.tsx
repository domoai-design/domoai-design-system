"use client";

import { PricingButton, Stepper } from "@domoai/ui";
import { useState } from "react";
import type { ComponentDocs } from "./types";

function Seats() {
  const [seats, setSeats] = useState(3);
  return (
    <div className="w-60">
      <Stepper aria-label="Seats" value={seats} min={3} max={50} onChange={setSeats} formatValue={(v) => `${v} Seats`} />
    </div>
  );
}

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
