import { buttonDocs } from "./button";
import { dropdownDocs } from "./dropdown";
import { inputDocs } from "./input";
import { tagDocs } from "./tag";
import type { ComponentDocs } from "./types";

/** 已完成组件的文档内容（slug 与 lib/catalog.ts 一致）。新增组件时在这里登记。 */
export const componentDocs: Record<string, ComponentDocs> = {
  button: buttonDocs,
  input: inputDocs,
  dropdown: dropdownDocs,
  tag: tagDocs,
};
