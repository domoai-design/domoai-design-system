/**
 * 组件目录（左侧导航与组件总览页的数据源）。
 * status：done = 已完成并通过 Figma 比对；planned = 在范围内、待开发（Phase 2）。
 */
export type ComponentStatus = "done" | "planned";

export interface CatalogItem {
  slug: string;
  name: string;
  zh: string;
  status: ComponentStatus;
  /** Figma 页面名 */
  figmaPage: string;
}

export interface CatalogCategory {
  title: string;
  items: CatalogItem[];
}

const done = (slug: string, name: string, zh: string, figmaPage = name): CatalogItem => ({ slug, name, zh, status: "done", figmaPage });
const planned = (slug: string, name: string, zh: string, figmaPage = name): CatalogItem => ({ slug, name, zh, status: "planned", figmaPage });

export const catalog: CatalogCategory[] = [
  { title: "按钮", items: [done("button", "Button", "按钮"), done("pricing-button", "PricingButton", "价格卡按钮", "Pricing"), planned("link", "Link", "链接", "Button")] },
  {
    title: "表单",
    items: [
      done("input", "Input", "输入框"),
      planned("textarea", "TextArea", "多行输入"),
      planned("checkbox", "Checkbox", "复选框", "Radio"),
      planned("radio", "Radio", "单选框"),
      done("switch", "Switch", "开关"),
      done("selection-group", "SelectionGroup", "分段选择"),
      planned("selectable-card", "SelectableCard", "选择卡片", "Radio"),
      planned("input-tag", "InputTag", "标签输入"),
      planned("upload", "Upload", "上传"),
      planned("form", "Form", "表单"),
    ],
  },
  { title: "集合", items: [done("dropdown", "Dropdown", "下拉菜单")] },
  { title: "导航", items: [planned("tabs", "Tabs", "标签页"), planned("breadcrumbs", "Breadcrumbs", "面包屑"), planned("navigation", "Navigation", "导航栏")] },
  {
    title: "浮层",
    items: [done("modal", "Modal", "对话框"), planned("drawer", "Drawer", "抽屉"), planned("popover", "Popover", "气泡卡片"), planned("tooltip", "Tooltip", "文字提示"), planned("toast", "Toast", "轻提示")],
  },
  { title: "控件", items: [done("slider", "Slider", "滑块"), done("stepper", "Stepper", "数量加减", "Pricing")] },
  { title: "反馈", items: [planned("alert", "Alert", "警告提示"), planned("skeleton", "Skeleton", "骨架屏"), done("announcement-banner", "AnnouncementBanner", "公告横幅")] },
  { title: "数据展示", items: [done("tag", "Tag", "标签"), planned("badge", "Badge", "徽标"), planned("indicator", "Indicator", "指示器")] },
  { title: "布局", items: [planned("separator", "Separator", "分割线"), done("accordion", "Accordion", "折叠面板（FAQ）", "FAQ")] },
  { title: "媒体", items: [planned("audio-player", "AudioPlayer", "音频播放器")] },
];

export const allItems = catalog.flatMap((c) => c.items);
export const doneCount = allItems.filter((i) => i.status === "done").length;
