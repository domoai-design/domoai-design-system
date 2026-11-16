import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const buttonMeta: ComponentMeta = {
  name: "Button",
  description: "触发一个操作。10 种样式 × 4 个尺寸，可带左右图标或纯图标。",
  figma: { page: "Button", nodeId: "384:13681", url: figmaUrl("384:13681") },
  usage: {
    do: [
      "页面主操作用 `primary`，一个区域最多一个 primary。",
      "次要操作用 `secondary` / `outline` / `ghost`。",
      "破坏性操作（删除等）用 `primary-danger`、`outline-danger` 或 `ghost-danger`。",
      "深色图片 / 视频上方的按钮用 `primary-white` 或 `secondary-black`。",
      "纯图标按钮必须加 `aria-label`。",
    ],
    dont: [
      "不要用 className 改按钮颜色、圆角、高度；需要新样式先在设计系统中新增变体。",
      "不要把链接写成 Button；跳转用 Link 组件。",
    ],
  },
  props: [
    { name: "variant", type: '"primary" | "secondary" | "outline" | "ghost" | "primary-white" | "primary-danger" | "secondary-black" | "outline-accent" | "outline-danger" | "ghost-danger"', default: '"primary"', description: "视觉样式", figmaProp: "variant" },
    { name: "size", type: '"xs" | "sm" | "md" | "lg"', default: '"md"', description: "高度 28 / 32 / 36 / 44px", figmaProp: "size" },
    { name: "isIconOnly", type: "boolean", default: "false", description: "纯图标正方形按钮，children 传图标", figmaProp: "isIconOnly" },
    { name: "startIcon", type: "ReactNode", description: "左侧图标", figmaProp: "showStartIcon" },
    { name: "endIcon", type: "ReactNode", description: "右侧图标", figmaProp: "showEndIcon" },
    { name: "isDisabled", type: "boolean", default: "false", description: "禁用（整体 50% 透明度）", figmaProp: "state=disabled" },
    { name: "isPending", type: "boolean", default: "false", description: "加载中，禁止交互" },
    { name: "fullWidth", type: "boolean", default: "false", description: "撑满父容器宽度" },
    { name: "onPress", type: "(e: PressEvent) => void", description: "点击回调（React Aria，兼容键盘与触屏）" },
  ],
  examples: [
    { title: "主按钮", code: '<Button variant="primary" startIcon={<CubeLineIcon />}>Generate</Button>' },
    { title: "纯图标", code: '<Button variant="ghost" size="sm" isIconOnly aria-label="More"><CubeLineIcon /></Button>' },
    { title: "危险操作", code: '<Button variant="outline-danger">Delete</Button>' },
  ],
};
