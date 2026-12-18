"use client";

import { Button, Upload, UploadPreview, type UploadFile } from "@domoai/ui";
import { useState } from "react";
import { withBase } from "../lib/base-path";
import type { ComponentDocs } from "./types";

const IMG = withBase("/visual/upload-sample-image.jpg");
const IMG_PORTRAIT = withBase("/visual/upload-sample-image-portrait.jpg");
const POSTER = withBase("/visual/upload-sample-video-poster.jpg");
const noop = () => {};

const SAMPLES: Record<"image" | "video" | "audio", UploadFile> = {
  image: { id: "p-image", type: "image", url: IMG_PORTRAIT, name: "portrait.jpg" },
  // 文档站没有示例视频文件：只显示封面，播放条可操作但没有画面变化
  video: { id: "p-video", type: "video", poster: POSTER, duration: 10, name: "concert.mp4" },
  audio: { id: "p-audio", type: "audio", duration: 10, name: "audio-001.mp3" },
};

/** 音频播放条插槽的占位（正式使用时放 WaveformPlayer，Figma 351×44）。 */
function PlayerPlaceholder() {
  return (
    <div className="flex h-11 items-center justify-center rounded-full bg-surface-inverse typo-body-14-400 text-foreground-tertiary">
      audioPlayer slot (WaveformPlayer)
    </div>
  );
}

function SingleDemo({ media }: { media: "image" | "video" | "audio" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        {media === "image" ? "Image" : media === "video" ? "Video" : "Audio"}
      </Button>
      <UploadPreview
        file={SAMPLES[media]}
        isOpen={open}
        onOpenChange={setOpen}
        onReplace={noop}
        onEdit={noop}
        onDelete={noop}
        audioPlayer={<PlayerPlaceholder />}
      />
    </>
  );
}

/** 手机端 Upload + UploadPreview：点素材格打开预览，替换 / 删除写回文件列表。 */
function WithUpload() {
  const [files, setFiles] = useState<UploadFile[]>([
    { id: "1", type: "image", url: IMG },
    { id: "2", type: "image", url: IMG_PORTRAIT },
    { id: "3", type: "video", poster: POSTER, duration: 5 },
    { id: "4", type: "audio", duration: 5, name: "voice.mp3" },
  ]);
  const [preview, setPreview] = useState<UploadFile | null>(null);
  return (
    <div className="w-[351px] max-w-full">
      <Upload media="r2v" size="mobile" files={files} onFilesChange={setFiles} onPreview={setPreview} />
      <UploadPreview
        file={preview}
        isOpen={preview != null}
        onOpenChange={(open) => {
          if (!open) setPreview(null);
        }}
        onReplace={(next, prev) => setFiles((fs) => fs.map((f) => (f.id === prev.id ? next : f)))}
        onEdit={noop}
        onDelete={(f) => setFiles((fs) => fs.filter((x) => x.id !== f.id))}
        audioPlayer={<PlayerPlaceholder />}
      />
    </div>
  );
}

export const uploadPreviewDocs: ComponentDocs = {
  compare: [],
  canvas: "page",
  preview: () => (
    <Button variant="secondary" size="sm">
      Preview
    </Button>
  ),
  examples: [
    {
      id: "media",
      title: "图片 / 视频 / 音频",
      description:
        "全屏预览，右上角浮着 ×（无顶栏），点 × 或下滑关闭。图片、视频四周留 12、按原比例完整显示；图片可双指缩放、双击放大（最大 3 倍），再双击还原，放大后单指拖动、下滑不关闭。视频下方是播放条（音量、全屏）。音频中间显示文件名和时长，下方是播放条插槽 audioPlayer（这里是占位）。底部 Replace / Edit 等宽，Delete 在最右；音频没有 Edit。",
      code: `<UploadPreview\n  file={file}\n  isOpen={open}\n  onOpenChange={setOpen}\n  onReplace={(next, prev) => replace(prev.id, next)}\n  onEdit={edit}\n  onDelete={remove}\n  audioPlayer={<WaveformPlayer src={file.url} />}\n/>`,
      render: () => (
        <div className="flex flex-wrap gap-2">
          <SingleDemo media="image" />
          <SingleDemo media="video" />
          <SingleDemo media="audio" />
        </div>
      ),
    },
    {
      id: "with-upload",
      title: "配合手机端 Upload",
      description:
        "Upload 传 onPreview：点素材格（× 以外）打开预览。Replace 选好文件后回调新的 UploadFile 并关闭预览，Delete 删除后关闭预览。",
      code: `const [preview, setPreview] = useState<UploadFile | null>(null);\n<Upload media="r2v" size="mobile" files={files} onFilesChange={setFiles} onPreview={setPreview} />\n<UploadPreview\n  file={preview}\n  isOpen={preview != null}\n  onOpenChange={(open) => !open && setPreview(null)}\n  onReplace={(next, prev) => setFiles((fs) => fs.map((f) => (f.id === prev.id ? next : f)))}\n  onEdit={edit}\n  onDelete={(f) => setFiles((fs) => fs.filter((x) => x.id !== f.id))}\n/>`,
      render: () => <WithUpload />,
    },
  ],
};
