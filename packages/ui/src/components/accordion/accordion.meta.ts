import type { ComponentMeta } from "../../meta.ts";

export const accordionMeta: ComponentMeta = {
  name: "Accordion",
  description: "卡片式折叠问答列表（FAQ）。点击问题展开答案，默认一次只展开一项。",
  figma: {
    page: "FAQ",
    nodeId: "13570:37090",
    url: "https://www.figma.com/design/pOmJayvXkysQFVncy6xOfp/DomoAI-Web-UI-V3.0?node-id=13570-37090",
  },
  usage: {
    do: ["FAQ、帮助说明等“问题 + 答案”列表。", "问题文字写成完整问句，答案保持简短。"],
    dont: ["不要把重要信息只放在折叠内容里。", "表单分组、设置面板不要用 Accordion。"],
  },
  props: [
    { name: "children", type: "AccordionItem[]", description: "问答项" },
    { name: "allowsMultipleExpanded", type: "boolean", default: "false", description: "允许同时展开多项" },
    { name: "defaultExpandedKeys", type: "string[]", description: "默认展开的项 id" },
    { name: "AccordionItem.id / title / children", type: "string / ReactNode / ReactNode", description: "项 id、问题、答案" },
  ],
  examples: [
    {
      title: "FAQ",
      code: '<Accordion>\n  <AccordionItem id="modes" title="What are Fast Mode and Relax Mode?">Fast Mode uses credits…</AccordionItem>\n  <AccordionItem id="promo" title="How to use your promo code?">Enter the code at checkout…</AccordionItem>\n</Accordion>',
    },
  ],
};
