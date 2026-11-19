"use client";

import { AdjustLineIcon } from "@domoai/icons";
import { Button, Form, FormField, Input, Radio, RadioGroup, SelectionGroup, TextArea, type FormFieldOrientation } from "@domoai/ui";
import { useState, type ReactNode } from "react";
import { CodeView } from "../site/code";
import type { ComponentDocs } from "./types";

type ControlType = "Input" | "Textarea" | "Radio";
const TYPES: ControlType[] = ["Input", "Textarea", "Radio"];
const ORIENTATIONS: FormFieldOrientation[] = ["vertical", "horizontal"];

const CONTROL_CODE: Record<ControlType, string> = {
  Input: `  <Input placeholder="Enter your content" />`,
  Textarea: `  <TextArea isFilled height={80} isResizable placeholder="Describe your video" />`,
  Radio: `  <RadioGroup defaultValue="standard">\n    <Radio value="standard">Standard</Radio>\n    <Radio value="high">High</Radio>\n    <Radio value="ultra">Ultra</Radio>\n  </RadioGroup>`,
};

function Control({ type }: { type: ControlType }) {
  if (type === "Input") return <Input placeholder="Enter your content" />;
  if (type === "Textarea") return <TextArea isFilled height={80} isResizable placeholder="Describe your video" />;
  return (
    <RadioGroup defaultValue="standard">
      <Radio value="standard">Standard</Radio>
      <Radio value="high">High</Radio>
      <Radio value="ultra">Ultra</Radio>
    </RadioGroup>
  );
}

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

/** 调参面板：type / orientation / showRequired / showTip / showColon，代码随选择实时更新。 */
function Playground() {
  const [type, setType] = useState<ControlType>("Input");
  const [orientation, setOrientation] = useState<FormFieldOrientation>("vertical");
  const [required, setRequired] = useState<"off" | "on">("on");
  const [tip, setTip] = useState<"off" | "on">("off");
  const [colon, setColon] = useState<"off" | "on">("off");
  const [panel, setPanel] = useState(true);
  const props = `${orientation === "horizontal" ? ` orientation="horizontal"` : ""}${required === "on" ? " isRequired" : ""}${tip === "on" ? ` tip="Shown on hover"` : ""}${colon === "on" ? " showColon" : ""}`;
  const code = `import { FormField, ${type === "Input" ? "Input" : type === "Textarea" ? "TextArea" : "Radio, RadioGroup"} } from "@domoai/ui";\n\n<FormField label="Label"${props}>\n${CONTROL_CODE[type]}\n</FormField>`;
  return (
    <div className="rounded-3xl bg-background-secondary p-2">
      <div className="relative flex min-h-96 flex-col overflow-hidden rounded-2xl preview-canvas xl:flex-row">
        <div className="flex min-h-56 flex-1 items-center justify-center p-10">
          <FormField
            key={`${type}-${orientation}`}
            label="Label"
            orientation={orientation}
            isRequired={required === "on"}
            tip={tip === "on" ? "Shown on hover" : undefined}
            showColon={colon === "on"}
            className="w-full max-w-sm"
          >
            <Control type={type} />
          </FormField>
        </div>
        <div className="absolute top-3 right-3 z-10">
          <Button variant="ghost" size="sm" isIconOnly aria-label="属性面板" onPress={() => setPanel((v) => !v)}>
            <AdjustLineIcon />
          </Button>
        </div>
        {panel ? (
          <div className="m-3 flex w-auto flex-col gap-4 rounded-2xl bg-surface p-4 xl:mt-14 xl:w-72">
            <Chooser label="type 控件" options={TYPES} value={type} onChange={setType} />
            <Chooser label="orientation 方向" options={ORIENTATIONS} value={orientation} onChange={setOrientation} />
            <Chooser label="isRequired（showRequired）" options={["off", "on"] as const} value={required} onChange={setRequired} />
            <Chooser label="tip（showTip）" options={["off", "on"] as const} value={tip} onChange={setTip} />
            <Chooser label="showColon" options={["off", "on"] as const} value={colon} onChange={setColon} />
          </div>
        ) : null}
      </div>
      <CodeView code={code} collapsible />
    </div>
  );
}

function Grid({ children }: { children: ReactNode }) {
  return <div className="grid w-full grid-cols-1 gap-8 xl:grid-cols-2">{children}</div>;
}

function FeedbackForm() {
  const [result, setResult] = useState<string | null>(null);
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <Form
        className="flex flex-col gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          setResult(JSON.stringify(Object.fromEntries(new FormData(e.currentTarget))));
        }}
        onReset={() => setResult(null)}
      >
        <FormField label="Name" isRequired>
          <Input name="name" placeholder="Enter your name" />
        </FormField>
        <FormField label="Email" isRequired description="We'll only use it to reply to you.">
          <Input name="email" type="email" placeholder="Enter your email" />
        </FormField>
        <FormField label="Topic" isRequired tip="Helps us route your message">
          <RadioGroup name="topic" defaultValue="bug">
            <Radio value="bug">Bug</Radio>
            <Radio value="idea">Idea</Radio>
            <Radio value="other">Other</Radio>
          </RadioGroup>
        </FormField>
        <FormField label="Message">
          <TextArea isFilled name="message" height={120} maxLength={500} placeholder="Tell us more" />
        </FormField>
        <div className="flex gap-2">
          <Button type="submit">Submit</Button>
          <Button type="reset" variant="secondary">
            Reset
          </Button>
        </div>
      </Form>
      {result ? <code className="typo-code-12-400 break-all text-foreground-tertiary">{result}</code> : null}
    </div>
  );
}

function InvalidField() {
  const [value, setValue] = useState("domo");
  const invalid = value.length > 0 && !/^[a-z0-9_]{5,}$/.test(value);
  return (
    <FormField label="Username" isRequired description="At least 5 characters: a–z, 0–9 or _." isInvalid={invalid} errorMessage="Username must be at least 5 characters." className="w-full max-w-sm">
      <Input value={value} onChange={setValue} placeholder="Enter a username" />
    </FormField>
  );
}

export const formDocs: ComponentDocs = {
  compare: ["form"],
  preview: () => (
    <FormField label="Email" isRequired className="w-56">
      <Input placeholder="Enter your email" />
    </FormField>
  ),
  playground: Playground,
  examples: [
    {
      id: "types-orientations",
      title: "控件 × 方向",
      description:
        "Figma `type` 对应 children 里的控件（Input / TextArea / RadioGroup）。vertical 标签在上、间距 8px；horizontal 标签在左、间距 16px，标签与 Input / TextArea 的首行文字对齐（下移 12px），与单选组同一行。",
      code: `<FormField label="Label">\n  <Input placeholder="Enter your content" />\n</FormField>\n<FormField label="Label" orientation="horizontal">\n  <TextArea isFilled height={80} isResizable placeholder="Describe your video" />\n</FormField>\n<FormField label="Label" orientation="horizontal">\n  <RadioGroup defaultValue="standard">…</RadioGroup>\n</FormField>`,
      render: () => (
        <Grid>
          {TYPES.flatMap((type) =>
            ORIENTATIONS.map((orientation) => (
              <FormField key={`${type}-${orientation}`} label="Label" orientation={orientation}>
                <Control type={type} />
              </FormField>
            )),
          )}
        </Grid>
      ),
    },
    {
      id: "label-options",
      title: "必填 / 提示 / 冒号",
      description:
        "isRequired（showRequired）在标签后显示红色「*」并让控件必填；tip（showTip）显示 16px 帮助图标，悬停或 Tab 聚焦显示 Tooltip；showColon 在标签后加冒号。",
      code: `<FormField label="Prompt" isRequired>…</FormField>\n<FormField label="Prompt" tip="Describe what you want to see">…</FormField>\n<FormField label="Prompt" showColon>…</FormField>\n<FormField label="Prompt" orientation="horizontal" isRequired tip="Describe what you want to see" showColon>…</FormField>`,
      render: () => (
        <Grid>
          <FormField label="Prompt" isRequired>
            <Input placeholder="Enter your prompt" />
          </FormField>
          <FormField label="Prompt" tip="Describe what you want to see">
            <Input placeholder="Enter your prompt" />
          </FormField>
          <FormField label="Prompt" showColon>
            <Input placeholder="Enter your prompt" />
          </FormField>
          <FormField label="Prompt" orientation="horizontal" isRequired tip="Describe what you want to see" showColon>
            <Input placeholder="Enter your prompt" />
          </FormField>
        </Grid>
      ),
    },
    {
      id: "description-error",
      title: "说明与错误",
      description:
        "description 显示在控件下方（Body/12-400，tertiary）；isInvalid 时控件变红描边，说明被 errorMessage 替换（Figma 未设计错误态，沿用 Input 的错误样式）。输入少于 5 个字符查看效果。",
      code: `<FormField\n  label="Username" isRequired\n  description="At least 5 characters: a–z, 0–9 or _."\n  isInvalid={invalid}\n  errorMessage="Username must be at least 5 characters."\n>\n  <Input value={value} onChange={setValue} placeholder="Enter a username" />\n</FormField>`,
      render: () => <InvalidField />,
    },
    {
      id: "label-width",
      title: "横排对齐",
      description: "多个横排表单项传同一个 labelWidth，控件左侧对齐；其他控件（SelectionGroup 等）同样放进 children。",
      code: `<FormField label="Name" orientation="horizontal" labelWidth={72}>\n  <Input placeholder="Enter your name" />\n</FormField>\n<FormField label="Resolution" orientation="horizontal" labelWidth={72}>\n  <SelectionGroup type="radio" defaultValue="720p" options={[…]} />\n</FormField>`,
      render: () => (
        <div className="flex w-full max-w-md flex-col gap-6">
          <FormField label="Name" orientation="horizontal" labelWidth={72}>
            <Input placeholder="Enter your name" />
          </FormField>
          <FormField label="Resolution" orientation="horizontal" labelWidth={72} isRequired>
            <SelectionGroup
              type="radio"
              defaultValue="720p"
              options={[
                { id: "720p", label: "720p" },
                { id: "1080p", label: "1080p" },
                { id: "4k", label: "4K" },
              ]}
            />
          </FormField>
        </div>
      ),
    },
    {
      id: "submit",
      title: "完整表单",
      description:
        "外层用 Form（原生 form + React Aria 校验）。必填的输入框为空、邮箱格式不对时，提交会被拦截并由控件自身显示浏览器的校验信息；校验通过后显示提交的数据。",
      code: `<Form onSubmit={onSubmit} className="flex flex-col gap-6">\n  <FormField label="Name" isRequired>\n    <Input name="name" placeholder="Enter your name" />\n  </FormField>\n  <FormField label="Email" isRequired description="We'll only use it to reply to you.">\n    <Input name="email" type="email" placeholder="Enter your email" />\n  </FormField>\n  <FormField label="Topic" isRequired tip="Helps us route your message">\n    <RadioGroup name="topic" defaultValue="bug">…</RadioGroup>\n  </FormField>\n  <FormField label="Message">\n    <TextArea isFilled name="message" height={120} maxLength={500} placeholder="Tell us more" />\n  </FormField>\n  <Button type="submit">Submit</Button>\n</Form>`,
      render: () => <FeedbackForm />,
    },
  ],
};
