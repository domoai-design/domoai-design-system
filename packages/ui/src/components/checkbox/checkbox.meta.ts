import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const checkboxMeta: ComponentMeta = {
  name: "Checkbox",
  description: "多选勾选框（圆形）。default / assets 两种外观 × sm / md 两个尺寸，支持未选、半选、选中；可带右侧文字，多个用 CheckboxGroup 组合。",
  figma: { page: "Radio", nodeId: "683:1046", url: figmaUrl("683:1046") },
  usage: {
    do: [
      "可以同时选多个、或单个开关需要提交后才生效（如同意条款）时用 Checkbox。",
      "叠在图片 / 视频缩略图上做批量选择时用 `variant=\"assets\"`。",
      "“全选”且只选中了一部分时用 `isIndeterminate`。",
      "没有文字时必须传 `aria-label`；一组选项用 <CheckboxGroup> 包起来并给组 `aria-label`。",
    ],
    dont: [
      "互斥的单选不要用 Checkbox，用 Radio 或 SelectionGroup。",
      "切换后立即生效的设置不要用 Checkbox，用 Switch。",
    ],
  },
  props: [
    { name: "variant", type: '"default" | "assets"', default: '"default"', description: "default 透明底 + 20% 白描边；assets 黑 40% 底 + 白描边（叠在素材上）", figmaProp: "variant" },
    { name: "size", type: '"sm" | "md"', default: '"sm"', description: "default 16 / 20px；assets 18 / 26px", figmaProp: "size" },
    { name: "isSelected / defaultSelected", type: "boolean", description: "选中（受控 / 非受控）", figmaProp: "selection=checked" },
    { name: "isIndeterminate", type: "boolean", default: "false", description: "半选（显示横线），优先于选中", figmaProp: "selection=indeterminate" },
    { name: "onChange", type: "(isSelected: boolean) => void", description: "切换回调" },
    { name: "isDisabled", type: "boolean", default: "false", description: "禁用（整体 50% 透明度）", figmaProp: "state=disabled" },
    { name: "children", type: "ReactNode", description: "右侧文字（Body/14-400，间距 8px），对应 Figma Checkbox 组件" },
    { name: "value", type: "string", description: "在 CheckboxGroup 中的取值" },
    { name: "CheckboxGroup.orientation", type: '"horizontal" | "vertical"', default: '"horizontal"', description: "组排列方向：横向间距 24px，纵向 12px" },
  ],
  examples: [
    { title: "带文字", code: "<Checkbox isSelected={agree} onChange={setAgree}>I agree to the Terms</Checkbox>" },
    { title: "素材多选", code: '<Checkbox variant="assets" size="md" aria-label="Select image" />' },
    {
      title: "多选组",
      code: '<CheckboxGroup aria-label="Format" value={formats} onChange={setFormats}>\n  <Checkbox value="mp4">MP4</Checkbox>\n  <Checkbox value="gif">GIF</Checkbox>\n</CheckboxGroup>',
    },
  ],
};
