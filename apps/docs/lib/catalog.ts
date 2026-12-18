/**
 * 组件目录（左侧导航与组件总览页的数据源）。
 */

export interface CatalogItem {
  slug: string;
  name: string;
  zh: string;
  /** Figma 页面名 */
  figmaPage: string;
}

export interface CatalogCategory {
  title: string;
  items: CatalogItem[];
}

const item = (slug: string, name: string, zh: string, figmaPage = name): CatalogItem => ({ slug, name, zh, figmaPage });

export const catalog: CatalogCategory[] = [
  { title: "按钮", items: [item("button", "Button", "按钮"), item("pricing-button", "PricingButton", "价格卡按钮", "Pricing"), item("link", "Link", "链接", "Button")] },
  {
    title: "表单",
    items: [
      item("input", "Input", "输入框"),
      item("textarea", "TextArea", "多行输入"),
      item("mention-textarea", "MentionTextArea", "提示词 @ 引用", "CreationPanel"),
      item("checkbox", "Checkbox", "复选框", "Radio"),
      item("radio", "Radio", "单选框"),
      item("switch", "Switch", "开关"),
      item("selection-group", "SelectionGroup", "选择组（分段 / 卡片）"),
      item("input-tag", "InputTag", "标签输入"),
      item("upload", "Upload", "上传"),
      item("upload-preview", "UploadPreview", "素材预览（手机）", "Upload"),
      item("form", "Form", "表单"),
    ],
  },
  { title: "集合", items: [item("dropdown", "Dropdown", "下拉菜单")] },
  { title: "导航", items: [item("tabs", "Tabs", "标签页"), item("breadcrumbs", "Breadcrumbs", "面包屑"), item("navigation", "Navigation", "导航栏")] },
  {
    title: "浮层",
    items: [item("modal", "Modal", "对话框"), item("drawer", "Drawer", "抽屉"), item("popover", "Popover", "气泡卡片"), item("tooltip", "Tooltip", "文字提示"), item("toast", "Toast", "轻提示")],
  },
  { title: "控件", items: [item("slider", "Slider", "滑块"), item("stepper", "Stepper", "数量加减", "Pricing")] },
  { title: "反馈", items: [item("alert", "Alert", "警告提示"), item("skeleton", "Skeleton", "骨架屏"), item("announcement-banner", "AnnouncementBanner", "公告横幅"), item("spinner", "Spinner", "加载动画")] },
  { title: "数据展示", items: [item("tag", "Tag", "标签"), item("badge", "Badge", "徽标"), item("indicator", "Indicator", "指示器")] },
  { title: "布局", items: [item("separator", "Separator", "分割线"), item("accordion", "Accordion", "折叠面板（FAQ）", "FAQ")] },
  { title: "媒体", items: [item("audio-player", "AudioPlayer", "音频播放器"), item("waveform-player", "WaveformPlayer", "波形播放条", "AudioPlayer")] },
  { title: "业务组件", items: [item("creation-panel", "CreationPanel", "创作面板", "CreationPanel"), item("generate-button", "GenerateButton", "生成按钮", "CreationPanel")] },
];

export const allItems = catalog.flatMap((c) => c.items);
