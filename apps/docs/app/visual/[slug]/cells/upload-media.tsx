"use client";

import { UploadMedia } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

// Figma 用的是人像图 / 视频首帧，这里用文档站已有的占位图（替换为同一素材后图片区域才能对齐）
const IMG = "/visual/thumbnail-placeholder.png";

export function Render({ cell }: { cell: Cell }) {
  const { type, platform, hoverAt } = cell.props as {
    type: "image" | "video";
    platform: "web" | "mobile";
    hoverAt?: [number, number];
  };
  return (
    <>
      {type === "video" ? (
        <UploadMedia
          type="video"
          src=""
          poster={IMG}
          platform={platform}
          label="Video 1"
          onRemove={() => {}}
          onEdit={() => {}}
        />
      ) : (
        <UploadMedia
          src={IMG}
          platform={platform}
          label="Image 1"
          onRemove={() => {}}
          onEdit={() => {}}
        />
      )}
      {hoverAt ? (
        <span
          data-visual-target=""
          className="pointer-events-none absolute size-px"
          style={{ left: hoverAt[0], top: hoverAt[1] }}
        />
      ) : null}
    </>
  );
}
