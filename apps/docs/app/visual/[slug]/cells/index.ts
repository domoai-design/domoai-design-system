import type { Cell } from "@domoai/visual-tests/fixtures";
import type { ReactNode } from "react";

/**
 * Phase 2 起的组件视觉比对渲染器登记处。每个组件一个文件 cells/<slug>.tsx，
 * 导出 `function Render({ cell }: { cell: Cell }): ReactNode`，在这里按 slug 登记。
 */
export const cellRenderers: Record<string, (props: { cell: Cell }) => ReactNode> = {};
