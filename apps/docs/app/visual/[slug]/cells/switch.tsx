"use client";

import { Switch } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

export function Render({ cell }: { cell: Cell }) {
  const { size, isSelected, isDisabled } = cell.props as { size: "sm" | "md" | "lg"; isSelected: boolean; isDisabled: boolean };
  return <Switch aria-label="Switch" size={size} isSelected={isSelected} isDisabled={isDisabled} />;
}
