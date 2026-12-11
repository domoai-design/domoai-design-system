import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const modalMeta: ComponentMeta = {
  name: "Modal",
  description:
    "居中弹出的对话框：遮罩 + surface 面板。4 种类型（default 确认 / secondary 欢迎插画 / tertiary 带分割线的业务面板 / tutorial 教程），内容用 ModalHeader、ModalBody、ModalFooter、ModalImage、ModalChecklist 组合。",
  figma: { page: "Modal", nodeId: "692:2182", url: figmaUrl("692:2182") },
  usage: {
    do: [
      "需要用户立刻注意、或完成一个短任务时使用。",
      "二次确认（如停止生成）用 `type=\"default\"`，底部两个 lg 按钮：左 outline 取消，右 primary / primary-danger 确认。",
      "欢迎、奖励类弹窗用 `secondary`（插画 + 居中文案）；带工具栏的业务面板用 `tertiary`；纯说明用 `tutorial`。",
      "必须提供关闭方式（关闭按钮 / Esc / 点遮罩）。有 `ModalHeader` 时标题自动作为对话框名称，否则传 `aria-label`。",
    ],
    dont: [
      "不要弹窗套弹窗。",
      "长表单、复杂流程用 Drawer 或独立页面。",
      "不要用 className 改面板颜色、圆角、宽度；需要新宽度先在设计系统中新增类型。",
    ],
  },
  props: [
    { name: "isOpen / onOpenChange", type: "boolean / (open: boolean) => void", description: "受控打开状态" },
    { name: "type", type: '"default" | "secondary" | "tertiary" | "tutorial"', description: "弹窗类型：宽度 480 / 480 / 620 / 420px、关闭按钮位置与插槽内边距。不传 = 自定义内容", figmaProp: "type" },
    { name: "appearance", type: '"solid" | "glass"', default: '"solid"', description: "面板外观：实色（Figma 组件集）或毛玻璃（活动 / 公告类弹窗）" },
    { name: "isClosable", type: "boolean", default: "tutorial 以外为 true", description: "右上角关闭按钮（ghost md CloseLine）" },
    { name: "isDismissable", type: "boolean", default: "true", description: "点遮罩关闭" },
    { name: "isKeyboardDismissDisabled", type: "boolean", default: "false", description: "禁止 Esc 关闭" },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "仅自定义内容：面板最大宽度 400 / 480 / 640px" },
    { name: "portalContainer", type: "HTMLElement", description: "浮层渲染容器，默认 document.body" },
    { name: "ModalHeader.title / startContent / endContent", type: "ReactNode", description: "头部标题、标题后内容（信息按钮）、右侧内容", figmaProp: "header" },
    { name: "ModalBody.children", type: "ReactNode", description: "内容区，过长时内部滚动", figmaProp: "content" },
    { name: "ModalFooter.children", type: "ReactNode", description: "底部按钮（自动平分宽度）", figmaProp: "footer" },
    { name: "ModalImage.src / alt", type: "string", description: "tutorial 配图（16:9、radius/md）", figmaProp: "image" },
    { name: "ModalChecklist.items", type: "ReactNode[]", description: "tutorial 要点列表（CheckCircleFill + Body/14-400）", figmaProp: "textArea" },
    { name: "ModalChecklist.excludedItems", type: "ReactNode[]", description: "不支持 / 不要这样做的条目，排在最后（CloseCircleFill），如「Multi-Frame Mode is not available for Seedance.」" },
  ],
  examples: [
    {
      title: "二次确认（default）",
      code: '<Modal type="default" isOpen={open} onOpenChange={setOpen}>\n  <ModalHeader title="Stop Generation" />\n  <ModalBody>This task is already in progress…</ModalBody>\n  <ModalFooter>\n    <Button variant="outline" size="lg" slot="close">Cancel</Button>\n    <Button variant="primary-danger" size="lg" onPress={stop}>Stop Generation</Button>\n  </ModalFooter>\n</Modal>',
    },
    {
      title: "教程（tutorial）",
      code: '<Modal type="tutorial" isOpen={open} onOpenChange={setOpen}>\n  <ModalHeader title="Video Upload Guide" />\n  <ModalBody>\n    <ModalImage src={cover} alt="" />\n    <ModalChecklist items={["Your video should have a clear subject."]} />\n  </ModalBody>\n</Modal>',
    },
    { title: "自定义内容 + 毛玻璃面板（活动公告）", code: '<Modal appearance="glass" size="lg" isOpen={open} onOpenChange={setOpen} aria-label="Notice">\n  <div className="p-6">…</div>\n</Modal>' },
  ],
};
