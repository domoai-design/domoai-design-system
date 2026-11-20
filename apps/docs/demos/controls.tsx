"use client";

import { PricingButton, Stepper } from "@domoai/ui";
import { useState } from "react";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

/** PricingButton 调参面板（与 HeroUI 文档一致）：isCurrent（Figma state=current）/ isDisabled（state=disabled），hover 用鼠标查看。 */
function PricingButtonPlayground() {
  return (
    <Playground
      defaults={{ isCurrent: false, isDisabled: false }}
      controls={[
        { prop: "isCurrent", type: "switch" },
        { prop: "isDisabled", type: "switch" },
      ]}
      code={(v) => {
        const attrs = `${v.isCurrent ? " isCurrent" : ""}${v.isDisabled ? " isDisabled" : ""}`;
        return `import { PricingButton } from "@domoai/ui";\n\n<PricingButton${attrs}>${v.isCurrent ? "Current" : "Get Pro"}</PricingButton>`;
      }}
    >
      {(v) => (
        <div className="w-60">
          <PricingButton isCurrent={v.isCurrent} isDisabled={v.isDisabled}>
            {v.isCurrent ? "Current" : "Get Pro"}
          </PricingButton>
        </div>
      )}
    </Playground>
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
  playground: PricingButtonPlayground,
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
