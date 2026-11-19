"use client";

import { LockFillIcon } from "@domoai/icons";
import { SegmentedOption } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

/** .SegmentedOption：LockFill 图标 + "Text"。 */
export function Render({ cell }: { cell: Cell }) {
  const { size, isSelected, isDisabled } = cell.props as { size: "sm" | "md" | "lg"; isSelected: boolean; isDisabled: boolean };
  return (
    <SegmentedOption size={size} isSelected={isSelected} isDisabled={isDisabled} icon={<LockFillIcon />}>
      Text
    </SegmentedOption>
  );
}
