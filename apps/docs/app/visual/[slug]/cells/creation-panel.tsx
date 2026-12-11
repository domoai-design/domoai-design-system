"use client";

import type { Cell } from "@domoai/visual-tests/fixtures";
import { CreationPanelPreset, PANELS } from "../../../../demos/creation-panel";

/** 每个变体一个用例：creation-panel-<id> / creation-panel-<id>-filled */
export const CREATION_PANEL_SLUGS = PANELS.flatMap((p) => [`creation-panel-${p.id}`, `creation-panel-${p.id}-filled`]);

export function Render({ cell }: { cell: Cell }) {
  const { id, state } = cell.props as { id: string; state: "default" | "filled" };
  return <CreationPanelPreset id={id} state={state} />;
}
