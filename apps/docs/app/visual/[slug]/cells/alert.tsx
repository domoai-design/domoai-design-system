"use client";

import { Alert, type AlertType } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

const TEXT = "Due to Alipay restrictions, you can only upgrade plans after the current subscription ends and is canceled.";

export function Render({ cell }: { cell: Cell }) {
  const { type } = cell.props as { type: AlertType };
  return <Alert type={type}>{TEXT}</Alert>;
}
