/** 组件元数据（Figma 节点、变体、用法），供文档站和 COMPONENTS.md 生成使用。 */
export interface ComponentMeta {
  name: string;
  description: string;
  figma: { page: string; nodeId: string; url: string };
  /** 何时使用 / 何时不要使用 */
  usage: { do: string[]; dont: string[] };
  props: { name: string; type: string; default?: string; description: string; figmaProp?: string }[];
  examples: { title: string; code: string }[];
}

export const FIGMA_FILE = "https://www.figma.com/design/72yiL7SnlbcIzmFnkSQw2v/DomoAI-Design-System-V3.0";
export const figmaUrl = (nodeId: string) => `${FIGMA_FILE}?node-id=${nodeId.replace(":", "-")}`;

export const componentMetas: ComponentMeta[] = [];
