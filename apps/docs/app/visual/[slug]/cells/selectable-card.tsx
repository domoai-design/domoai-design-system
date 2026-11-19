"use client";

import { CubeLineIcon, LockFillIcon } from "@domoai/icons";
import { SelectableCard } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

/** .SelectableCard：CubeLine 图标 + LockFill 小图标 + "Text"。 */
export function Render({ cell }: { cell: Cell }) {
  const { isSelected, isDisabled } = cell.props as { isSelected: boolean; isDisabled: boolean };
  return (
    <SelectableCard isSelected={isSelected} isDisabled={isDisabled} icon={<CubeLineIcon />} labelIcon={<LockFillIcon />}>
      Text
    </SelectableCard>
  );
}
