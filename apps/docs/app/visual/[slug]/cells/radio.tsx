"use client";

import { Radio, RadioGroup } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

/** Radio：圆点 + 文字 "Radio"。 */
export function Render({ cell }: { cell: Cell }) {
  const { isSelected, isDisabled } = cell.props as { isSelected: boolean; isDisabled: boolean };
  return (
    <RadioGroup aria-label="Radio" value={isSelected ? "item" : null}>
      <Radio value="item" isDisabled={isDisabled}>
        Radio
      </Radio>
    </RadioGroup>
  );
}
