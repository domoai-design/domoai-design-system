"use client";

import { CubeLineIcon } from "@domoai/icons";
import { SelectionGroup } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

/** SelectionGroup：与 Figma 各 type 变体内容一致（两个选项；分段 / 卡片第一个选中）。 */
export function Render({ cell }: { cell: Cell }) {
  const { type } = cell.props as { type: "radio" | "checkbox" | "segmentedOption" | "selectableCard" };
  if (type === "checkbox") {
    return (
      <SelectionGroup
        type="checkbox"
        aria-label="Checkbox group"
        defaultValue={[]}
        options={[
          { id: "a", label: "Radio" },
          { id: "b", label: "Radio" },
        ]}
      />
    );
  }
  if (type === "radio") {
    return (
      <SelectionGroup
        type="radio"
        aria-label="Radio group"
        options={[
          { id: "a", label: "Radio" },
          { id: "b", label: "Radio" },
        ]}
      />
    );
  }
  if (type === "segmentedOption") {
    return (
      <SelectionGroup
        aria-label="Segmented"
        size="lg"
        defaultValue="a"
        options={[
          { id: "a", label: "Text" },
          { id: "b", label: "Text" },
        ]}
      />
    );
  }
  return (
    <SelectionGroup
      type="selectableCard"
      aria-label="Cards"
      defaultValue="a"
      options={[
        { id: "a", label: "Text", icon: <CubeLineIcon /> },
        { id: "b", label: "Text", icon: <CubeLineIcon /> },
      ]}
    />
  );
}
