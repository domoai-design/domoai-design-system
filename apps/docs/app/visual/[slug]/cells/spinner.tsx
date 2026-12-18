"use client";

import { Spinner, type SpinnerSize } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

export function Render({ cell }: { cell: Cell }) {
  const { size } = cell.props as { size: SpinnerSize };
  return <Spinner size={size} />;
}
