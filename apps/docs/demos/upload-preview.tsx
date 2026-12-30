"use client";

import { Button, Upload, UploadPreview, type UploadFile } from "@domoai/ui";
import { useState } from "react";
import { withBase } from "../lib/base-path";
import type { ComponentDocs } from "./types";

const IMG = withBase("/visual/upload-sample-image.jpg");
const IMG_PORTRAIT = withBase("/visual/upload-sample-image-portrait.jpg");
const POSTER = withBase("/visual/upload-sample-video-poster.jpg");
const VIDEO = withBase("/visual/mention-sample-video.webm");
type Platform = "web" | "mobile";
const noop = () => {};

const SAMPLES: Record<"image" | "video" | "audio", UploadFile> = {
  image: { id: "p-image", type: "image", url: IMG_PORTRAIT, name: "portrait.jpg" },
  video: { id: "p-video", type: "video", url: VIDEO, duration: 5, name: "sample.webm" },
  audio: { id: "p-audio", type: "audio", duration: 10, name: "audio-001.mp3" },
};

function SingleDemo({ media, platform }: { media: "image" | "video" | "audio"; platform: Platform }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        {media === "image" ? "Image" : media === "video" ? "Video" : "Audio"}
      </Button>
      <UploadPreview
        platform={platform}
        file={SAMPLES[media]}
        isOpen={open}
        onOpenChange={setOpen}
        onReplace={noop}
        onEdit={noop}
        onDelete={noop}
      />
    </>
  );
}

/** Upload + UploadPreview：点素材格打开预览；手机端在预览里替换 / 删除，写回文件列表。 */
function WithUpload({ platform }: { platform: Platform }) {
  const [files, setFiles] = useState<UploadFile[]>([
    { id: "1", type: "image", url: IMG },
    { id: "2", type: "image", url: IMG_PORTRAIT },
    { id: "3", type: "video", url: VIDEO, poster: POSTER, duration: 5 },
    { id: "4", type: "audio", duration: 5, name: "voice.mp3" },
  ]);
  const [preview, setPreview] = useState<UploadFile | null>(null);
  return (
    <div className={platform === "web" ? "w-[444px] max-w-full" : "w-[351px] max-w-full"}>
      <Upload
        media="r2v"
        size={platform === "web" ? "desktop" : "mobile"}
        files={files}
        onFilesChange={setFiles}
        onEdit={noop}
        onPreview={setPreview}
      />
      <UploadPreview
        platform={platform}
        file={preview}
        isOpen={preview != null}
        onOpenChange={(open) => {
          if (!open) setPreview(null);
        }}
        onReplace={(next, prev) => setFiles((fs) => fs.map((f) => (f.id === prev.id ? next : f)))}
        onEdit={noop}
        onDelete={(f) => setFiles((fs) => fs.filter((x) => x.id !== f.id))}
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
      id: "web",
      title: "电脑端",
      description:
        "图片、视频在四周留 24 的区域里按原比例放到最大。单击图片放大 1.5 倍（以点击处为中心），再单击还原，放大后拖动或滚动查看；视频点画面播放 / 暂停，播放条叠在画面底部。点遮罩、× 或按 Esc 关闭。预览里没有替换、编辑、删除（仍在格子的悬停按钮上）；音频直接在格子上播放，不打开预览。",
      code: `<UploadPreview file={file} isOpen={open} onOpenChange={setOpen} />`,
      render: () => (
        <div className="flex flex-wrap gap-2">
          <SingleDemo media="image" platform="web" />
          <SingleDemo media="video" platform="web" />
        </div>
      ),
    },
    {
      id: "media",
      title: "手机端",
      description:
        "全屏预览，右上角浮着 ×（无顶栏），点 × 或下滑关闭。图片、视频四周留 12、按原比例完整显示；图片可双指缩放、双击放大（最大 3 倍），再双击还原，放大后单指拖动、下滑不关闭。视频下方是播放条（音量、全屏）。音频中间显示文件名和时长，下方默认是 WaveformPlayer（播放 file.url；文档站没有示例音频，只能看样式）。底部 Replace / Edit 等宽，Delete 在最右；音频没有 Edit。",
      code: `<UploadPreview\n  file={file}\n  isOpen={open}\n  onOpenChange={setOpen}\n  onReplace={(next, prev) => replace(prev.id, next)}\n  onEdit={edit}\n  onDelete={remove}\n/>`,
      render: () => (
        <div className="flex flex-wrap gap-2">
          <SingleDemo media="image" platform="mobile" />
          <SingleDemo media="video" platform="mobile" />
          <SingleDemo media="audio" platform="mobile" />
        </div>
      ),
    },
    {
      id: "with-upload",
      title: "配合 Upload",
      description:
        "Upload 传 onPreview：点素材格（按钮以外）打开预览；网格里按住拖动是换顺序，不打开。UploadPreview 默认按宽度选电脑端或手机端样式，两端传同样的参数。手机端 Replace 选好文件后回调新的 UploadFile 并关闭预览，Delete 删除后关闭预览。",
      code: `const [preview, setPreview] = useState<UploadFile | null>(null);\n<Upload media="r2v" size={isMobile ? "mobile" : "desktop"} files={files} onFilesChange={setFiles} onEdit={edit} onPreview={setPreview} />\n<UploadPreview\n  file={preview}\n  isOpen={preview != null}\n  onOpenChange={(open) => !open && setPreview(null)}\n  onReplace={(next, prev) => setFiles((fs) => fs.map((f) => (f.id === prev.id ? next : f)))}\n  onEdit={edit}\n  onDelete={(f) => setFiles((fs) => fs.filter((x) => x.id !== f.id))}\n/>`,
      render: () => (
        <div className="flex flex-wrap items-start gap-6">
          <WithUpload platform="web" />
          <WithUpload platform="mobile" />
        </div>
      ),
    },
  ],
};
