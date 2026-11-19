"use client";

import { Radio, RadioGroup } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

/** RadioItem：只渲染圆点本体（Radio 必须在 RadioGroup 内）。 */
export function Render({ cell }: { cell: Cell }) {
  const { size, isSelected, isDisabled } = cell.props as { size: "sm" | "md"; isSelected: boolean; isDisabled: boolean };
  return (
    <RadioGroup aria-label="Radio" value={isSelected ? "item" : null}>
      <Radio value="item" aria-label="Radio" size={size} isDisabled={isDisabled} />
    </RadioGroup>
  );
}
