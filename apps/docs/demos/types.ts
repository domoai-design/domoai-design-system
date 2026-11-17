import type { ReactNode } from "react";

export interface Example {
  id: string;
  title: string;
  description?: string;
  code: string;
  render: () => ReactNode;
  /** 预览区是否居中 */
  center?: boolean;
}

export interface ComponentDocs {
  /** 组件总览卡片里的小预览 */
  preview: () => ReactNode;
  /** 可交互调参面板 */
  playground?: () => ReactNode;
  examples: Example[];
  /** 对应的 Figma 像素比对用例（tests/visual/fixtures.ts 的 slug） */
  compare: string[];
}
