"use client";

import { Checkbox, CheckboxGroup, type CheckboxProps, type CheckboxSize, type CheckboxVariant } from "@domoai/ui";
import { useState } from "react";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

const VARIANTS: CheckboxVariant[] = ["default", "assets"];
const SIZES: CheckboxSize[] = ["sm", "md"];

/** 受控勾选框：初始值来自面板，点击仍可切换（面板改 isSelected 时通过 key 重置）。 */
function ControlledCheckbox({ initial, ...props }: Omit<CheckboxProps, "isSelected" | "onChange"> & { initial: boolean }) {
  const [isSelected, setIsSelected] = useState(initial);
  return <Checkbox {...props} isSelected={isSelected} onChange={setIsSelected} />;
}

/** 调参面板（与 HeroUI 文档一致）：参数名即 prop 名，代码随选择实时更新。 */
function CheckboxPlayground() {
  return (
    <Playground
      defaults={{ variant: "default" as CheckboxVariant, size: "sm" as CheckboxSize, isSelected: false, isIndeterminate: false, isDisabled: false }}
      controls={[
        { prop: "variant", type: "segmented", options: VARIANTS },
        { prop: "size", type: "segmented", options: SIZES },
        { prop: "isSelected", type: "switch" },
        { prop: "isIndeterminate", type: "switch" },
        { prop: "isDisabled", type: "switch" },
      ]}
      code={(v) => {
        const attrs = [
          v.variant !== "default" ? `variant="${v.variant}"` : "",
          v.size !== "sm" ? `size="${v.size}"` : "",
          "isSelected={isSelected}",
          "onChange={setIsSelected}",
          v.isIndeterminate ? "isIndeterminate" : "",
          v.isDisabled ? "isDisabled" : "",
        ].filter(Boolean);
        return `import { Checkbox } from "@domoai/ui";\nimport { useState } from "react";\n\nconst [isSelected, setIsSelected] = useState(${v.isSelected});\n\n<Checkbox ${attrs.join(" ")}>\n  I agree to the Terms of Service\n</Checkbox>`;
      }}
    >
      {(v) => (
        <ControlledCheckbox key={String(v.isSelected)} initial={v.isSelected} variant={v.variant} size={v.size} isIndeterminate={v.isIndeterminate} isDisabled={v.isDisabled}>
          I agree to the Terms of Service
        </ControlledCheckbox>
      )}
    </Playground>
  );
}

function Agree() {
  const [agree, setAgree] = useState(true);
  return (
    <Checkbox isSelected={agree} onChange={setAgree}>
      I agree to the Terms of Service
    </Checkbox>
  );
}

function SelectAll() {
  const all = ["mp4", "gif", "webm"];
  const [value, setValue] = useState<string[]>(["mp4"]);
  const isAll = value.length === all.length;
  return (
    <div className="flex flex-col gap-3">
      <Checkbox isSelected={isAll} isIndeterminate={value.length > 0 && !isAll} onChange={(on: boolean) => setValue(on ? all : [])}>
        All formats
      </Checkbox>
      <CheckboxGroup aria-label="Formats" value={value} onChange={setValue}>
        {all.map((f) => (
          <Checkbox key={f} value={f}>
            {f.toUpperCase()}
          </Checkbox>
        ))}
      </CheckboxGroup>
    </div>
  );
}

export const checkboxDocs: ComponentDocs = {
  compare: ["checkbox-item", "checkbox"],
  preview: () => (
    <div className="flex items-center gap-3">
      <Checkbox aria-label="Unchecked" />
      <Checkbox aria-label="Checked" defaultSelected />
      <Checkbox aria-label="Indeterminate" isIndeterminate />
    </div>
  ),
  playground: CheckboxPlayground,
  examples: [
    {
      id: "states",
      title: "选中状态",
      description: "未选 / 选中 / 半选（isIndeterminate）/ 禁用。选中和半选为 accent 实心底；Figma 选中态 hover 与 default 相同，鼠标悬停只影响未选中的方框。",
      code: `<Checkbox aria-label="Unchecked" />\n<Checkbox aria-label="Checked" defaultSelected />\n<Checkbox aria-label="Indeterminate" isIndeterminate />\n<Checkbox aria-label="Disabled" isDisabled />\n<Checkbox aria-label="Disabled checked" isDisabled defaultSelected />`,
      render: () => (
        <>
          <Checkbox aria-label="Unchecked" />
          <Checkbox aria-label="Checked" defaultSelected />
          <Checkbox aria-label="Indeterminate" isIndeterminate />
          <Checkbox aria-label="Disabled" isDisabled />
          <Checkbox aria-label="Disabled checked" isDisabled defaultSelected />
        </>
      ),
    },
    {
      id: "variants-sizes",
      title: "外观 × 尺寸",
      description: "default：sm 16px / md 20px；assets（叠在素材缩略图上）：sm 18px / md 26px，黑 40% 底 + 白描边。",
      code: VARIANTS.flatMap((v) => SIZES.map((s) => `<Checkbox variant="${v}" size="${s}" aria-label="${v} ${s}" />`)).join("\n"),
      render: () => (
        <div className="flex flex-col gap-4">
          {VARIANTS.map((v) => (
            <div key={v} className="flex items-center gap-4">
              {SIZES.map((s) => (
                <div key={s} className="flex items-center gap-2">
                  <Checkbox variant={v} size={s} aria-label={`${v} ${s}`} />
                  <Checkbox variant={v} size={s} aria-label={`${v} ${s} checked`} defaultSelected />
                  <Checkbox variant={v} size={s} aria-label={`${v} ${s} indeterminate`} isIndeterminate />
                </div>
              ))}
            </div>
          ))}
        </div>
      ),
    },
    {
      id: "assets",
      title: "素材多选",
      description: "variant=\"assets\" 放在缩略图右上角，用于批量选择图片 / 视频。",
      code: `<div className="relative h-24 w-32 rounded-lg bg-surface">\n  <Checkbox variant="assets" size="md" aria-label="Select asset" className="absolute top-2 right-2" />\n</div>`,
      render: () => (
        <div className="flex gap-3">
          {[false, true].map((on) => (
            <div key={String(on)} className="relative h-24 w-32 rounded-lg bg-surface">
              <Checkbox variant="assets" size="md" aria-label="Select asset" defaultSelected={on} className="absolute top-2 right-2" />
            </div>
          ))}
        </div>
      ),
    },
    {
      id: "label",
      title: "带文字",
      description: "children 为右侧文字（Body/14-400，间距 8px），点击文字也能切换。",
      code: `<Checkbox isSelected={agree} onChange={setAgree}>I agree to the Terms of Service</Checkbox>`,
      render: () => <Agree />,
    },
    {
      id: "group",
      title: "多选组 + 全选",
      description: "CheckboxGroup 默认横向排列（间距 24px），value 为选中项数组；“全选”在部分选中时显示半选。",
      code: `<Checkbox isSelected={isAll} isIndeterminate={value.length > 0 && !isAll} onChange={(on: boolean) => setValue(on ? all : [])}>All formats</Checkbox>\n<CheckboxGroup aria-label="Formats" value={value} onChange={setValue}>\n  <Checkbox value="mp4">MP4</Checkbox>\n  <Checkbox value="gif">GIF</Checkbox>\n  <Checkbox value="webm">WEBM</Checkbox>\n</CheckboxGroup>`,
      render: () => <SelectAll />,
    },
  ],
};
