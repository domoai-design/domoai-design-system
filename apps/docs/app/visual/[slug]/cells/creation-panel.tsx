"use client";

import type { Cell } from "@domoai/visual-tests/fixtures";
import { PromptModal } from "@domoai/ui";
import { useState } from "react";
import { CreationPanelPreset, PANELS, PROMPT_MODAL_VALUE } from "../../../../demos/creation-panel";
import { ChatBoxStatic, FramePromptCell, FrameTileCell, FunctionMenuStatic, ModelMenuStatic, TogglesPanel, VideoSettingsPanel } from "../../../../demos/creation-panel-parts";
import { MENTION_REFERENCES } from "../../../../demos/mention-textarea";
import { OverlayBox } from "./modal";

/** 每个变体一个用例：creation-panel-<id> / creation-panel-<id>-filled */
export const CREATION_PANEL_SLUGS = [
  ...PANELS.flatMap((p) => [`creation-panel-${p.id}`, `creation-panel-${p.id}-filled`]),
  "creation-panel-omni-mobile",
  "creation-panel-omni-mobile-filled",
  "prompt-modal-web",
  "prompt-modal-mobile",
  "creation-function-menu-video",
  "creation-function-menu-image",
  "creation-function-menu-mobile",
  "creation-settings-video",
  "creation-settings-toggles",
  "creation-chatbox",
  "creation-model-menu",
  "creation-frame-tiles",
  "creation-frame-prompt",
];

function PromptModalCell({ cell }: { cell: Cell }) {
  const { platform, frame, render } = cell.props as { platform: "web" | "mobile"; frame: [number, number, number, number]; render: boolean };
  const [value, setValue] = useState(PROMPT_MODAL_VALUE[platform]);
  if (!render) return null;
  return (
    // 电脑端弹窗四周留 12，渲染容器比 Figma 变体大一圈
    <OverlayBox cell={cell} frame={frame} pad={platform === "web" ? 12 : 0}>
      {(el) => (
        <PromptModal
          isOpen
          onOpenChange={() => undefined}
          platform={platform}
          portalContainer={el}
          value={value}
          onChange={setValue}
          references={MENTION_REFERENCES}
          maxLength={15000}
          onClear={() => undefined}
        />
      )}
    </OverlayBox>
  );
}

export function Render({ cell }: { cell: Cell }) {
  const { id, state, part, platform } = cell.props as { id: string; state: "default" | "filled"; part?: string; platform?: "web" | "mobile" };
  if (part === "prompt-modal") return <PromptModalCell cell={cell} />;
  if (part === "creation-function-menu-video") return <FunctionMenuStatic group="video" />;
  if (part === "creation-function-menu-image") return <FunctionMenuStatic group="image" />;
  if (part === "creation-function-menu-mobile") return <FunctionMenuStatic group="mobile" />;
  if (part === "creation-settings-video") return <VideoSettingsPanel />;
  if (part === "creation-settings-toggles") return <TogglesPanel />;
  if (part === "creation-chatbox") return <ChatBoxStatic />;
  if (part === "creation-model-menu") return <ModelMenuStatic />;
  if (part === "frame-tile") {
    const p = cell.props as { variant: "add" | "text" | "prompt" | "filled"; size: "web" | "mobile"; disabled?: boolean };
    return <FrameTileCell variant={p.variant} size={p.size} disabled={p.disabled} />;
  }
  if (part === "frame-prompt") return <FramePromptCell filled={(cell.props as { filled: boolean }).filled} />;
  return <CreationPanelPreset id={id} state={state} platform={platform} />;
}
