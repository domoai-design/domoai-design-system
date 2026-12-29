import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const textAreaMeta: ComponentMeta = {
  name: "TextArea",
  description: "多行文本输入（如生成提示词）。带标题、必填星号、帮助图标、头部操作、底部插槽、字数统计与拖动缩放；speech 变体用于配音段落。",
  figma: { page: "TextArea", nodeId: "664:1274", url: figmaUrl("664:1274") },
  usage: {
    do: [
      "提示词输入用 `default`：`title` + `headerEnd={<TextAreaAction>Tutorial</TextAreaAction>}` + `footer`（AI optimize 等）+ `maxLength`。",
      "配音分段用 `speech`：`headerStart` 放说话人选择按钮，`headerEnd` 放关闭按钮。",
      "没有 `title` 时必须传 `aria-label`。",
    ],
    dont: ["单行输入用 Input。", "不要用 className 改底色、圆角或高度；初始高度用 `height`。"],
  },
  props: [
    { name: "variant", type: '"default" | "speech"', default: '"default"', description: "外观；speech 没有底部栏", figmaProp: "variant" },
    { name: "isFilled", type: "boolean", default: "false", description: "底色改为 default/default（与 Input filled 一致），放进 FormField 时使用" },
    { name: "title", type: "ReactNode", description: "标题（可见 label），Body/14-700", figmaProp: "showTitle" },
    { name: "isRequired", type: "boolean", description: "标题后显示红色 *，并设置 required", figmaProp: "showRequired" },
    { name: "tip", type: "string", description: "标题后的 HelpFill 帮助图标说明", figmaProp: "showTip" },
    { name: "headerStart", type: "ReactNode", description: "替换标题区（speech 的说话人选择）" },
    { name: "headerEnd", type: "ReactNode", description: "头部右侧操作（Tutorial / 关闭）", figmaProp: "showTutorial" },
    { name: "footer", type: "ReactNode", description: "底部左侧插槽（AI optimize 等），仅 default", figmaProp: "footerSlot / showFooter" },
    { name: "footerEnd", type: "ReactNode", description: "底部右侧插槽（字数之后，如生成面板的放大按钮 CreationPanelExpandButton），仅 default" },
    { name: "maxLength", type: "number", description: "字数上限：写到 90% 才在底部右侧显示「13,640/15,000」；超出不截断、数字变红，提交按钮由使用方禁用" },
    { name: "counterFormatter", type: "(length, maxLength) => ReactNode", description: "自定义字数文案" },
    { name: "isResizable", type: "boolean", description: "右下角缩放手柄，用于表单里的多行输入（创作面板的提示词框用放大按钮），拖动调整高度（120–400；初始 height 更高时以初始值为上限）" },
    { name: "height", type: 'number | "fill"', default: "160", description: "初始高度（px）；\"fill\" 占满父容器（纵向 flex）剩余高度，如 CreationPanel 里的提示词框" },
    { name: "placeholder", type: "string", description: "占位文字" },
    { name: "isInvalid / errorMessage", type: "boolean / ReactNode", description: "错误态（Figma 未设计，沿用 Input：红色描边 + 提示）" },
    { name: "isDisabled", type: "boolean", description: "禁用（整体 50% 透明度）" },
    { name: "value / defaultValue / onChange", type: "string / (value: string) => void", description: "受控 / 非受控值", figmaProp: "hasValue" },
  ],
  examples: [
    {
      title: "提示词",
      code: '<TextArea title="Prompt" isRequired tip="Describe your video" headerEnd={<TextAreaAction icon={<HelpFillIcon />}>Tutorial</TextAreaAction>} footer={<Button variant="outline" size="xs" startIcon={<OptimizeLineIcon />}>AI optimize</Button>} maxLength={1000} placeholder="Describe your video…" />',
    },
    {
      title: "配音段落",
      code: '<TextArea variant="speech" aria-label="Speech" headerStart={<Button variant="outline" size="xs" startIcon={<ProfileLineIcon />} endIcon={<DownSmallLineIcon />}>Speaker A</Button>} headerEnd={<Button variant="ghost" size="xs" isIconOnly aria-label="Remove"><CloseLineIcon /></Button>} />',
    },
  ],
};
