"use client";

import { Button, CreationPanelClearButton, CreationPanelExpandButton, MentionButton, MentionTextArea, PromptModal, type MentionReference, type MentionTextAreaHandle } from "@domoai/ui";
import { useRef, useState } from "react";
import { withBase } from "../lib/base-path";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

const IMG1 = withBase("/visual/upload-sample-r2v-1.jpg");
const IMG2 = withBase("/visual/upload-sample-r2v-2.jpg");
const POSTER = withBase("/visual/upload-sample-video-poster.jpg");
const VIDEO = withBase("/visual/mention-sample-video.webm");
const AUDIO = withBase("/visual/mention-sample-audio.mp3");

/** 与 Figma Web UI A018 一致的一组已上传素材：Image1 / Image2 / Video1 / Audio1。 */
export const MENTION_REFERENCES: MentionReference[] = [
  { id: "i1", type: "image", label: "Image1", thumbnail: IMG1 },
  { id: "i2", type: "image", label: "Image2", thumbnail: IMG2 },
  { id: "v1", type: "video", label: "Video1", thumbnail: POSTER, src: VIDEO, duration: 5 },
  { id: "a1", type: "audio", label: "Audio1", src: AUDIO, duration: 3 },
];

/** Figma Group 12 的日文素材名。 */
const JA_REFERENCES: MentionReference[] = [
  { id: "i1", type: "image", label: "画像 1", thumbnail: IMG1 },
  { id: "v1", type: "video", label: "動画 1", thumbnail: POSTER, src: VIDEO, duration: 5 },
  { id: "a1", type: "audio", label: "音声 1", src: AUDIO, duration: 3 },
];

/** 素材多时（Omni Reference 最多 50 个）：菜单最高 355，超出后在菜单内滚动。 */
const IMGS = [IMG1, IMG2, withBase("/visual/upload-sample-r2v-3.jpg")];
const MANY_REFERENCES: MentionReference[] = [
  ...Array.from({ length: 9 }, (_, i): MentionReference => ({ id: `i${i + 1}`, type: "image", label: `Image${i + 1}`, thumbnail: IMGS[i % 3] })),
  { id: "v1", type: "video", label: "Video1", thumbnail: POSTER, src: VIDEO, duration: 5 },
  { id: "v2", type: "video", label: "Video2", thumbnail: POSTER, src: VIDEO, duration: 5 },
  { id: "a1", type: "audio", label: "Audio1", src: AUDIO, duration: 3 },
];

const ROBOT = "A robot dancing in neon lights.";
export const MENTION_FILLED = `${ROBOT} @Image1 ${ROBOT} @Video1 ${ROBOT}`;
export const MENTION_PLACEHOLDER =
  "Upload images, videos or audio to freely combine characters, scenes, actions and music. e.g. @Image1 as the starting frame, @Video2 for motion, @Audio3 as the soundtrack";

const REFERENCES_CODE = `const references: MentionReference[] = [
  { id: "i1", type: "image", label: "Image1", thumbnail: image1 },
  { id: "i2", type: "image", label: "Image2", thumbnail: image2 },
  { id: "v1", type: "video", label: "Video1", thumbnail: poster, src: videoUrl, duration: 5 },
  { id: "a1", type: "audio", label: "Audio1", src: audioUrl, duration: 3 },
];`;

/** 全能参考的提示词框：底部 @ 按钮；有内容后显示 ↻ 和放大按钮（点开 PromptModal），同 CreationPanel omni-reference。 */
function OmniPrompt({ initial = "", references = MENTION_REFERENCES, placeholder = MENTION_PLACEHOLDER }: { initial?: string; references?: MentionReference[]; placeholder?: string }) {
  const [value, setValue] = useState(initial);
  const [isOpen, setOpen] = useState(false);
  const clear = value ? () => setValue("") : undefined;
  return (
    <>
      <MentionTextArea
        title="Prompt"
        height={348}
        references={references}
        value={value}
        onChange={setValue}
        placeholder={placeholder}
        maxLength={15000}
        footer={
          <>
            <MentionButton />
            {clear ? <CreationPanelClearButton onPress={clear} /> : null}
          </>
        }
        footerEnd={value ? <CreationPanelExpandButton onPress={() => setOpen(true)} /> : undefined}
      />
      <PromptModal isOpen={isOpen} onOpenChange={setOpen} value={value} onChange={setValue} references={references} placeholder={placeholder} maxLength={15000} onClear={clear} />
    </>
  );
}

function RefDemo() {
  const ref = useRef<MentionTextAreaHandle>(null);
  const [value, setValue] = useState("");
  return (
    <div className="flex w-full flex-col gap-3">
      <MentionTextArea ref={ref} aria-label="Prompt" height={120} references={MENTION_REFERENCES} value={value} onChange={setValue} placeholder="Describe the video…" />
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" size="sm" onPress={() => ref.current?.openMention()}>
          Insert reference
        </Button>
        <Button variant="ghost" size="sm" onPress={() => ref.current?.clear()}>
          Clear
        </Button>
        <span className="min-w-0 flex-1 truncate typo-code-12-400 text-foreground-tertiary">{JSON.stringify(value)}</span>
      </div>
    </div>
  );
}

/** 删除素材后，提示词里对应的标签变成灰色 @Image2（Shot disabled）。 */
function DeletedDemo() {
  const [refs, setRefs] = useState(MENTION_REFERENCES);
  const hasImage2 = refs.some((r) => r.id === "i2");
  return (
    <div className="flex w-full flex-col gap-3">
      <MentionTextArea aria-label="Prompt" height={120} references={refs} defaultValue={`${ROBOT} @Image1 and @Image2 dancing together.`} footer={<MentionButton />} />
      <div>
        <Button variant="secondary" size="sm" onPress={() => setRefs(hasImage2 ? MENTION_REFERENCES.filter((r) => r.id !== "i2") : MENTION_REFERENCES)}>
          {hasImage2 ? "Delete Image2" : "Restore Image2"}
        </Button>
      </div>
    </div>
  );
}

function MentionPlayground() {
  return (
    <Playground
      defaults={{ title: true, references: true, filled: false, isFilled: false, isDisabled: false, maxLength: false }}
      controls={[
        { prop: "title", type: "switch" },
        { prop: "references", type: "switch" },
        { prop: "filled", label: "value", type: "switch" },
        { prop: "isFilled", type: "switch" },
        { prop: "maxLength", type: "switch" },
        { prop: "isDisabled", type: "switch" },
      ]}
      code={(v) =>
        `import { MentionButton, MentionTextArea } from "@domoai/ui";\n\n<MentionTextArea\n${[
          v.title ? `  title="Prompt"` : `  aria-label="Prompt"`,
          v.references ? "  references={references}" : "",
          v.filled ? `  defaultValue="${MENTION_FILLED}"` : "",
          `  placeholder="Describe the video…"`,
          "  footer={<MentionButton />}",
          v.maxLength ? "  maxLength={1000}" : "",
          v.isFilled ? "  isFilled" : "",
          v.isDisabled ? "  isDisabled" : "",
        ]
          .filter(Boolean)
          .join("\n")}\n/>`
      }
    >
      {(v) => (
        <div className="w-full max-w-md">
          <MentionTextArea
            key={`${v.filled}-${v.references}`}
            title={v.title ? "Prompt" : undefined}
            aria-label={v.title ? undefined : "Prompt"}
            references={v.references ? MENTION_REFERENCES : []}
            defaultValue={v.filled ? MENTION_FILLED : undefined}
            placeholder="Describe the video…"
            footer={<MentionButton />}
            maxLength={v.maxLength ? 1000 : undefined}
            isFilled={v.isFilled}
            isDisabled={v.isDisabled}
          />
        </div>
      )}
    </Playground>
  );
}

export const mentionTextAreaDocs: ComponentDocs = {
  compare: [],
  preview: () => (
    <div className="w-64">
      <MentionTextArea aria-label="Prompt" height={120} references={MENTION_REFERENCES} defaultValue="A robot @Image1 dancing to @Audio1" />
    </div>
  ),
  playground: MentionPlayground,
  examples: [
    {
      id: "omni",
      title: "全能参考提示词（输入 @ 或点 @ 按钮）",
      description:
        "输入 @（或全角 ＠）、或点底部 @ 按钮，在光标下方弹出已上传素材菜单：↑ ↓ 移动、Home / End 跳到首尾、Enter 确认、Esc 关闭；继续输入文字按名称筛选（Image1 / Video1 / Audio1，忽略大小写与空格），Space 在用方向键选中或文字正好是名称时确认，否则照常输入空格。下方放不下时菜单向上展开，不超出视口。写了内容后出现 ↻（清空）和右下角放大按钮（打开提示词弹窗）。",
      code: `${REFERENCES_CODE}

<MentionTextArea
  title="Prompt"
  height="fill"
  references={references}
  value={prompt}
  onChange={setPrompt}
  placeholder="Upload images, videos or audio to freely combine characters, scenes, actions and music. e.g. @Image1 as the starting frame, @Video2 for motion, @Audio3 as the soundtrack"
  footer={
    <>
      <MentionButton />
      {hasInputs ? <CreationPanelClearButton onPress={clearAll} /> : null}
    </>
  }
  maxLength={model.promptLimit}
  footerEnd={prompt ? <CreationPanelExpandButton onPress={() => setPromptOpen(true)} /> : null}
/>
<PromptModal isOpen={isPromptOpen} onOpenChange={setPromptOpen} value={prompt} onChange={setPrompt} references={references} maxLength={model.promptLimit} onClear={hasInputs ? clearAll : undefined} />`,
      render: () => (
        <div className="w-full max-w-111">
          <OmniPrompt />
        </div>
      ),
    },
    {
      id: "filled",
      title: "已引用素材（标签、拖动、悬停预览）",
      description:
        "值里的 @Image1 / @Video1 显示为 Shot 标签：Backspace / Delete 整个删除，光标不会进入标签；按住标签拖到文本里的其他位置（显示插入光标）。悬停标签在上方 4px 显示预览：图片 160 方图；视频自动循环播放（静音），右下角按剩余时间倒计时；音频是带播放按钮的波形卡片（指针可移进卡片点播放）。复制得到纯文本 @Image1，粘贴富文本只取纯文本，粘贴的 @Image1 会变回标签。",
      code: `<MentionTextArea title="Prompt" height="fill" references={references} defaultValue="A robot dancing in neon lights. @Image1 A robot dancing in neon lights. @Video1 A robot dancing in neon lights." footer={<MentionButton />} />`,
      render: () => (
        <div className="w-full max-w-111">
          <OmniPrompt initial={`${MENTION_FILLED} @Audio1`} />
        </div>
      ),
    },
    {
      id: "many",
      title: "素材很多（菜单滚动）",
      description: "菜单最高 355（与生成面板模型菜单一致），超出后在菜单内滚动，最后一项在边缘截断提示还有更多；用 ↑ ↓ / Home / End 移动时高亮项始终滚到可见范围内。输入 @Image 按名称前缀筛选。",
      code: `<MentionTextArea title="Prompt" references={references /* 12 个素材 */} footer={<MentionButton />} />`,
      render: () => (
        <div className="w-full max-w-111">
          <MentionTextArea title="Prompt" height={200} references={MANY_REFERENCES} placeholder="Type @ to reference an upload" footer={<MentionButton />} />
        </div>
      ),
    },
    {
      id: "japanese",
      title: "本地化素材名（日文）",
      description: "素材名就是引用写法：传「画像 1 / 動画 1 / 音声 1」时值为 @画像 1，名称可以带空格；输入「@画像1」或「@がぞう」后按名称筛选（忽略空格）。日文输入法组字过程中不会打断，组字时按 Enter 只确认文字，不会选中菜单项。",
      code: `<MentionTextArea
  title="プロンプト"
  references={[
    { id: "i1", type: "image", label: "画像 1", thumbnail: image1 },
    { id: "v1", type: "video", label: "動画 1", thumbnail: poster, src: videoUrl, duration: 5 },
    { id: "a1", type: "audio", label: "音声 1", src: audioUrl, duration: 3 },
  ]}
  defaultValue="ネオンの中で踊るロボット。@画像 1 の人物が @動画 1 の動きで踊る。"
  footer={<MentionButton aria-label="参照" />}
/>`,
      render: () => (
        <div className="w-full max-w-111">
          <MentionTextArea
            title="プロンプト"
            height={200}
            references={JA_REFERENCES}
            defaultValue="ネオンの中で踊るロボット。@画像 1 の人物が @動画 1 の動きで踊る。BGM は @音声 1。"
            placeholder="画像・動画・音声をアップロードし、@ で参照できます"
            menuLabel="参照"
            footer={<MentionButton aria-label="参照" />}
          />
        </div>
      ),
    },
    {
      id: "ref",
      title: "命令式打开（ref）",
      description: "ref.openMention() 在光标处插入 @ 并打开菜单（光标前已是单独的 @ 时不重复插入），ref.clear() 清空（可撤销）。下方显示 onChange 拿到的纯文本值。",
      code: `const ref = useRef<MentionTextAreaHandle>(null);
<MentionTextArea ref={ref} aria-label="Prompt" references={references} value={value} onChange={setValue} />
<Button onPress={() => ref.current?.openMention()}>Insert reference</Button>
<Button onPress={() => ref.current?.clear()}>Clear</Button>`,
      render: () => (
        <div className="w-full max-w-md">
          <RefDemo />
        </div>
      ),
    },
    {
      id: "deleted",
      title: "素材被删除",
      description: "references 里没有的标签显示为 Shot disabled（灰色 @Image2，没有缩略图和预览），值不变；素材恢复后自动变回正常标签。",
      code: `<MentionTextArea aria-label="Prompt" references={references.filter((r) => r.id !== "i2")} defaultValue="… @Image1 and @Image2 dancing together." />`,
      render: () => (
        <div className="w-full max-w-md">
          <DeletedDemo />
        </div>
      ),
    },
    {
      id: "empty",
      title: "没有素材 / 禁用 / 错误",
      description: "没有可引用的素材时不显示 @ 按钮，输入 @ 只是文字、不弹菜单；传了素材后按钮自动出现。禁用为整体 50% 透明度；错误沿用 TextArea（红色描边 + 提示）。",
      code: `<MentionTextArea aria-label="Prompt" references={[]} placeholder="Upload references first" footer={<MentionButton />} />
<MentionTextArea aria-label="Prompt" isDisabled defaultValue="A robot @Image1" references={references} />
<MentionTextArea aria-label="Prompt" isInvalid errorMessage="Something went wrong, please try again." references={references} />`,
      render: () => (
        <div className="flex w-full max-w-md flex-col gap-4">
          <MentionTextArea aria-label="Prompt" height={120} references={[]} placeholder="Upload references first" footer={<MentionButton />} />
          <MentionTextArea aria-label="Prompt" height={120} isDisabled defaultValue={`A robot @Image1 ${ROBOT}`} references={MENTION_REFERENCES} footer={<MentionButton />} />
          <MentionTextArea aria-label="Prompt" height={120} isInvalid errorMessage="Something went wrong, please try again." references={MENTION_REFERENCES} footer={<MentionButton />} />
        </div>
      ),
    },
  ],
};

