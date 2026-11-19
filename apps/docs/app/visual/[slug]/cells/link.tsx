"use client";

import { CubeLineIcon } from "@domoai/icons";
import { Link } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

export function Render({ cell }: { cell: Cell }) {
  const p = cell.props as { color: "default" | "blue"; size: "xs" | "sm" | "md" | "lg"; isIconOnly: boolean; isDisabled: boolean };
  return p.isIconOnly ? (
    <Link href="#" color={p.color} size={p.size} isIconOnly isDisabled={p.isDisabled} aria-label="Link">
      <CubeLineIcon />
    </Link>
  ) : (
    <Link href="#" color={p.color} size={p.size} isDisabled={p.isDisabled} startIcon={<CubeLineIcon />} endIcon={<CubeLineIcon />}>
      Link
    </Link>
  );
}
