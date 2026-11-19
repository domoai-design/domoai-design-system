"use client";

import { Checkbox } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

/** CheckboxItem：只渲染方框本体（无文字）。 */
export function Render({ cell }: { cell: Cell }) {
  const { variant, size, selection, isDisabled } = cell.props as {
    variant: "default" | "assets";
    size: "sm" | "md";
    selection: "unchecked" | "checked" | "indeterminate";
    isDisabled: boolean;
  };
  return (
    <Checkbox
      aria-label="Checkbox"
      variant={variant}
      size={size}
      isSelected={selection === "checked"}
      isIndeterminate={selection === "indeterminate"}
      isDisabled={isDisabled}
    />
  );
}
