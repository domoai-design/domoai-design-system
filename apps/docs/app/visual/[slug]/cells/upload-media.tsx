"use client";

import { UploadMedia } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

// 与 Figma 组件用的是同一素材：人像图（image fill 69b492a6）与视频首帧（video fill e6d69894 的封面）
const IMG = "/visual/upload-sample-image.jpg";
const POSTER = "/visual/upload-sample-video-poster.jpg";

export function Render({ cell }: { cell: Cell }) {
  const { type, platform, hoverAt } = cell.props as {
    type: "image" | "video" | "audio";
    platform: "web" | "mobile";
    hoverAt?: [number, number];
  };
  return (
    <>
      {type === "audio" ? (
        <UploadMedia type="audio" src="" platform={platform} label="Audio 1" duration={5} onRemove={() => {}} onReplace={() => {}} />
      ) : type === "video" ? (
        <UploadMedia
          type="video"
          src=""
          poster={POSTER}
          platform={platform}
          label="Video 1"
          duration={5}
          onRemove={() => {}}
          onReplace={() => {}}
          onEdit={() => {}}
        />
      ) : (
        <UploadMedia
          src={IMG}
          platform={platform}
          label="Image 1"
          onRemove={() => {}}
          onReplace={() => {}}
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
