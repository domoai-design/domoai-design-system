"use client";

import { CloseLineIcon, DownSmallLineIcon, HelpFillIcon, OptimizeLineIcon, ProfileLineIcon } from "@domoai/icons";
import { Button, CreationPanelExpandButton, PromptModal, TextArea, TextAreaAction, type TextAreaVariant } from "@domoai/ui";
import { useState } from "react";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

const PLACEHOLDER = "Describe your video, accurate prompt could make generation result better.";
const VARIANTS: TextAreaVariant[] = ["default", "speech"];
const TIP = "Describe subject, action and scene";
const ERROR = "Something went wrong, please try again.";

const SPEAKER_CODE = `<Button variant="outline" size="xs" startIcon={<ProfileLineIcon />} endIcon={<DownSmallLineIcon />}>Speaker A</Button>`;
const REMOVE_CODE = `<Button variant="ghost" size="xs" isIconOnly aria-label="Remove"><CloseLineIcon /></Button>`;
const TUTORIAL_CODE = `<TextAreaAction icon={<HelpFillIcon />}>Tutorial</TextAreaAction>`;
const OPTIMIZE_CODE = `<Button variant="outline" size="xs" startIcon={<OptimizeLineIcon />}>AI optimize</Button>`;

/**
 * 调参面板（与 HeroUI 文档一致）：参数名即 prop 名，代码随选择实时更新。
 * speech 变体头部固定为说话人选择（headerStart），没有标题与底部栏，title / isRequired / tip / footer / maxLength / isResizable 不生效。
 */
function TextAreaPlayground() {
  return (
    <Playground
      defaults={{
        variant: "default" as TextAreaVariant,
        title: false,
        isRequired: false,
        tip: false,
        headerEnd: false,
        footer: false,
        maxLength: false,
        isResizable: false,
        isFilled: false,
        isInvalid: false,
        isDisabled: false,
      }}
      controls={[
        { prop: "variant", type: "segmented", options: VARIANTS },
        { prop: "title", type: "switch", hidden: (v) => v.variant === "speech" },
        { prop: "isRequired", type: "switch", hidden: (v) => v.variant === "speech" },
        { prop: "tip", type: "switch", hidden: (v) => v.variant === "speech" },
        { prop: "headerEnd", type: "switch" },
        { prop: "footer", type: "switch", hidden: (v) => v.variant === "speech" },
        { prop: "maxLength", type: "switch", hidden: (v) => v.variant === "speech" },
        { prop: "isResizable", type: "switch", hidden: (v) => v.variant === "speech" },
        { prop: "isFilled", type: "switch" },
        { prop: "isInvalid", type: "switch" },
        { prop: "isDisabled", type: "switch" },
      ]}
      code={(v) => {
        const speech = v.variant === "speech";
        const attrs = speech
          ? [`variant="speech"`, `aria-label="Speaker A line"`, `headerStart={${SPEAKER_CODE}}`, v.headerEnd ? `headerEnd={${REMOVE_CODE}}` : ""]
          : [
              v.title ? `title="Prompt"` : `aria-label="Prompt"`,
              v.isRequired ? "isRequired" : "",
              v.tip ? `tip="${TIP}"` : "",
              v.headerEnd ? `headerEnd={${TUTORIAL_CODE}}` : "",
              v.footer ? `footer={${OPTIMIZE_CODE}}` : "",
              v.maxLength ? "maxLength={1000}" : "",
              v.isResizable ? "isResizable" : "",
            ];
        attrs.push(v.isFilled ? "isFilled" : "", `placeholder="${PLACEHOLDER}"`, v.isInvalid ? `isInvalid errorMessage="${ERROR}"` : "", v.isDisabled ? "isDisabled" : "");
        const icons = speech
          ? ["DownSmallLineIcon", "ProfileLineIcon", ...(v.headerEnd ? ["CloseLineIcon"] : [])]
          : [...(v.headerEnd ? ["HelpFillIcon"] : []), ...(v.footer ? ["OptimizeLineIcon"] : [])];
        const components = [speech || v.footer ? "Button" : "", "TextArea", !speech && v.headerEnd ? "TextAreaAction" : ""].filter(Boolean);
        const imports = `import { ${components.join(", ")} } from "@domoai/ui";\n${icons.length ? `import { ${icons.sort().join(", ")} } from "@domoai/icons";\n` : ""}`;
        return `${imports}\n<TextArea\n${attrs
          .filter(Boolean)
          .map((a) => `  ${a}`)
          .join("\n")}\n/>`;
      }}
    >
      {(v) => {
        const speech = v.variant === "speech";
        return (
          <div className="w-full max-w-md">
            {speech ? (
              <TextArea
                variant="speech"
                aria-label="Speaker A line"
                headerStart={
                  <Button variant="outline" size="xs" startIcon={<ProfileLineIcon />} endIcon={<DownSmallLineIcon />}>
                    Speaker A
                  </Button>
                }
                headerEnd={
                  v.headerEnd ? (
                    <Button variant="ghost" size="xs" isIconOnly aria-label="Remove">
                      <CloseLineIcon />
                    </Button>
                  ) : undefined
                }
                isFilled={v.isFilled}
                placeholder={PLACEHOLDER}
                isInvalid={v.isInvalid}
                errorMessage={v.isInvalid ? ERROR : undefined}
                isDisabled={v.isDisabled}
              />
            ) : (
              <TextArea
                title={v.title ? "Prompt" : undefined}
                aria-label={v.title ? undefined : "Prompt"}
                isRequired={v.isRequired}
                tip={v.tip ? TIP : undefined}
                headerEnd={v.headerEnd ? <TextAreaAction icon={<HelpFillIcon />}>Tutorial</TextAreaAction> : undefined}
                footer={
                  v.footer ? (
                    <Button variant="outline" size="xs" startIcon={<OptimizeLineIcon />}>
                      AI optimize
                    </Button>
                  ) : undefined
                }
                maxLength={v.maxLength ? 1000 : undefined}
                isResizable={v.isResizable}
                isFilled={v.isFilled}
                placeholder={PLACEHOLDER}
                isInvalid={v.isInvalid}
                errorMessage={v.isInvalid ? ERROR : undefined}
                isDisabled={v.isDisabled}
              />
            )}
          </div>
        );
      }}
    </Playground>
  );
}

function PromptDemo({ initial = "" }: { initial?: string }) {
  const [value, setValue] = useState(initial);
  const [isOpen, setOpen] = useState(false);
  return (
    <>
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
        footerEnd={value ? <CreationPanelExpandButton onPress={() => setOpen(true)} /> : undefined}
        maxLength={1000}
        placeholder={PLACEHOLDER}
        value={value}
        onChange={setValue}
      />
      <PromptModal isOpen={isOpen} onOpenChange={setOpen} value={value} onChange={setValue} maxLength={1000} placeholder={PLACEHOLDER} />
    </>
  );
}

/** 重复到指定字数的示例提示词 */
const SENTENCE = "A robot dancing in neon lights. ";
const promptOf = (length: number) => SENTENCE.repeat(Math.ceil(length / SENTENCE.length)).slice(0, length);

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
  playground: TextAreaPlayground,
  examples: [
    {
      id: "prompt",
      title: "提示词（default）",
      description: "标题 + 必填星号 + 帮助图标；头部右侧 Tutorial；底部 AI optimize，写了内容后右下角出现放大按钮（打开提示词弹窗）。聚焦时显示 1.5px 描边。",
      code: `<TextArea
  title="Prompt"
  isRequired
  tip="Describe subject, action and scene"
  headerEnd={<TextAreaAction icon={<HelpFillIcon />}>Tutorial</TextAreaAction>}
  footer={<Button variant="outline" size="xs" isDisabled={!value} startIcon={<OptimizeLineIcon />}>AI optimize</Button>}
  footerEnd={value ? <CreationPanelExpandButton onPress={() => setPromptOpen(true)} /> : null}
  maxLength={1000}
  placeholder="Describe your video…"
  value={value}
  onChange={setValue}
/>
<PromptModal isOpen={isPromptOpen} onOpenChange={setPromptOpen} value={value} onChange={setValue} maxLength={1000} />`,
      render: () => (
        <div className="w-full max-w-md">
          <PromptDemo />
        </div>
      ),
    },
    {
      id: "limit",
      title: "字数上限（maxLength）",
      description: "写到上限的 90% 才显示字数；超出后字数变红、不截断文字，由页面把 Generate 设为不可点。超了多少一眼能看到，用户自己决定删哪一段。",
      code: `<TextArea title="Prompt" maxLength={1000} value={prompt} onChange={setPrompt} />
<GenerateButton isDisabled={!prompt || prompt.length > 1000} />`,
      render: () => (
        <div className="flex w-full max-w-md flex-col gap-4">
          <PromptDemo initial={promptOf(920)} />
          <PromptDemo initial={promptOf(1050)} />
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
