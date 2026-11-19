"use client";

import { CubeLineIcon, RightSmallLineIcon } from "@domoai/icons";
import { Button, type ButtonSize, type ButtonVariant } from "@domoai/ui";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

const VARIANTS: ButtonVariant[] = ["primary", "secondary", "outline", "ghost", "primary-white", "primary-danger", "secondary-black", "outline-accent", "outline-danger", "ghost-danger"];
const SIZES: ButtonSize[] = ["xs", "sm", "md", "lg"];

/** 调参面板（与 HeroUI 文档一致）：参数名即 prop 名，代码随选择实时更新。 */
function ButtonPlayground() {
  return (
    <Playground
      defaults={{ variant: "primary" as ButtonVariant, size: "md" as ButtonSize, startIcon: false, endIcon: false, isIconOnly: false, isDisabled: false, isPending: false, fullWidth: false }}
      controls={[
        { prop: "variant", type: "select", options: VARIANTS },
        { prop: "size", type: "segmented", options: SIZES },
        { prop: "startIcon", type: "switch" },
        { prop: "endIcon", type: "switch" },
        { prop: "isIconOnly", type: "switch" },
        { prop: "isDisabled", type: "switch" },
        { prop: "isPending", type: "switch" },
        { prop: "fullWidth", type: "switch" },
      ]}
      code={(v) => {
        const attrs = [
          `variant="${v.variant}"`,
          `size="${v.size}"`,
          v.isIconOnly ? `isIconOnly aria-label="Cube"` : "",
          !v.isIconOnly && v.startIcon ? "startIcon={<CubeLineIcon />}" : "",
          !v.isIconOnly && v.endIcon ? "endIcon={<CubeLineIcon />}" : "",
          v.isDisabled ? "isDisabled" : "",
          v.isPending ? "isPending" : "",
          v.fullWidth ? "fullWidth" : "",
        ].filter(Boolean);
        const usesIcon = v.isIconOnly || v.startIcon || v.endIcon;
        return `import { Button } from "@domoai/ui";\n${usesIcon ? `import { CubeLineIcon } from "@domoai/icons";\n` : ""}\n<Button ${attrs.join(" ")}>\n  ${v.isIconOnly ? "<CubeLineIcon />" : "Button"}\n</Button>`;
      }}
    >
      {(v) =>
        v.isIconOnly ? (
          <Button variant={v.variant} size={v.size} isIconOnly aria-label="Cube" isDisabled={v.isDisabled} isPending={v.isPending} fullWidth={v.fullWidth}>
            <CubeLineIcon />
          </Button>
        ) : (
          <Button
            variant={v.variant}
            size={v.size}
            isDisabled={v.isDisabled}
            isPending={v.isPending}
            fullWidth={v.fullWidth}
            startIcon={v.startIcon ? <CubeLineIcon /> : undefined}
            endIcon={v.endIcon ? <CubeLineIcon /> : undefined}
          >
            Button
          </Button>
        )
      }
    </Playground>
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
  playground: ButtonPlayground,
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
