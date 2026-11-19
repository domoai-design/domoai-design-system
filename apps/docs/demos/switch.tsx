"use client";

import { Switch, type SwitchSize } from "@domoai/ui";
import { useState } from "react";
import type { ComponentDocs } from "./types";

const SIZES: SwitchSize[] = ["sm", "md", "lg"];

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

export const switchDocs: ComponentDocs = {
  compare: ["switch"],
  preview: () => <Switch aria-label="Demo" defaultSelected />,
  examples: [
    {
      id: "sizes",
      title: "尺寸",
      description: "sm 40×24（默认）/ md 48×28 / lg 56×32；滑块 16 / 20 / 24px，内边距 4px。",
      code: SIZES.map((s) => `<Switch aria-label="${s}" size="${s}" defaultSelected />`).join("\n"),
      render: () => (
        <>
          {SIZES.map((s) => (
            <Switch key={s} aria-label={s} size={s} defaultSelected />
          ))}
        </>
      ),
    },
    {
      id: "states",
      title: "状态",
      description: "打开：accent 轨道；关闭：default（白 10%）轨道；禁用：整体 50% 透明度。Figma 没有 hover 态。",
      code: `<Switch aria-label="On" defaultSelected />\n<Switch aria-label="Off" />\n<Switch aria-label="Disabled on" isDisabled defaultSelected />\n<Switch aria-label="Disabled off" isDisabled />`,
      render: () => (
        <>
          <Switch aria-label="On" defaultSelected />
          <Switch aria-label="Off" />
          <Switch aria-label="Disabled on" isDisabled defaultSelected />
          <Switch aria-label="Disabled off" isDisabled />
        </>
      ),
    },
    {
      id: "billing",
      title: "月付 / 年付",
      description: "Switch 只渲染开关本体，旁边的文字由页面排版，并给 Switch 传 aria-label。",
      code: `<span className="typo-body-14-700">Monthly</span>\n<Switch aria-label="Bill yearly" isSelected={yearly} onChange={setYearly} />\n<span className="typo-body-14-700">Yearly</span>`,
      render: () => <YearlySwitch />,
    },
  ],
};
