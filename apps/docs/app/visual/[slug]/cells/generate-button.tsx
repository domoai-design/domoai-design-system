"use client";

import { GenerateButton } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

// Figma 变体是固定宽 240 的画框，按钮撑满格子；hover 态由测试脚本悬停按钮触发。
export function Render({ cell }: { cell: Cell }) {
  const { cost, isDisabled } = cell.props as { cost?: number; isDisabled: boolean };
  return <GenerateButton cost={cost} isDisabled={isDisabled} className="w-full" />;
}
