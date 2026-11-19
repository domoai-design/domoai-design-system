"use client";

import { CloseLineIcon, DownSmallLineIcon, HelpFillIcon, OptimizeLineIcon, ProfileLineIcon } from "@domoai/icons";
import { Button, TextArea, TextAreaAction } from "@domoai/ui";
import { useState } from "react";
import type { ComponentDocs } from "./types";

const PLACEHOLDER = "Describe your video, accurate prompt could make generation result better.";

function PromptDemo() {
  const [value, setValue] = useState("");
  return (
    <TextArea
      title="Prompt"
      isRequired
      tip="Describe subject, action and scene"
      headerEnd={<TextAreaAction icon={<HelpFillIcon />}>Tutorial</TextAreaAction>}
      footer={
        <Button variant="outline" size="xs" isDisabled={!value} startIcon={<OptimizeLineIcon />}>
          AI optimize
        </Button>
      }
      maxLength={1000}
      isResizable
      placeholder={PLACEHOLDER}
      value={value}
      onChange={setValue}
    />
  );
}

function SpeechDemo() {
  const [items, setItems] = useState(["A", "B"]);
  return (
    <div className="flex w-full flex-col gap-3">
      {items.map((s) => (
        <TextArea
          key={s}
          variant="speech"
          aria-label={`Speaker ${s} line`}
          placeholder={PLACEHOLDER}
          headerStart={
            <Button variant="outline" size="xs" startIcon={<ProfileLineIcon />} endIcon={<DownSmallLineIcon />}>
              Speaker {s}
            </Button>
          }
          headerEnd={
            <Button variant="ghost" size="xs" isIconOnly aria-label="Remove" onPress={() => setItems((v) => v.filter((x) => x !== s))}>
              <CloseLineIcon />
            </Button>
          }
        />
      ))}
    </div>
  );
}

export const textareaDocs: ComponentDocs = {
  compare: ["textarea"],
  preview: () => (
    <div className="w-64">
      <TextArea title="Prompt" isRequired placeholder="Describe your video" height={120} />
    </div>
  ),
  examples: [
    {
      id: "prompt",
      title: "提示词（default）",
      description: "标题 + 必填星号 + 帮助图标；头部右侧 Tutorial；底部 AI optimize、字数统计与拖动缩放手柄。聚焦时显示 1.5px 描边。",
      code: `<TextArea
  title="Prompt"
  isRequired
  tip="Describe subject, action and scene"
  headerEnd={<TextAreaAction icon={<HelpFillIcon />}>Tutorial</TextAreaAction>}
  footer={<Button variant="outline" size="xs" isDisabled={!value} startIcon={<OptimizeLineIcon />}>AI optimize</Button>}
  maxLength={1000}
  isResizable
  placeholder="Describe your video…"
  value={value}
  onChange={setValue}
/>`,
      render: () => (
        <div className="w-full max-w-md">
          <PromptDemo />
        </div>
      ),
    },
    {
      id: "speech",
      title: "配音段落（speech）",
      description: "头部左侧为说话人选择，右侧为删除按钮；没有底部栏。",
      code: `<TextArea
  variant="speech"
  aria-label="Speaker A line"
  headerStart={<Button variant="outline" size="xs" startIcon={<ProfileLineIcon />} endIcon={<DownSmallLineIcon />}>Speaker A</Button>}
  headerEnd={<Button variant="ghost" size="xs" isIconOnly aria-label="Remove"><CloseLineIcon /></Button>}
/>`,
      render: () => (
        <div className="w-full max-w-md">
          <SpeechDemo />
        </div>
      ),
    },
    {
      id: "minimal",
      title: "精简",
      description: "只传标题与 hasValue；不传 footer / maxLength / isResizable 时不显示底部栏（Figma showFooter=false）。",
      code: `<TextArea title="Description" defaultValue="A robot dancing in neon lights." height={120} />`,
      render: () => (
        <div className="w-full max-w-md">
          <TextArea title="Description" defaultValue="A robot dancing in neon lights." height={120} />
        </div>
      ),
    },
    {
      id: "states",
      title: "错误与禁用",
      description: "Figma 未设计这两种状态，沿用 Input：错误为红色描边 + 提示，禁用整体 50% 透明度。",
      code: `<TextArea title="Prompt" isInvalid errorMessage="Something went wrong, please try again." maxLength={1000} />\n<TextArea title="Prompt" isDisabled defaultValue="Disabled" maxLength={1000} />`,
      render: () => (
        <div className="flex w-full max-w-md flex-col gap-4">
          <TextArea title="Prompt" isInvalid errorMessage="Something went wrong, please try again." maxLength={1000} height={120} />
          <TextArea title="Prompt" isDisabled defaultValue="Disabled" maxLength={1000} height={120} />
        </div>
      ),
    },
  ],
};
