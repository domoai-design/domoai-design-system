import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const drawerMeta: ComponentMeta = {
  name: "Drawer",
  description: "移动端底部抽屉：遮罩 + 顶部圆角 surface 面板，带拖拽条，可下拉关闭。内容用 DrawerHeader、DrawerBody、DrawerFooter 组合。",
  figma: { page: "Drawer", nodeId: "1782:3130", url: figmaUrl("1782:3130") },
  usage: {
    do: [
      "移动端的选择、确认、补充说明等短流程，从底部滑出。",
      "底部操作按钮放在 `DrawerFooter`，主操作用 primary，按钮自动撑满宽度。",
      "有 `DrawerHeader` 时标题自动作为抽屉名称，否则传 `aria-label`。",
    ],
    dont: ["桌面端的确认对话框用 Modal。", "不要在抽屉里再打开抽屉。", "不要用 className 改面板颜色和圆角。"],
  },
  props: [
    { name: "isOpen / onOpenChange", type: "boolean / (open: boolean) => void", description: "受控打开状态" },
    { name: "placement", type: '"bottom" | "top" | "left" | "right"', default: '"bottom"', description: "滑出方向（Figma 只有 bottom）" },
    { name: "isDismissable", type: "boolean", default: "true", description: "点遮罩、下拉关闭" },
    { name: "isKeyboardDismissDisabled", type: "boolean", default: "false", description: "禁止 Esc 关闭" },
    { name: "portalContainer", type: "HTMLElement", description: "浮层渲染容器，默认 document.body" },
    { name: "DrawerHeader.title / endContent", type: "ReactNode", description: "标题（Body/16-700）与右侧内容", figmaProp: "Drawer › Header" },
    { name: "DrawerBody.children", type: "ReactNode", description: "内容区（Body/14-400 secondary），过长时内部滚动", figmaProp: "Drawer › Content" },
    { name: "DrawerFooter.children", type: "ReactNode", description: "底部按钮（自动平分宽度）", figmaProp: "Drawer › Footer" },
  ],
  examples: [
    {
      title: "底部抽屉",
      code: '<Drawer isOpen={open} onOpenChange={setOpen}>\n  <DrawerHeader title="Header Title" />\n  <DrawerBody>This is the body text.</DrawerBody>\n  <DrawerFooter>\n    <Button slot="close">OK</Button>\n  </DrawerFooter>\n</Drawer>',
    },
  ],
};
