"use client";

import { CubeLineIcon, RightSmallLineIcon, SettingLineIcon } from "@domoai/icons";
import { Button, type ButtonSize, type ButtonVariant } from "@domoai/ui";
import { useState } from "react";
import { CodeView } from "../site/code";
import type { ComponentDocs } from "./types";

const VARIANTS: ButtonVariant[] = ["primary", "secondary", "outline", "ghost", "primary-white", "primary-danger", "secondary-black", "outline-accent", "outline-danger", "ghost-danger"];
const SIZES: ButtonSize[] = ["xs", "sm", "md", "lg"];

function Chooser<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="typo-body-12-400 text-foreground-tertiary">{label}</span>
      <div className="flex flex-wrap gap-1">
        {options.map((o) => (
          <Button key={o} size="xs" variant={o === value ? "primary-white" : "secondary"} onPress={() => onChange(o)}>
            {o}
          </Button>
        ))}
      </div>
    </div>
  );
}

/** 调参面板：预览区右上角的设置按钮打开属性面板，代码随选择实时更新。 */
function Playground() {
  const [variant, setVariant] = useState<ButtonVariant>("primary");
  const [size, setSize] = useState<ButtonSize>("md");
  const [icon, setIcon] = useState<"无" | "左" | "右" | "两侧" | "仅图标">("无");
  const [state, setState] = useState<"正常" | "禁用" | "加载中">("正常");
  const [panel, setPanel] = useState(true);
  const flags = `${state === "禁用" ? " isDisabled" : ""}${state === "加载中" ? " isPending" : ""}`;
  const iconProps = icon === "左" ? " startIcon={<CubeLineIcon />}" : icon === "右" ? " endIcon={<CubeLineIcon />}" : icon === "两侧" ? " startIcon={<CubeLineIcon />} endIcon={<CubeLineIcon />}" : "";
  const code =
    icon === "仅图标"
      ? `import { Button } from "@domoai/ui";\nimport { CubeLineIcon } from "@domoai/icons";\n\n<Button variant="${variant}" size="${size}" isIconOnly aria-label="Cube"${flags}>\n  <CubeLineIcon />\n</Button>`
      : `import { Button } from "@domoai/ui";\nimport { CubeLineIcon } from "@domoai/icons";\n\n<Button variant="${variant}" size="${size}"${iconProps}${flags}>\n  Button\n</Button>`;
  const preview =
    icon === "仅图标" ? (
      <Button variant={variant} size={size} isIconOnly aria-label="Cube" isDisabled={state === "禁用"} isPending={state === "加载中"}>
        <CubeLineIcon />
      </Button>
    ) : (
      <Button
        variant={variant}
        size={size}
        isDisabled={state === "禁用"}
        isPending={state === "加载中"}
        startIcon={icon === "左" || icon === "两侧" ? <CubeLineIcon /> : undefined}
        endIcon={icon === "右" || icon === "两侧" ? <CubeLineIcon /> : undefined}
      >
        Button
      </Button>
    );
  return (
    <div className="rounded-3xl bg-background-secondary p-2">
      <div className="relative flex min-h-96 flex-col overflow-hidden rounded-2xl bg-background xl:flex-row">
        <div className="flex min-h-56 flex-1 items-center justify-center p-10">{preview}</div>
        <div className="absolute top-3 right-3 z-10">
          <Button variant="ghost" size="sm" isIconOnly aria-label="属性面板" onPress={() => setPanel((v) => !v)}>
            <SettingLineIcon />
          </Button>
        </div>
        {panel ? (
          <div className="m-3 flex w-auto flex-col gap-4 rounded-2xl bg-surface p-4 xl:mt-14 xl:w-72">
            <Chooser label="variant 样式" options={VARIANTS} value={variant} onChange={setVariant} />
            <Chooser label="size 尺寸" options={SIZES} value={size} onChange={setSize} />
            <Chooser label="图标" options={["无", "左", "右", "两侧", "仅图标"] as const} value={icon} onChange={setIcon} />
            <Chooser label="状态" options={["正常", "禁用", "加载中"] as const} value={state} onChange={setState} />
          </div>
        ) : null}
      </div>
      <CodeView code={code} collapsible />
    </div>
  );
}

export const buttonDocs: ComponentDocs = {
  compare: ["button"],
  preview: () => (
    <div className="flex gap-2">
      <Button size="sm">Primary</Button>
      <Button size="sm" variant="outline">
        Outline
      </Button>
    </div>
  ),
  playground: Playground,
  examples: [
    {
      id: "variants",
      title: "样式",
      description: "10 种样式对应 Figma 的 variant 属性。一个区域最多一个 primary。",
      code: VARIANTS.map((v) => `<Button variant="${v}">${v}</Button>`).join("\n"),
      render: () => (
        <>
          {VARIANTS.map((v) => (
            <Button key={v} variant={v}>
              {v}
            </Button>
          ))}
        </>
      ),
    },
    {
      id: "sizes",
      title: "尺寸",
      description: "xs 28px / sm 32px / md 36px（默认）/ lg 44px。",
      code: SIZES.map((s) => `<Button size="${s}">Size ${s}</Button>`).join("\n"),
      render: () => (
        <>
          {SIZES.map((s) => (
            <Button key={s} size={s}>
              Size {s}
            </Button>
          ))}
        </>
      ),
    },
    {
      id: "with-icons",
      title: "带图标",
      description: "startIcon / endIcon 对应 Figma 的 showStartIcon / showEndIcon，图标尺寸随按钮尺寸自动调整。",
      code: `<Button startIcon={<CubeLineIcon />}>Generate</Button>\n<Button variant="secondary" endIcon={<RightSmallLineIcon />}>Next</Button>`,
      render: () => (
        <>
          <Button startIcon={<CubeLineIcon />}>Generate</Button>
          <Button variant="secondary" endIcon={<RightSmallLineIcon />}>
            Next
          </Button>
        </>
      ),
    },
    {
      id: "icon-only",
      title: "仅图标",
      description: "正方形按钮，必须提供 aria-label。",
      code: SIZES.map((s) => `<Button size="${s}" variant="secondary" isIconOnly aria-label="Cube"><CubeLineIcon /></Button>`).join("\n"),
      render: () => (
        <>
          {SIZES.map((s) => (
            <Button key={s} size={s} variant="secondary" isIconOnly aria-label="Cube">
              <CubeLineIcon />
            </Button>
          ))}
        </>
      ),
    },
    {
      id: "pending",
      title: "加载中",
      description: "isPending 时按钮不可点击（Figma 未设计加载样式，沿用 HeroUI 默认交互）。",
      code: `<Button isPending>Generating</Button>`,
      render: () => <Button isPending>Generating</Button>,
    },
    {
      id: "disabled",
      title: "禁用",
      description: "整体 50% 透明度（Token：disabled-opacity）。",
      code: `<Button isDisabled>Disabled</Button>\n<Button variant="outline" isDisabled>Disabled</Button>`,
      render: () => (
        <>
          <Button isDisabled>Disabled</Button>
          <Button variant="outline" isDisabled>
            Disabled
          </Button>
        </>
      ),
    },
    {
      id: "full-width",
      title: "宽度充满",
      code: `<Button fullWidth>Continue</Button>`,
      render: () => (
        <div className="w-full max-w-sm">
          <Button fullWidth>Continue</Button>
        </div>
      ),
    },
  ],
};
