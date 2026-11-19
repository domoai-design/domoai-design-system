import type { ComponentMeta } from "../../meta.ts";

export const modalMeta: ComponentMeta = {
  name: "Modal",
  description: "居中弹出的对话框：半透明遮罩 + 毛玻璃面板。面板内容由业务自行排版（如站内通知弹窗）。",
  figma: {
    page: "Modal",
    nodeId: "14194:67339",
    url: "https://www.figma.com/design/pOmJayvXkysQFVncy6xOfp/DomoAI-Web-UI-V3.0?node-id=14194-67339",
  },
  usage: {
    do: ["需要用户立刻注意、或完成一个短任务时使用。", "必须提供关闭方式（关闭按钮 / Esc / 点遮罩）。", "没有可见标题时传 `aria-label`。"],
    dont: ["不要弹窗套弹窗。", "长表单、复杂流程用 Drawer 或独立页面。"],
  },
  props: [
    { name: "isOpen / onOpenChange", type: "boolean / (open: boolean) => void", description: "受控打开状态" },
    { name: "size", type: '"sm" | "md" | "lg"', default: '"md"', description: "面板最大宽度 400 / 480 / 640px" },
    { name: "isDismissable", type: "boolean", default: "true", description: "点遮罩关闭" },
    { name: "aria-label / aria-labelledby", type: "string", description: "对话框名称（读屏）" },
  ],
  examples: [{ title: "基础", code: '<Modal isOpen={open} onOpenChange={setOpen} aria-label="Notice">\n  <div className="p-6">…</div>\n</Modal>' }],
};
