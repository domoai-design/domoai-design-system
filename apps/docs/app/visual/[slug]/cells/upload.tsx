"use client";

import { Upload, type UploadFile, type UploadFit, type UploadMediaKind, type UploadSize } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

// 与 Figma 组件用的是同一素材：人像图（image fill 69b492a6）与视频首帧（video fill e6d69894 的封面）
const IMG = "/visual/upload-sample-image.jpg";
const POSTER = "/visual/upload-sample-video-poster.jpg";
// fit="contain"：同一张人像的居中 16:9 / 9:16 裁切（Figma 等比变体把 1:1 原图按 FILL 裁成同样的比例）
const FIT_IMG = {
  landscape: { url: "/visual/upload-sample-image-landscape.jpg", width: 1024, height: 576 },
  portrait: { url: "/visual/upload-sample-image-portrait.jpg", width: 576, height: 1024 },
} as const;

interface Props {
  media: UploadMediaKind;
  size: UploadSize;
  state: "default" | "uploading" | "filled";
  showIndex?: boolean;
  label?: string;
  hoverAt?: [number, number];
  fit?: UploadFit;
  ratio?: keyof typeof FIT_IMG;
}

function filesFor({ media, state, label, ratio }: Props): UploadFile[] {
  if (state === "default") return [];
  if (state === "uploading")
    return [{ id: "u", type: media === "r2v" ? "image" : media, status: "uploading" }];
  if (media === "image" && ratio) return [{ id: "i", type: "image", ...FIT_IMG[ratio] }];
  if (media === "image") return [{ id: "i", type: "image", url: IMG }];
  if (media === "video") return [{ id: "v", type: "video", poster: POSTER, label }];
  if (media === "audio") return [{ id: "a", type: "audio", duration: 3 }];
  // r2v：与 Figma 一致的 3 图 + 1 视频 + 1 音频（角标文字照抄 Figma）
  return [
    { id: "1", type: "image", url: IMG, label: "Image 1" },
    { id: "2", type: "image", url: IMG, label: "Image 1" },
    { id: "3", type: "image", url: IMG, label: "Image 1" },
    { id: "4", type: "video", poster: POSTER, label: "Video 1" },
    { id: "5", type: "audio", duration: 5, label: "Audio1" },
  ];
}

export function Render({ cell }: { cell: Cell }) {
  const p = cell.props as unknown as Props;
  return (
    <>
      <Upload
        media={p.media}
        size={p.size}
        fit={p.fit}
        files={filesFor(p)}
        onFilesChange={() => {}}
        showIndex={p.showIndex}
        onTutorialPress={() => {}}
        onAssetsPress={() => {}}
        onEdit={() => {}}
        onAddToAssets={() => {}}
      />
      {p.hoverAt ? (
        <span
          data-visual-target=""
          className="pointer-events-none absolute size-px"
          style={{ left: p.hoverAt[0], top: p.hoverAt[1] }}
        />
      ) : null}
    </>
  );
}
