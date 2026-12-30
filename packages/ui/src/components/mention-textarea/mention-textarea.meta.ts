import type { ComponentMeta } from "../../meta.ts";

export const mentionTextAreaMeta: ComponentMeta = {
  name: "MentionTextArea",
  description:
    "带 @ 素材引用的提示词输入框（全能参考 Omni Reference）。外观同 TextArea；输入 @ 或点底部 @ 按钮在光标下方弹出已上传素材菜单，选中后变成行内标签（Shot），标签整体删除、可拖动换位置，悬停显示图片 / 视频（循环播放 + 倒计时）/ 音频预览。值是纯文本，引用写成 `@Image1`。",
  figma: {
    page: "（待补）A018 Omni Reference「未上线」提示词 @ 引用",
    nodeId: "12428:178137",
    url: "https://www.figma.com/design/pOmJayvXkysQFVncy6xOfp/DomoAI-Web-UI-V3.0?node-id=12428-178137",
  },
  usage: {
    do: [
      "需要在提示词里引用已上传素材时使用（Omni Reference）：`references` 传 Upload 的文件（id / type / label / thumbnail / src / duration）。",
      "底部放 `<MentionButton />`（Button secondary xs + AtLine）：点一下在光标处插入 @ 并打开菜单，再点一次关闭；不会把焦点从输入区移走。还没有素材（`references` 为空）时按钮自动不显示，不用自己判断。",
      "在 CreationPanel 里用 `height=\"fill\"` 占满剩余高度，与 TextArea 相同。",
      "素材名称按 Image1 / Video1 / Audio1 命名（Figma 注释）；本地化名称（画像 1）也可以，名称就是值里的 `@<label>`。",
      "素材换顺序、删除或替换时，在 Upload 的 `onFilesChange` 里用 `remapMentions(prompt, 旧 references, 新 references)` 同步更新提示词：引用跟着素材走，名称变了就改成新名称；被删素材的引用保留成灰色，不会指到别的素材上。",
      "需要从外部按钮打开菜单时，用 `ref` 调 `openMention()` / `toggleMention()`。",
    ],
    dont: [
      "不需要引用素材时用 TextArea。",
      "不要自己解析 HTML：值永远是纯文本，引用是 `@<label>`；删除的素材对应的标签会变成灰色 `@Image1`（Shot disabled）。",
      "不要用 className 改底色、圆角或高度；初始高度用 `height`。",
    ],
  },
  props: [
    {
      name: "references",
      type: '{ id: string; type: "image" | "video" | "audio"; label: string; thumbnail?: string; src?: string; duration?: number; waveform?: number[] }[]',
      description: "可引用的素材：菜单按顺序列出（38px 缩略图，音频为 TextToSpeech 图标方块）；值里 `@<label>` 与之匹配的显示为 Shot 标签（图片 / 视频第一帧 / 音频图标）。没有素材时输入 @ 不弹菜单，@ 按钮只聚焦",
    },
    { name: "value / defaultValue / onChange", type: "string / (value: string) => void", description: "纯文本值，引用写成 `@<label>`（最长名称优先匹配）。输入法组字中也会触发 onChange", figmaProp: "hasValue" },
    { name: "placeholder", type: "string", description: "占位文字（foreground/muted）" },
    { name: "title / tip / isRequired", type: "ReactNode / string / boolean", description: "同 TextArea：标题、帮助图标、必填星号", figmaProp: "showTitle / showTip / showRequired" },
    { name: "headerStart / headerEnd", type: "ReactNode", description: "同 TextArea：替换标题区 / 头部右侧（Tutorial）", figmaProp: "showTutorial" },
    { name: "footer / footerEnd", type: "ReactNode", description: "底部左侧（<MentionButton />、<CreationPanelClearButton />）/ 右侧（放大 <CreationPanelExpandButton />）插槽", figmaProp: "footerSlot / showFooter" },
    { name: "maxLength / counterFormatter", type: "number / (length, max) => ReactNode", description: "字数上限（按值计，@Image1 算 7 个）与文案，规则同 TextArea：到 90% 才显示，超出不截断、变红" },
    { name: "height", type: 'number | "fill"', default: "160", description: "初始高度；\"fill\" 占满父容器剩余高度" },
    { name: "isResizable / isFilled / isDisabled", type: "boolean", description: "同 TextArea：缩放手柄、default 底色、禁用" },
    { name: "isInvalid / errorMessage", type: "boolean / ReactNode", description: "错误态：红色描边 + 下方提示" },
    { name: "menuLabel", type: "string", default: '"References"', description: "素材菜单（listbox）的无障碍名称" },
    { name: "ref", type: "Ref<MentionTextAreaHandle>", description: "focus() / openMention() / closeMention() / toggleMention() / clear() / element" },
    { name: "MentionButton", type: "Omit<ButtonProps, variant | size | children>", description: "底部 @ 按钮（放在 footer 里），aria-label 默认 Mention；`references` 为空时不显示", figmaProp: "footerSlot AtLine" },
  ],
  examples: [
    {
      title: "全能参考提示词（底部 @ 按钮）",
      code: `const files: MentionReference[] = [
  { id: "i1", type: "image", label: "Image1", thumbnail: image1 },
  { id: "v1", type: "video", label: "Video1", thumbnail: poster, src: videoUrl, duration: 5 },
  { id: "a1", type: "audio", label: "Audio1", src: audioUrl, duration: 3 },
];
<MentionTextArea
  title="Prompt"
  height="fill"
  references={files}
  value={prompt}
  onChange={setPrompt}
  placeholder="Upload images, videos or audio… e.g. @Image1 as the starting frame"
  footer={<><MentionButton />{prompt ? <Button variant="secondary" size="xs" isIconOnly aria-label="Reset" onPress={() => setPrompt("")}><ResetLineIcon /></Button> : null}</>}
/>`,
    },
    {
      title: "从外部按钮打开菜单",
      code: `const ref = useRef<MentionTextAreaHandle>(null);
<MentionTextArea ref={ref} aria-label="Prompt" references={files} />
<Button onPress={() => ref.current?.openMention()}>Insert reference</Button>`,
    },
  ],
};
