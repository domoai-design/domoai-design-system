"use client";

import { Separator } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

export function Render({ cell }: { cell: Cell }) {
  const { variant, orientation } = cell.props as { variant: "primary" | "secondary" | "tertiary"; orientation: "horizontal" | "vertical" };
  return (
    <Separator variant={variant} orientation={orientation}>
      OR
    </Separator>
  );
}
