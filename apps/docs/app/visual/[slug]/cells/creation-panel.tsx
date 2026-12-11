"use client";

import type { Cell } from "@domoai/visual-tests/fixtures";
import { CreationPanelPreset, PANELS } from "../../../../demos/creation-panel";
import { ChatBoxStatic, FunctionMenuStatic, TogglesPanel, VideoSettingsPanel } from "../../../../demos/creation-panel-parts";

/** 每个变体一个用例：creation-panel-<id> / creation-panel-<id>-filled */
export const CREATION_PANEL_SLUGS = [
  ...PANELS.flatMap((p) => [`creation-panel-${p.id}`, `creation-panel-${p.id}-filled`]),
  "creation-function-menu-video",
  "creation-function-menu-image",
  "creation-function-menu-mobile",
  "creation-settings-video",
  "creation-settings-toggles",
  "creation-chatbox",
];

export function Render({ cell }: { cell: Cell }) {
  const { id, state, part } = cell.props as { id: string; state: "default" | "filled"; part?: string };
  if (part === "creation-function-menu-video") return <FunctionMenuStatic group="video" />;
  if (part === "creation-function-menu-image") return <FunctionMenuStatic group="image" />;
  if (part === "creation-function-menu-mobile") return <FunctionMenuStatic group="mobile" />;
  if (part === "creation-settings-video") return <VideoSettingsPanel />;
  if (part === "creation-settings-toggles") return <TogglesPanel />;
  if (part === "creation-chatbox") return <ChatBoxStatic />;
  return <CreationPanelPreset id={id} state={state} />;
}
