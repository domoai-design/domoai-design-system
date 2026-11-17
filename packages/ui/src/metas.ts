import { buttonMeta } from "./components/button/button.meta.ts";
import { dropdownMeta } from "./components/dropdown/dropdown.meta.ts";
import { inputMeta } from "./components/input/input.meta.ts";
import { tagMeta } from "./components/tag/tag.meta.ts";
import type { ComponentMeta } from "./meta.ts";

export { FIGMA_FILE, figmaUrl, type ComponentMeta } from "./meta.ts";

/** 全部组件元数据（文档站与 COMPONENTS.md 的数据源）。新增组件时在这里登记。 */
export const componentMetas: ComponentMeta[] = [buttonMeta, inputMeta, dropdownMeta, tagMeta];
