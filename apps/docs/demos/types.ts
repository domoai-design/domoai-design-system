import type { ReactNode } from "react";

export interface Example {
  id: string;
  title: string;
  description?: string;
  code: string;
  render: () => ReactNode;
  /** 预览区是否居中 */
  center?: boolean;
  /** 预览区去掉左右内边距，组件铺满预览区宽度（通栏组件，如公告横幅） */
  fullBleed?: boolean;
}

export interface ComponentDocs {
  /** 组件总览卡片里的小预览 */
  preview: () => ReactNode;
  /** 可交互调参面板 */
  playground?: () => ReactNode;
  examples: Example[];
  /**
   * 预览区底色：默认 surface（深灰）；浮层类组件（下拉、气泡、提示、弹窗、抽屉、轻提示）的面板本身是 surface，
   * 用 "page"（页面背景色）才能和背景分开，与产品里一致。
   */
  canvas?: "surface" | "page";
  /** 对应的 Figma 像素比对用例（tests/visual/fixtures.ts 的 slug） */
  compare: string[];
}
