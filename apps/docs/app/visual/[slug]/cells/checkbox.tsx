"use client";

import { Checkbox } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

/** Checkbox：方框 + 文字（Figma 示例文字为 "Radio"，保持原样）。 */
export function Render({ cell }: { cell: Cell }) {
  const { selection, isDisabled } = cell.props as { selection: "unchecked" | "checked" | "indeterminate"; isDisabled: boolean };
  return (
    <Checkbox isSelected={selection === "checked"} isIndeterminate={selection === "indeterminate"} isDisabled={isDisabled}>
      Radio
    </Checkbox>
  );
}
