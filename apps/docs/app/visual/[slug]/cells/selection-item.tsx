"use client";

import { SelectionItem } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";
import { TagGroup, TagList } from "react-aria-components";

export function Render({ cell }: { cell: Cell }) {
  const { isDisabled } = cell.props as { isDisabled?: boolean };
  return (
    <TagGroup aria-label="Selection item" onRemove={() => {}} disabledKeys={isDisabled ? ["item"] : []}>
      <TagList>
        <SelectionItem id="item">default</SelectionItem>
      </TagList>
    </TagGroup>
  );
}
