import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const dropdownMeta: ComponentMeta = {
  name: "Dropdown",
  description: "点击触发器后弹出的选项菜单。菜单项支持图标 / 缩略图、标题、标签、描述和右侧内容，可单选 / 多选。",
  figma: { page: "Dropdown", nodeId: "1347:3225", url: figmaUrl("1347:3225") },
  usage: {
    do: [
      "触发器用 <Button>，菜单用 <DropdownMenu>，选项用 <DropdownItem>。",
      "需要选择状态时设置 `selectionMode` 与 `selectedKeys`，选中项自动显示对勾。",
      "标题后的「NEW」等标记用 Tag（size xs、variant soft）。",
      "选项多时用 `maxHeight` 限制高度（模型选择 355），浮层内滚动；在生成面板里选模型用 `CreationModelMenu`。",
    ],
    dont: ["不要手写浮层和列表样式；需要新的菜单样式先在设计系统中新增。"],
  },
  props: [
    { name: "DropdownMenu.selectionMode", type: '"none" | "single" | "multiple"', default: '"none"', description: "选择模式" },
    { name: "DropdownMenu.onAction", type: "(key: Key) => void", description: "点击菜单项" },
    { name: "DropdownMenu.placement", type: "Placement", default: '"bottom start"', description: "浮层位置" },
    { name: "DropdownMenu.offset / crossOffset", type: "number", description: "与触发元素的距离 / 水平偏移（px）" },
    { name: "DropdownMenu.maxHeight", type: "number", description: "浮层最大高度（px），超出后在浮层内滚动；模型选择为 355" },
    { name: "DropdownMenu.matchTriggerWidth", type: "boolean", default: "false", description: "浮层宽度与触发元素相同（如生成面板的模型行）" },
    { name: "DropdownMenu.triggerRef", type: "RefObject<Element>", description: "浮层定位参照的元素，默认是触发器；在点击位置弹出菜单时传放在点击点的定位元素（Upload 上传入口）" },
    { name: "DropdownItem.title", type: "ReactNode", description: "标题" },
    { name: "DropdownItem.description", type: "ReactNode", description: "描述", figmaProp: "showDescription" },
    { name: "DropdownItem.startContent", type: "ReactNode", description: "28px 图标", figmaProp: "media=icon" },
    { name: "DropdownItem.thumbnail", type: "string", description: "38px 缩略图", figmaProp: "media=thumbnail" },
    { name: "DropdownItem.tag", type: "ReactNode", description: "标题后的标签", figmaProp: "showTag" },
    { name: "DropdownItem.titleIcon / descriptionIcon", type: "ReactNode", description: "14px / 12px 小图标", figmaProp: "showTitleIcon / showDescriptionIcon" },
    { name: "DropdownItem.endContent", type: "ReactNode", description: "右侧 20px 内容", figmaProp: "endSlot" },
    { name: "DropdownItem.isDisabled", type: "boolean", description: "禁用（50% 透明度）", figmaProp: "state=disabled" },
  ],
  examples: [
    {
      title: "模型选择",
      code: `<Dropdown>
  <Button variant="secondary">Model</Button>
  <DropdownMenu aria-label="Model" selectionMode="single" defaultSelectedKeys={["auto"]} maxHeight={355}>
    <DropdownItem id="auto" title="Auto" description="Agent chooses the model that best fits your task." startContent={<CubeLineIcon />} />
    <DropdownItem id="pro" title="Model Pro" description="Ultimate performance" startContent={<CubeLineIcon />} endContent={<RightSmallLineIcon />} />
  </DropdownMenu>
</Dropdown>`,
    },
  ],
};
