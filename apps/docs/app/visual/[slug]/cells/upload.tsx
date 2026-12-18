"use client";

import { Upload, type UploadFile, type UploadFit, type UploadMediaKind, type UploadSize } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

// 与 Figma 组件用的是同一素材（图片 / 视频 fill 导出）：
// 单图 69b492a6、横图 fc22ef03、单个视频 e3c8129a 的首帧；r2v 三张图 91c4d51b / 99fe0694 / a3077a30 与视频 e6d69894 的首帧
const IMG = "/visual/upload-sample-image.jpg";
const POSTER = "/visual/upload-sample-video-poster-2.jpg";
const R2V_POSTER = "/visual/upload-sample-video-poster.jpg";
const R2V_IMGS = ["/visual/upload-sample-r2v-1.jpg", "/visual/upload-sample-r2v-2.jpg", "/visual/upload-sample-r2v-3.jpg"];
// fit="contain"：Figma 横图用 fc22ef03（1456×816）；竖图用 1:1 人像按 FILL 裁成 9:16，这里用同一张图的居中 9:16 裁切文件
const FIT_IMG = {
  landscape: { url: "/visual/upload-sample-image-landscape.jpg", width: 1456, height: 816 },
  portrait: { url: "/visual/upload-sample-image-portrait.jpg", width: 576, height: 1024 },
} as const;
// 视频同理：横版就是 16:9 原片，竖版是 Figma 把同一段视频按 FILL 裁成 9:16
const FIT_VIDEO = {
  landscape: { poster: POSTER, width: 1280, height: 720 },
  portrait: { poster: "/visual/upload-sample-video-poster-2-portrait.jpg", width: 576, height: 1024 },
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

function filesFor({ media, state, ratio }: Props): UploadFile[] {
  if (state === "default") return [];
  // r2v 上传中：一张已上传的图 + 一个上传中
  if (state === "uploading" && media === "r2v")
    return [
      { id: "1", type: "image", url: IMG, label: "Image 1" },
      { id: "u", type: "image", status: "uploading" },
    ];
  if (state === "uploading") return [{ id: "u", type: media === "r2v" ? "image" : media, status: "uploading" }];
  if (media === "image" && ratio) return [{ id: "i", type: "image", ...FIT_IMG[ratio] }];
  if (media === "image") return [{ id: "i", type: "image", url: IMG }];
  if (media === "video" && ratio) return [{ id: "v", type: "video", duration: 5, ...FIT_VIDEO[ratio] }];
  if (media === "video") return [{ id: "v", type: "video", poster: POSTER, duration: 5 }];
  if (media === "audio") return [{ id: "a", type: "audio", duration: 3 }];
  // r2v：与 Figma 一致的 3 图 + 1 视频 + 1 音频
  return [
    ...R2V_IMGS.map((url, i): UploadFile => ({ id: String(i + 1), type: "image", url, label: `Image ${i + 1}` })),
    { id: "4", type: "video", poster: R2V_POSTER, duration: 5, label: "Video 1" },
    { id: "5", type: "audio", duration: 5, label: "Audio 1" },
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
        onChooseFromAssets={() => {}}
        onEdit={() => {}}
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
