import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const formMeta: ComponentMeta = {
  name: "Form",
  description:
    "表单项 FormField：标签 + 控件 + 说明 / 错误的布局，控件复用 Input / TextArea / RadioGroup / SelectionGroup / CheckboxGroup（对应 Figma `type`）；vertical 标签在上、horizontal 标签在左。标签自动关联控件（aria-labelledby / htmlFor），必填、出错状态自动传给控件。外层用 Form（原生 form + React Aria 校验）。",
  figma: { page: "Form", nodeId: "7663:49934", url: figmaUrl("7663:49934") },
  usage: {
    do: [
      "带可见标签的输入框、多行输入、单选 / 多选组都放进 FormField，标签写在 `label`，不要再给控件传 aria-label。",
      "说明文字和错误提示写在 FormField 的 `description` / `errorMessage`，不要再用 Input 的 helpText / errorMessage（避免两套说明）。",
      "标签较短、页面较宽时可用 `orientation=\"horizontal\"`；多个横排表单项传同一个 `labelWidth` 让控件左对齐。",
      "必填项传 `isRequired`：显示红色「*」，控件得到原生 required / aria-required，外层 Form 提交时自动校验。",
      "需要额外解释、又不想常驻显示的说明放 `tip`（帮助图标 + Tooltip）。",
    ],
    dont: [
      "TextArea 放进 FormField 时不要再传 `title`，标签由 FormField 提供。",
      "不要用 FormField 包按钮、开关等自带文字的控件；开关用 Switch 自身的文字。",
      "不要用 className 改标签颜色、字号或间距。",
    ],
  },
  props: [
    { name: "label", type: "ReactNode", description: "标签文字（Body/14-400），作为控件的可访问名称" },
    { name: "orientation", type: '"vertical" | "horizontal"', default: '"vertical"', description: "vertical 标签在上（间距 8px）/ horizontal 标签在左（间距 16px，与 Input / TextArea 首行垂直居中）", figmaProp: "orientation" },
    { name: "isRequired", type: "boolean", default: "false", description: "标签后红色「*」，并把 isRequired 传给控件", figmaProp: "showRequired" },
    { name: "tip", type: "ReactNode", description: "标签后 16px 帮助图标，悬停 / 聚焦显示 Tooltip", figmaProp: "showTip" },
    { name: "showColon", type: "boolean", default: "false", description: "标签后显示冒号「:」", figmaProp: "showColon" },
    { name: "labelWidth", type: "number | string", description: "横排时标签列宽度（px 或 CSS 长度），默认随文字宽度" },
    { name: "description", type: "ReactNode", description: "控件下方说明（Body/12-400，foreground-tertiary），出错时被 errorMessage 替换" },
    { name: "isInvalid", type: "boolean", default: "false", description: "出错：传给控件（红色描边、aria-invalid）并显示 errorMessage" },
    { name: "errorMessage", type: "ReactNode", description: "错误提示（Body/12-400，danger）。原生 / validate 校验的错误由控件自身显示" },
    { name: "children", type: "ReactNode", description: "控件：Input / TextArea / RadioGroup / SelectionGroup / CheckboxGroup", figmaProp: "type" },
    { name: "Form", type: "HeroUI Form props", description: "外层表单：onSubmit、validationBehavior（默认 native）、validationErrors（按 name 显示服务端错误）" },
  ],
  examples: [
    {
      title: "输入框（纵向）",
      code: '<FormField label="Email" isRequired description="We\'ll never share it.">\n  <Input type="email" name="email" placeholder="Enter your email" />\n</FormField>',
    },
    {
      title: "单选（横向 + 冒号 + 提示）",
      code: '<FormField label="Quality" orientation="horizontal" showColon tip="Higher quality costs more credits">\n  <RadioGroup name="quality" defaultValue="standard">\n    <Radio value="standard">Standard</Radio>\n    <Radio value="high">High</Radio>\n  </RadioGroup>\n</FormField>',
    },
    {
      title: "表单提交",
      code: '<Form onSubmit={onSubmit} className="flex flex-col gap-6">\n  <FormField label="Name" isRequired><Input name="name" placeholder="Enter your name" /></FormField>\n  <FormField label="Message"><TextArea name="message" height={120} placeholder="Say something" /></FormField>\n  <Button type="submit">Submit</Button>\n</Form>',
    },
  ],
};
