"use client";

import { CubeLineIcon, RightSmallLineIcon } from "@domoai/icons";
import { Button, type ButtonSize, type ButtonVariant } from "@domoai/ui";
import { useState } from "react";
import { CodeBlock } from "../site/demo-block";
import type { ComponentDocs } from "./types";

const VARIANTS: ButtonVariant[] = ["primary", "secondary", "outline", "ghost", "primary-white", "primary-danger", "secondary-black", "outline-accent", "outline-danger", "ghost-danger"];
const SIZES: ButtonSize[] = ["xs", "sm", "md", "lg"];

function Chooser<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="w-16 shrink-0 typo-body-12-500 text-foreground-tertiary">{label}</span>
      {options.map((o) => (
        <Button key={o} size="xs" variant={o === value ? "primary-white" : "ghost"} onPress={() => onChange(o)}>
          {o}
        </Button>
      ))}
    </div>
  );
}

function Playground() {
  const [variant, setVariant] = useState<ButtonVariant>("primary");
  const [size, setSize] = useState<ButtonSize>("md");
  const [icon, setIcon] = useState<"none" | "start" | "end" | "both" | "icon-only">("none");
  const [state, setState] = useState<"normal" | "disabled" | "pending">("normal");
  const iconProps =
    icon === "start" ? ' startIcon={<CubeLineIcon />}' : icon === "end" ? ' endIcon={<CubeLineIcon />}' : icon === "both" ? ' startIcon={<CubeLineIcon />} endIcon={<CubeLineIcon />}' : "";
  const code =
    icon === "icon-only"
      ? `<Button variant="${variant}" size="${size}" isIconOnly aria-label="Cube"${state === "disabled" ? " isDisabled" : ""}${state === "pending" ? " isPending" : ""}>\n  <CubeLineIcon />\n</Button>`
      : `<Button variant="${variant}" size="${size}"${iconProps}${state === "disabled" ? " isDisabled" : ""}${state === "pending" ? " isPending" : ""}>\n  Button\n</Button>`;
  return (
    <div className="overflow-hidden rounded-xl border border-border-secondary">
      <div className="flex min-h-44 items-center justify-center bg-background-secondary p-8">
        {icon === "icon-only" ? (
          <Button variant={variant} size={size} isIconOnly aria-label="Cube" isDisabled={state === "disabled"} isPending={state === "pending"}>
            <CubeLineIcon />
          </Button>
        ) : (
          <Button
            variant={variant}
            size={size}
            isDisabled={state === "disabled"}
            isPending={state === "pending"}
            startIcon={icon === "start" || icon === "both" ? <CubeLineIcon /> : undefined}
            endIcon={icon === "end" || icon === "both" ? <CubeLineIcon /> : undefined}
          >
            Button
          </Button>
        )}
      </div>
      <div className="flex flex-col gap-2 border-t border-border-secondary p-4">
        <Chooser label="variant" options={VARIANTS} value={variant} onChange={setVariant} />
        <Chooser label="size" options={SIZES} value={size} onChange={setSize} />
        <Chooser label="图标" options={["none", "start", "end", "both", "icon-only"] as const} value={icon} onChange={setIcon} />
        <Chooser label="状态" options={["normal", "disabled", "pending"] as const} value={state} onChange={setState} />
      </div>
      <CodeBlock code={code} />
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
