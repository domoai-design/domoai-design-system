"use client";

import { CubeLineIcon } from "@domoai/icons";
import { Input, InputAction, type InputVariant } from "@domoai/ui";
import { useEffect, useState } from "react";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

const VARIANTS: InputVariant[] = ["filled", "subtle", "outline"];
const ERROR = "Something went wrong, please try again.";

/** 调参面板（与 HeroUI 文档一致）：参数名即 prop 名，代码随选择实时更新。 */
function InputPlayground() {
  return (
    <Playground
      defaults={{ variant: "filled" as InputVariant, startIcon: false, endIcon: false, suffix: false, helpText: false, isInvalid: false, isDisabled: false }}
      controls={[
        { prop: "variant", type: "segmented", options: VARIANTS },
        { prop: "startIcon", type: "switch" },
        { prop: "endIcon", type: "switch" },
        { prop: "suffix", type: "switch" },
        { prop: "helpText", type: "switch" },
        { prop: "isInvalid", type: "switch" },
        { prop: "isDisabled", type: "switch" },
      ]}
      code={(v) => {
        const attrs = [
          `aria-label="Name"`,
          v.variant !== "filled" ? `variant="${v.variant}"` : "",
          `placeholder="Enter your content"`,
          v.startIcon ? "startIcon={<CubeLineIcon />}" : "",
          v.endIcon ? "endIcon={<CubeLineIcon />}" : "",
          v.suffix ? "suffix={<InputAction>Get code</InputAction>}" : "",
          v.helpText ? `helpText="This is extra text"` : "",
          v.isInvalid ? `isInvalid errorMessage="${ERROR}"` : "",
          v.isDisabled ? "isDisabled" : "",
        ].filter(Boolean);
        const imports = `import { Input${v.suffix ? ", InputAction" : ""} } from "@domoai/ui";\n${v.startIcon || v.endIcon ? `import { CubeLineIcon } from "@domoai/icons";\n` : ""}`;
        const jsx = attrs.length > 3 ? `<Input\n${attrs.map((a) => `  ${a}`).join("\n")}\n/>` : `<Input ${attrs.join(" ")} />`;
        return `${imports}\n${jsx}`;
      }}
    >
      {(v) => (
        <div className="w-full max-w-sm">
          <Input
            aria-label="Name"
            variant={v.variant}
            placeholder="Enter your content"
            startIcon={v.startIcon ? <CubeLineIcon /> : undefined}
            endIcon={v.endIcon ? <CubeLineIcon /> : undefined}
            suffix={v.suffix ? <InputAction>Get code</InputAction> : undefined}
            helpText={v.helpText ? "This is extra text" : undefined}
            isInvalid={v.isInvalid}
            errorMessage={v.isInvalid ? ERROR : undefined}
            isDisabled={v.isDisabled}
          />
        </div>
      )}
    </Playground>
  );
}

function CodeCountdown() {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return (
    <Input
      aria-label="Verification code"
      placeholder="Verification code"
      className="w-80"
      suffix={
        <InputAction isDisabled={left > 0} onPress={() => setLeft(59)}>
          {left > 0 ? `${left}s Resend Code` : "Get code"}
        </InputAction>
      }
    />
  );
}

export const inputDocs: ComponentDocs = {
  compare: ["input"],
  preview: () => <Input aria-label="Preview" placeholder="Enter your content" startIcon={<CubeLineIcon />} className="w-56" />,
  playground: InputPlayground,
  examples: [
    {
      id: "variants",
      title: "外观",
      description: "filled（默认）、subtle（放在图片 / 半透明背景上）、outline（需要强调边界时）。",
      code: `<Input aria-label="Filled" variant="filled" placeholder="Filled" />\n<Input aria-label="Subtle" variant="subtle" placeholder="Subtle" />\n<Input aria-label="Outline" variant="outline" placeholder="Outline" />`,
      render: () => (
        <div className="flex w-full max-w-sm flex-col gap-4">
          <Input aria-label="Filled" variant="filled" placeholder="Filled" />
          <Input aria-label="Subtle" variant="subtle" placeholder="Subtle" />
          <Input aria-label="Outline" variant="outline" placeholder="Outline" />
        </div>
      ),
    },
    {
      id: "icons",
      title: "图标与辅助说明",
      description: "左侧图标在空值时变暗、输入后变亮；helpText 显示在输入框下方。",
      code: `<Input aria-label="Name" placeholder="Enter your content" startIcon={<CubeLineIcon />} endIcon={<CubeLineIcon />} helpText="This is extra text" />`,
      render: () => (
        <div className="w-full max-w-sm">
          <Input aria-label="Name" placeholder="Enter your content" startIcon={<CubeLineIcon />} endIcon={<CubeLineIcon />} helpText="This is extra text" />
        </div>
      ),
    },
    {
      id: "suffix",
      title: "文字操作（获取验证码）",
      description: "点击「Get code」后进入 59 秒倒计时（禁用态）。",
      code: `<Input\n  aria-label="Verification code"\n  placeholder="Verification code"\n  suffix={<InputAction isDisabled={left > 0} onPress={send}>{left > 0 ? \`\${left}s Resend Code\` : "Get code"}</InputAction>}\n/>`,
      render: () => <CodeCountdown />,
    },
    {
      id: "invalid",
      title: "错误",
      description: "红色描边、红色文字和错误提示，辅助说明会被错误提示替换。",
      code: `<Input aria-label="Email" defaultValue="wrong@" isInvalid errorMessage="Something went wrong, please try again." startIcon={<CubeLineIcon />} />`,
      render: () => (
        <div className="w-full max-w-sm">
          <Input aria-label="Email" defaultValue="wrong@" isInvalid errorMessage="Something went wrong, please try again." startIcon={<CubeLineIcon />} />
        </div>
      ),
    },
    {
      id: "disabled",
      title: "禁用",
      code: `<Input aria-label="Disabled" defaultValue="Disabled" isDisabled helpText="This is extra text" />`,
      render: () => (
        <div className="w-full max-w-sm">
          <Input aria-label="Disabled" defaultValue="Disabled" isDisabled helpText="This is extra text" />
        </div>
      ),
    },
  ],
};
