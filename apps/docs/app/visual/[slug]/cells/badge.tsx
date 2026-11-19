"use client";

import { Badge } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

export function Render({ cell }: { cell: Cell }) {
  const { variant, size, digits } = cell.props as { variant: "accent" | "neutral" | "dot"; size: "sm" | "md"; digits?: string };
  return (
    <Badge variant={variant} size={size}>
      {digits === "double" ? "99" : "9"}
    </Badge>
  );
}
