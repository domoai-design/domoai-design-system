"use client";

import { Radio, RadioGroup, type RadioGroupProps, type RadioSize } from "@domoai/ui";
import { useState } from "react";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

type Orientation = NonNullable<RadioGroupProps["orientation"]>;
const SIZES: RadioSize[] = ["sm", "md"];
const ORIENTATIONS: Orientation[] = ["horizontal", "vertical"];
const OPTIONS = [
  { value: "standard", label: "Standard" },
  { value: "high", label: "High" },
  { value: "ultra", label: "Ultra" },
];

/** 调参面板（与 HeroUI 文档一致）：size 在 Radio 上，orientation / isDisabled 在 RadioGroup 上。 */
function RadioPlayground() {
  return (
    <Playground
      defaults={{ size: "sm" as RadioSize, orientation: "horizontal" as Orientation, isDisabled: false }}
      controls={[
        { prop: "size", type: "segmented", options: SIZES },
        { prop: "orientation", type: "segmented", options: ORIENTATIONS },
        { prop: "isDisabled", type: "switch" },
      ]}
      code={(v) => {
        const group = `${v.orientation !== "horizontal" ? ` orientation="${v.orientation}"` : ""}${v.isDisabled ? " isDisabled" : ""}`;
        const size = v.size !== "sm" ? ` size="${v.size}"` : "";
        return `import { Radio, RadioGroup } from "@domoai/ui";\n\n<RadioGroup aria-label="Quality" defaultValue="standard"${group}>\n${OPTIONS.map((o) => `  <Radio value="${o.value}"${size}>${o.label}</Radio>`).join("\n")}\n</RadioGroup>`;
      }}
    >
      {(v) => (
        <RadioGroup aria-label="Quality" defaultValue="standard" orientation={v.orientation} isDisabled={v.isDisabled}>
          {OPTIONS.map((o) => (
            <Radio key={o.value} value={o.value} size={v.size}>
              {o.label}
            </Radio>
          ))}
        </RadioGroup>
      )}
    </Playground>
  );
}

function Quality() {
  const [quality, setQuality] = useState("standard");
  return (
    <RadioGroup aria-label="Quality" value={quality} onChange={setQuality}>
      <Radio value="standard">Standard</Radio>
      <Radio value="high">High</Radio>
      <Radio value="ultra" isDisabled>
        Ultra
      </Radio>
    </RadioGroup>
  );
}

export const radioDocs: ComponentDocs = {
  compare: ["radio-item", "radio"],
  preview: () => (
    <RadioGroup aria-label="Preview" defaultValue="a">
      <Radio value="a">Radio</Radio>
      <Radio value="b">Radio</Radio>
    </RadioGroup>
  ),
  playground: RadioPlayground,
  examples: [
    {
      id: "sizes-states",
      title: "尺寸与状态",
      description: "sm 16px（默认）/ md 20px。选中：accent 描边（sm 1.5px / md 2px）+ accent 圆点（8 / 10px）；禁用整体 50%。",
      code: `<RadioGroup aria-label="Size sm" defaultValue="on">\n  <Radio value="off" aria-label="Off" />\n  <Radio value="on" aria-label="On" />\n  <Radio value="disabled" aria-label="Disabled" isDisabled />\n</RadioGroup>\n<RadioGroup aria-label="Size md" defaultValue="on">\n  <Radio value="off" size="md" aria-label="Off" />\n  …\n</RadioGroup>`,
      render: () => (
        <div className="flex flex-col gap-4">
          {(["sm", "md"] as const).map((size) => (
            <div key={size} className="flex items-center gap-6">
              <RadioGroup aria-label={`Size ${size}`} defaultValue="on">
                <Radio value="off" size={size} aria-label="Off" />
                <Radio value="on" size={size} aria-label="On" />
                <Radio value="disabled" size={size} aria-label="Disabled" isDisabled />
              </RadioGroup>
              <RadioGroup aria-label={`Size ${size} disabled selected`} defaultValue="on" isDisabled>
                <Radio value="on" size={size} aria-label="Disabled selected" />
              </RadioGroup>
            </div>
          ))}
        </div>
      ),
    },
    {
      id: "group",
      title: "带文字的单选组",
      description: "RadioGroup 默认横向排列（间距 24px），方向键在选项间切换；单个选项可以禁用。",
      code: `<RadioGroup aria-label="Quality" value={quality} onChange={setQuality}>\n  <Radio value="standard">Standard</Radio>\n  <Radio value="high">High</Radio>\n  <Radio value="ultra" isDisabled>Ultra</Radio>\n</RadioGroup>`,
      render: () => <Quality />,
    },
    {
      id: "vertical",
      title: "纵向排列",
      description: "orientation=\"vertical\"，选项间距 12px（Figma 未单独设计纵向，用于表单）。",
      code: `<RadioGroup aria-label="Plan" orientation="vertical" defaultValue="pro">\n  <Radio value="basic">Basic</Radio>\n  <Radio value="pro">Pro</Radio>\n  <Radio value="team">Team</Radio>\n</RadioGroup>`,
      render: () => (
        <RadioGroup aria-label="Plan" orientation="vertical" defaultValue="pro">
          <Radio value="basic">Basic</Radio>
          <Radio value="pro">Pro</Radio>
          <Radio value="team">Team</Radio>
        </RadioGroup>
      ),
    },
  ],
};
