"use client";

import {
  ClapperboardLineIcon,
  CubeLineIcon,
  ImageLineIcon,
  LockFillIcon,
  MusicLineIcon,
  RadioAutoLineIcon,
  Ratio16x9LineIcon,
  Ratio1x1LineIcon,
  Ratio3x4LineIcon,
  Ratio4x3LineIcon,
  Ratio9x16LineIcon,
} from "@domoai/icons";
import { SelectionGroup, type SelectionGroupSize, type SelectionGroupType, type SelectionGroupVariant } from "@domoai/ui";
import { useId, useState, type ReactNode } from "react";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

const SIZES: SelectionGroupSize[] = ["sm", "md", "lg"];
const TYPES: SelectionGroupType[] = ["segmentedOption", "selectableCard", "radio", "checkbox"];
const GROUP_VARIANTS: SelectionGroupVariant[] = ["filled", "plain"];

const MEDIA = [
  { id: "video", label: "Video", icon: <ClapperboardLineIcon />, iconName: "ClapperboardLineIcon" },
  { id: "image", label: "Image", icon: <ImageLineIcon />, iconName: "ImageLineIcon" },
  { id: "audio", label: "Audio", icon: <MusicLineIcon />, iconName: "MusicLineIcon" },
];

/**
 * 调参面板（与 HeroUI 文档一致）：参数名即 prop 名，代码随选择实时更新。
 * variant / size 只对 segmentedOption 生效（plain 固定 36px，size 也不生效）；icon 是 options 每项的字段，radio / checkbox 不显示图标。
 */
function SelectionGroupPlayground() {
  return (
    <Playground
      defaults={{ type: "segmentedOption" as SelectionGroupType, variant: "filled" as SelectionGroupVariant, size: "md" as SelectionGroupSize, icon: false, isDisabled: false }}
      controls={[
        { prop: "type", type: "select", options: TYPES },
        { prop: "variant", type: "segmented", options: GROUP_VARIANTS, hidden: (v) => v.type !== "segmentedOption" },
        { prop: "size", type: "segmented", options: SIZES, hidden: (v) => v.type !== "segmentedOption" || v.variant === "plain" },
        { prop: "icon", type: "switch" },
        { prop: "isDisabled", type: "switch" },
      ]}
      code={(v) => {
        const segmented = v.type === "segmentedOption";
        const withIcon = v.icon && (segmented || v.type === "selectableCard");
        const attrs = [
          !segmented ? `type="${v.type}"` : "",
          `aria-label="Media"`,
          segmented && v.variant !== "filled" ? `variant="${v.variant}"` : "",
          segmented && v.variant === "filled" && v.size !== "md" ? `size="${v.size}"` : "",
          v.type === "checkbox" ? `defaultValue={["video"]}` : `defaultValue="video"`,
          v.isDisabled ? "isDisabled" : "",
        ].filter(Boolean);
        const options = MEDIA.map((m) => `    { id: "${m.id}", label: "${m.label}"${withIcon ? `, icon: <${m.iconName} />` : ""} },`).join("\n");
        const imports = `import { SelectionGroup } from "@domoai/ui";\n${withIcon ? `import { ${MEDIA.map((m) => m.iconName).join(", ")} } from "@domoai/icons";\n` : ""}`;
        return `${imports}\n<SelectionGroup\n${attrs.map((a) => `  ${a}`).join("\n")}\n  options={[\n${options}\n  ]}\n/>`;
      }}
    >
      {(v) => {
        const t = v.type;
        const withIcon = v.icon && (t === "segmentedOption" || t === "selectableCard");
        const options = MEDIA.map((m) => ({ id: m.id, label: m.label, icon: withIcon ? m.icon : undefined }));
        return (
          <div key={t} className="flex w-full max-w-sm justify-center">
            {t === "checkbox" ? (
              <SelectionGroup type="checkbox" aria-label="Media" defaultValue={["video"]} isDisabled={v.isDisabled} options={options} />
            ) : (
              <SelectionGroup
                type={t}
                aria-label="Media"
                variant={t === "segmentedOption" ? v.variant : undefined}
                size={t === "segmentedOption" && v.variant === "filled" ? v.size : undefined}
                defaultValue="video"
                isDisabled={v.isDisabled}
                options={options}
              />
            )}
          </div>
        );
      }}
    </Playground>
  );
}

function Billing({ size = "md" as SelectionGroupSize }) {
  const [v, setV] = useState<"monthly" | "yearly">("yearly");
  return (
    <SelectionGroup
      aria-label="Billing"
      size={size}
      value={v}
      onChange={setV}
      options={[
        { id: "monthly", label: "Monthly" },
        { id: "yearly", label: "Yearly" },
      ]}
    />
  );
}

function Plans({ variant = "filled" as "filled" | "plain" }) {
  const [v, setV] = useState("pro");
  const opts = ["Basic", "Standard", "Pro", "Team"].map((n) => ({ id: n.toLowerCase(), label: variant === "plain" ? n : `${n} plan` }));
  return (
    <div className={variant === "plain" ? "w-[351px]" : undefined}>
      <SelectionGroup aria-label="Plan" variant={variant} size="lg" value={v} onChange={setV} options={opts} />
    </div>
  );
}

/** Agent 模型选择面板 · Settings（Figma 14256:226607）：顶部 Tab + Ratio / Resolution / Audio 三组卡片。 */
function AgentSettings() {
  const id = useId();
  const [tab, setTab] = useState("settings");
  const [ratio, setRatio] = useState("auto");
  const [resolution, setResolution] = useState("auto");
  const [audio, setAudio] = useState("on");
  const section = (key: string, title: string, group: ReactNode) => (
    <div className="flex flex-col gap-2">
      <span id={`${id}-${key}`} className="typo-body-14-500 text-foreground-tertiary">
        {title}
      </span>
      {group}
    </div>
  );
  return (
    <div className="flex w-[460px] flex-col gap-4 rounded-xl bg-surface p-4">
      <SelectionGroup
        type="selectableCard"
        aria-label="Model type"
        value={tab}
        onChange={setTab}
        options={[
          { id: "video", label: "Video" },
          { id: "image", label: "Image" },
          { id: "settings", label: "Settings" },
        ]}
      />
      {section(
        "ratio",
        "Ratio",
        <SelectionGroup
          type="selectableCard"
          aria-labelledby={`${id}-ratio`}
          value={ratio}
          onChange={setRatio}
          options={[
            { id: "auto", label: "Auto", icon: <RadioAutoLineIcon /> },
            { id: "3:4", label: "3:4", icon: <Ratio3x4LineIcon /> },
            { id: "4:3", label: "4:3", icon: <Ratio4x3LineIcon /> },
            { id: "9:16", label: "9:16", icon: <Ratio9x16LineIcon /> },
            { id: "16:9", label: "16:9", icon: <Ratio16x9LineIcon /> },
            { id: "1:1", label: "1:1", icon: <Ratio1x1LineIcon /> },
          ]}
        />,
      )}
      {section(
        "resolution",
        "Resolution",
        <SelectionGroup
          type="selectableCard"
          aria-labelledby={`${id}-resolution`}
          value={resolution}
          onChange={setResolution}
          options={["Auto", "480P", "720P", "1080P"].map((r) => ({ id: r.toLowerCase(), label: r }))}
        />,
      )}
      {section(
        "audio",
        "Audio",
        <SelectionGroup
          type="selectableCard"
          aria-labelledby={`${id}-audio`}
          value={audio}
          onChange={setAudio}
          options={[
            { id: "on", label: "On" },
            { id: "off", label: "Off" },
          ]}
        />,
      )}
    </div>
  );
}

const AGENT_CODE = `<div className="flex w-[460px] flex-col gap-4 rounded-xl bg-surface p-4">
  <SelectionGroup type="selectableCard" aria-label="Model type" value={tab} onChange={setTab}
    options={[{ id: "video", label: "Video" }, { id: "image", label: "Image" }, { id: "settings", label: "Settings" }]} />

  <div className="flex flex-col gap-2">
    <span id="ratio-title" className="typo-body-14-500 text-foreground-tertiary">Ratio</span>
    <SelectionGroup type="selectableCard" aria-labelledby="ratio-title" value={ratio} onChange={setRatio}
      options={[
        { id: "auto", label: "Auto", icon: <RadioAutoLineIcon /> },
        { id: "3:4", label: "3:4", icon: <Ratio3x4LineIcon /> },
        { id: "4:3", label: "4:3", icon: <Ratio4x3LineIcon /> },
        { id: "9:16", label: "9:16", icon: <Ratio9x16LineIcon /> },
        { id: "16:9", label: "16:9", icon: <Ratio16x9LineIcon /> },
        { id: "1:1", label: "1:1", icon: <Ratio1x1LineIcon /> },
      ]} />
  </div>

  <div className="flex flex-col gap-2">
    <span id="resolution-title" className="typo-body-14-500 text-foreground-tertiary">Resolution</span>
    <SelectionGroup type="selectableCard" aria-labelledby="resolution-title" value={resolution} onChange={setResolution}
      options={["Auto", "480P", "720P", "1080P"].map((r) => ({ id: r.toLowerCase(), label: r }))} />
  </div>

  <div className="flex flex-col gap-2">
    <span id="audio-title" className="typo-body-14-500 text-foreground-tertiary">Audio</span>
    <SelectionGroup type="selectableCard" aria-labelledby="audio-title" value={audio} onChange={setAudio}
      options={[{ id: "on", label: "On" }, { id: "off", label: "Off" }]} />
  </div>
</div>`;

export const selectionGroupDocs: ComponentDocs = {
  compare: ["segmented-option", "selectable-card", "selection-group"],
  preview: () => <Billing />,
  playground: SelectionGroupPlayground,
  examples: [
    {
      id: "segmented-sizes",
      title: "分段：尺寸",
      description: "type=\"segmentedOption\"（默认）。sm 24px / md 28px（默认）/ lg 32px（Body/16）；选中项白底黑字 Medium，悬停 surface/secondary 底。",
      code: SIZES.map((s) => `<SelectionGroup aria-label="Billing" size="${s}" value={billing} onChange={setBilling}\n  options={[{ id: "monthly", label: "Monthly" }, { id: "yearly", label: "Yearly" }]} />`).join("\n"),
      render: () => (
        <div className="flex flex-col items-start gap-4">
          {SIZES.map((s) => (
            <Billing key={s} size={s} />
          ))}
        </div>
      ),
    },
    {
      id: "segmented-icons",
      title: "分段：图标与禁用",
      description: "option.icon 为文字左侧 14px 图标（Figma showIcon），颜色跟随文字；option.isDisabled 禁用单项（50%），isDisabled 禁用整组。",
      code: `<SelectionGroup aria-label="Mode" defaultValue="fast" options={[\n  { id: "fast", label: "Fast", icon: <CubeLineIcon /> },\n  { id: "relax", label: "Relax", icon: <ImageLineIcon /> },\n  { id: "turbo", label: "Turbo", icon: <LockFillIcon />, isDisabled: true },\n]} />`,
      render: () => (
        <div className="flex flex-col items-start gap-4">
          <SelectionGroup
            aria-label="Mode"
            defaultValue="fast"
            options={[
              { id: "fast", label: "Fast", icon: <CubeLineIcon /> },
              { id: "relax", label: "Relax", icon: <ImageLineIcon /> },
              { id: "turbo", label: "Turbo", icon: <LockFillIcon />, isDisabled: true },
            ]}
          />
          <SelectionGroup
            aria-label="Disabled group"
            isDisabled
            defaultValue="a"
            options={[
              { id: "a", label: "Monthly" },
              { id: "b", label: "Yearly" },
            ]}
          />
        </div>
      ),
    },
    {
      id: "plans",
      title: "分段：套餐切换 / plain",
      description: "Pricing 套餐对比用 lg；移动端吸底栏用 variant=\"plain\"（无底色、选项平分宽度、固定 36px）。",
      code: `<SelectionGroup aria-label="Plan" size="lg" value={plan} onChange={setPlan} options={…} />\n<SelectionGroup aria-label="Plan" variant="plain" value={plan} onChange={setPlan} options={…} />`,
      render: () => (
        <div className="flex flex-col items-start gap-4">
          <Plans />
          <Plans variant="plain" />
        </div>
      ),
    },
    {
      id: "cards",
      title: "卡片：图标与锁定",
      description: "type=\"selectableCard\"：撑满父容器、选项平分宽度。带 icon 时 72px 高（24px 图标在上），纯文字 32px 高；labelIcon 为文字左侧 12px 小图标（如 LockFill 表示需升级）。",
      code: `<SelectionGroup type="selectableCard" aria-label="Model" defaultValue="a" options={[\n  { id: "a", label: "Video", icon: <CubeLineIcon /> },\n  { id: "b", label: "Image", icon: <ImageLineIcon /> },\n  { id: "c", label: "Pro", icon: <CubeLineIcon />, labelIcon: <LockFillIcon /> },\n  { id: "d", label: "Team", icon: <CubeLineIcon />, isDisabled: true },\n]} />`,
      render: () => (
        <div className="w-[420px]">
          <SelectionGroup
            type="selectableCard"
            aria-label="Model"
            defaultValue="a"
            options={[
              { id: "a", label: "Video", icon: <CubeLineIcon /> },
              { id: "b", label: "Image", icon: <ImageLineIcon /> },
              { id: "c", label: "Pro", icon: <CubeLineIcon />, labelIcon: <LockFillIcon /> },
              { id: "d", label: "Team", icon: <CubeLineIcon />, isDisabled: true },
            ]}
          />
        </div>
      ),
    },
    {
      id: "agent-settings",
      title: "Agent 模型选择面板 · Settings",
      description: "Figma 14256:226607：Tab、Ratio（带图标卡片）、Resolution、Audio（纯文字卡片）都是 type=\"selectableCard\"，标题 Body/14-500 tertiary，标题与组间距 8px。",
      code: AGENT_CODE,
      render: () => <AgentSettings />,
    },
    {
      id: "radio-checkbox",
      title: "单选 / 多选",
      description: "type=\"radio\" / type=\"checkbox\"：横向排列、间距 24px；checkbox 的 value 为数组。",
      code: `<SelectionGroup type="radio" aria-label="Quality" defaultValue="standard" options={[{ id: "standard", label: "Standard" }, { id: "high", label: "High" }]} />\n<SelectionGroup type="checkbox" aria-label="Formats" defaultValue={["mp4"]} options={[{ id: "mp4", label: "MP4" }, { id: "gif", label: "GIF" }]} />`,
      render: () => (
        <div className="flex flex-col items-start gap-4">
          <SelectionGroup
            type="radio"
            aria-label="Quality"
            defaultValue="standard"
            options={[
              { id: "standard", label: "Standard" },
              { id: "high", label: "High" },
            ]}
          />
          <SelectionGroup
            type="checkbox"
            aria-label="Formats"
            defaultValue={["mp4"]}
            options={[
              { id: "mp4", label: "MP4" },
              { id: "gif", label: "GIF" },
            ]}
          />
        </div>
      ),
    },
  ],
};
