"use client";

import { Upload, UploadMedia, type UploadFile, type UploadMediaKind, type UploadProps, type UploadSize } from "@domoai/ui";
import { useEffect, useState } from "react";
import { Playground } from "../site/playground";
import { withBase } from "../lib/base-path";
import type { ComponentDocs } from "./types";

const IMG = withBase("/visual/thumbnail-placeholder.png");
const MEDIA_KINDS: UploadMediaKind[] = ["image", "video", "audio", "r2v"];
const UPLOAD_SIZES: UploadSize[] = ["desktop", "mobile"];
const noop = () => {};

/** 受控上传区：选择 / 拖入 / 粘贴的文件写回 state（不模拟上传进度，与生成的代码一致）。 */
function ControlledUpload(props: Omit<UploadProps, "files" | "onFilesChange">) {
  const [files, setFiles] = useState<UploadFile[]>([]);
  return <Upload {...props} files={files} onFilesChange={setFiles} />;
}

/**
 * 调参面板（与 HeroUI 文档一致）：参数名即 prop 名，代码随选择实时更新。
 * state（default / uploading / filled）不是 prop：在预览里选一个文件即可看到已上传状态（showIndex 只在已上传时可见）。
 */
function UploadPlayground() {
  return (
    <Playground
      defaults={{ media: "image" as UploadMediaKind, size: "desktop" as UploadSize, showTutorial: false, showAssets: false, showIndex: true, isDisabled: false }}
      controls={[
        { prop: "media", type: "segmented", options: MEDIA_KINDS },
        { prop: "size", type: "segmented", options: UPLOAD_SIZES },
        { prop: "showTutorial", type: "switch" },
        { prop: "showAssets", type: "switch" },
        { prop: "showIndex", type: "switch" },
        { prop: "isDisabled", type: "switch" },
      ]}
      code={(v) => {
        const attrs = [
          v.media !== "image" ? `media="${v.media}"` : "",
          v.size !== "desktop" ? `size="${v.size}"` : "",
          "files={files}",
          "onFilesChange={setFiles}",
          v.showTutorial ? "showTutorial" : "",
          v.showTutorial ? "onTutorialPress={openTutorial}" : "",
          v.showAssets ? "showAssets" : "",
          v.showAssets ? "onAssetsPress={openAssets}" : "",
          v.showIndex ? "" : "showIndex={false}",
          v.isDisabled ? "isDisabled" : "",
        ].filter(Boolean);
        return `import { Upload, type UploadFile } from "@domoai/ui";\nimport { useState } from "react";\n\nconst [files, setFiles] = useState<UploadFile[]>([]);\n\n<Upload\n${attrs.map((a) => `  ${a}`).join("\n")}\n/>`;
      }}
    >
      {(v) => (
        <div className={v.size === "desktop" ? (v.media === "video" || v.media === "r2v" ? "w-[444px] max-w-full" : "w-[420px] max-w-full") : undefined}>
          <ControlledUpload
            key={v.media}
            media={v.media}
            size={v.size}
            showTutorial={v.showTutorial}
            onTutorialPress={noop}
            showAssets={v.showAssets}
            onAssetsPress={noop}
            showIndex={v.showIndex}
            isDisabled={v.isDisabled}
          />
        </div>
      )}
    </Playground>
  );
}

/** 模拟上传：新选的文件先进入 uploading，进度走到 100 后变为完成。真实项目里在这里调用上传接口。 */
function useFakeUpload(initial: UploadFile[] = []) {
  const [files, setFiles] = useState<UploadFile[]>(initial);
  const onFilesChange = (next: UploadFile[]) => {
    const known = new Set(files.map((f) => f.id));
    setFiles(next.map((f) => (known.has(f.id) ? f : { ...f, status: "uploading", progress: 0 })));
  };
  useEffect(() => {
    if (!files.some((f) => f.status === "uploading")) return;
    const t = setTimeout(() => {
      setFiles((list) =>
        list.map((f) => {
          if (f.status !== "uploading") return f;
          const progress = Math.min(100, (f.progress ?? 0) + 25);
          return progress >= 100
            ? { ...f, status: "done", progress: undefined }
            : { ...f, progress };
        }),
      );
    }, 400);
    return () => clearTimeout(t);
  }, [files]);
  return { files, onFilesChange };
}

function Demo({
  media,
  size = "desktop",
}: {
  media: UploadMediaKind;
  size?: "desktop" | "mobile";
}) {
  const state = useFakeUpload();
  return (
    <div
      className={
        size === "desktop"
          ? media === "r2v" || media === "video"
            ? "w-[444px] max-w-full"
            : "w-[420px] max-w-full"
          : undefined
      }
    >
      <Upload
        media={media}
        size={size}
        {...state}
        onAssetsPress={() => {}}
        onTutorialPress={() => {}}
        onEdit={() => {}}
      />
    </div>
  );
}

const SAMPLE: Record<string, UploadFile[]> = {
  uploading: [{ id: "u", type: "image", status: "uploading", progress: 45 }],
  image: [{ id: "i", type: "image", url: IMG }],
  audio: [{ id: "a", type: "audio", duration: 3 }],
  r2v: [
    { id: "1", type: "image", url: IMG },
    { id: "2", type: "image", url: IMG },
    { id: "3", type: "video", poster: IMG },
    { id: "4", type: "audio", duration: 5 },
  ],
};

function Filled({
  files: initial,
  media,
  size = "desktop",
}: {
  files: UploadFile[];
  media: UploadMediaKind;
  size?: "desktop" | "mobile";
}) {
  const [files, setFiles] = useState(initial);
  return (
    <div
      className={
        size === "desktop"
          ? media === "r2v"
            ? "w-[444px] max-w-full"
            : "w-[420px] max-w-full"
          : undefined
      }
    >
      <Upload
        media={media}
        size={size}
        files={files}
        onFilesChange={setFiles}
        onAssetsPress={() => {}}
        onEdit={() => {}}
        onAddToAssets={() => {}}
      />
    </div>
  );
}

export const uploadDocs: ComponentDocs = {
  compare: ["upload", "upload-media"],
  // 总览卡片的预览区只有 160px 高，用 mobile 尺寸（136×136）
  preview: () => <Upload media="image" size="mobile" onAssetsPress={() => {}} />,
  playground: UploadPlayground,
  examples: [
    {
      id: "basic",
      title: "图片 / 视频 / 音频",
      description:
        "点击、拖入或粘贴文件。新文件交给 onFilesChange，这里模拟了上传进度（uploading → filled）。Assets / Tutorial 按钮传了回调才显示。",
      code: `const [files, setFiles] = useState<UploadFile[]>([]);\n<Upload media="image" files={files} onFilesChange={setFiles}\n  onAssetsPress={openAssets} onTutorialPress={openTutorial} onEdit={edit} />`,
      render: () => (
        <div className="flex flex-col gap-4">
          <Demo media="image" />
          <Demo media="video" />
          <Demo media="audio" />
        </div>
      ),
    },
    {
      id: "states",
      title: "上传中 / 已上传",
      description:
        'state 由文件决定：status="uploading" 显示转圈与进度；完成后显示预览，图片悬停出现删除 / 编辑；音频显示波形（点击定位播放）与替换 / 加入素材库 / 删除。',
      code: `<Upload files={[{ id: "u", type: "image", status: "uploading", progress: 45 }]} />\n<Upload files={[{ id: "i", type: "image", url }]} onFilesChange={setFiles} onEdit={edit} />\n<Upload media="audio" files={[{ id: "a", type: "audio", url, duration: 3 }]} onFilesChange={setFiles} onAddToAssets={save} />`,
      render: () => (
        <div className="flex flex-col gap-4">
          <Filled media="image" files={SAMPLE.uploading!} />
          <Filled media="image" files={SAMPLE.image!} />
          <Filled media="audio" files={SAMPLE.audio!} />
        </div>
      ),
    },
    {
      id: "mobile",
      title: "移动端",
      description: 'size="mobile"：136×136，Tutorial 只显示图标，已上传素材的按钮常显。',
      code: `<Upload media="image" size="mobile" files={files} onFilesChange={setFiles} onAssetsPress={openAssets} onTutorialPress={openTutorial} />`,
      render: () => (
        <div className="flex flex-wrap gap-4">
          <Demo media="image" size="mobile" />
          <Filled media="image" size="mobile" files={SAMPLE.uploading!} />
          <Filled media="image" size="mobile" files={SAMPLE.image!} />
          <Filled media="audio" size="mobile" files={SAMPLE.audio!} />
        </div>
      ),
    },
    {
      id: "r2v",
      title: "参考生视频（多素材）",
      description:
        'media="r2v"：图片、视频、音频混合，最多 maxFiles（默认 50）个；有文件后变为 3 列网格，最后一格继续添加。',
      code: `<Upload media="r2v" files={files} onFilesChange={setFiles} onAssetsPress={openAssets} onTutorialPress={openTutorial} />`,
      render: () => (
        <div className="flex flex-col gap-4">
          <Demo media="r2v" />
          <Filled media="r2v" files={SAMPLE.r2v!} />
        </div>
      ),
    },
    {
      id: "upload-media",
      title: "UploadMedia 缩略图",
      description:
        "platform web（144px，悬停显示删除 / 编辑）/ mobile（113px，按钮常显）；type image / video。",
      code: `<UploadMedia src={url} label="Image 1" onRemove={remove} onEdit={edit} />\n<UploadMedia type="video" src={videoUrl} poster={poster} label="Video 1" onRemove={remove} onEdit={edit} />\n<UploadMedia platform="mobile" src={url} label="Image 1" onRemove={remove} onEdit={edit} />`,
      render: () => (
        <div className="flex flex-wrap items-start gap-4">
          <UploadMedia src={IMG} label="Image 1" onRemove={() => {}} onEdit={() => {}} />
          <UploadMedia
            type="video"
            src=""
            poster={IMG}
            label="Video 1"
            onRemove={() => {}}
            onEdit={() => {}}
          />
          <UploadMedia
            platform="mobile"
            src={IMG}
            label="Image 1"
            onRemove={() => {}}
            onEdit={() => {}}
          />
        </div>
      ),
    },
  ],
};
