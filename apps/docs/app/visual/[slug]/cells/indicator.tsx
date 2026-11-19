"use client";

import { Indicator } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

// 4 个点，第 1 个为当前项；secondary 进度 18 / 32（与 Figma 一致）。hover 态由测试脚本悬停第一个点触发。
export function Render({ cell }: { cell: Cell }) {
  const { variant } = cell.props as { variant: "primary" | "secondary" };
  return <Indicator variant={variant} total={4} selectedIndex={0} progress={18 / 32} onChange={() => {}} />;
}
