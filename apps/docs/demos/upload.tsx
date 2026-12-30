"use client";

import {
  Upload,
  UploadMedia,
  UploadPreview,
  type UploadFile,
  type UploadFit,
  type UploadMediaKind,
  type UploadProps,
  type UploadSize,
} from "@domoai/ui";
import { useEffect, useState } from "react";
import { Playground } from "../site/playground";
import { withBase } from "../lib/base-path";
import type { ComponentDocs } from "./types";

const IMG = withBase("/visual/upload-sample-image.jpg");
const IMG_LANDSCAPE = withBase("/visual/upload-sample-video-poster.jpg");
const IMG_PORTRAIT = withBase("/visual/upload-sample-image-portrait.jpg");
const VIDEO = withBase("/visual/mention-sample-video.webm");
const MEDIA_KINDS: UploadMediaKind[] = ["image", "video", "audio", "r2v"];
const UPLOAD_SIZES: UploadSize[] = ["desktop", "mobile"];
const UPLOAD_FITS: UploadFit[] = ["cover", "contain"];
const noop = () => {};

/** Upload + UploadPreview：点素材看大图。 */
function UploadWithPreview({ files = [], onFilesChange, ...props }: Omit<UploadProps, "onPreview">) {
  const [preview, setPreview] = useState<UploadFile | null>(null);
  return (
    <>
      <Upload {...props} files={files} onFilesChange={onFilesChange} onPreview={setPreview} />
      <UploadPreview
        platform={props.size === "mobile" ? "mobile" : "web"}
        file={preview}
        isOpen={preview != null}
        onOpenChange={(open) => {
          if (!open) setPreview(null);
        }}
        onReplace={(next, prev) => onFilesChange?.(files.map((f) => (f.id === prev.id ? next : f)))}
        onEdit={noop}
        onDelete={(f) => onFilesChange?.(files.filter((x) => x.id !== f.id))}
      />
    </>
  );
}

/** 受控上传区：选择 / 拖入 / 粘贴的文件写回 state（不模拟上传进度，与生成的代码一致）。 */
function ControlledUpload(props: Omit<UploadProps, "files" | "onFilesChange" | "onPreview">) {
  const [files, setFiles] = useState<UploadFile[]>([]);
  return <UploadWithPreview {...props} files={files} onFilesChange={setFiles} />;
}

/**
 * 调参面板（与 HeroUI 文档一致）：参数名即 prop 名，代码随选择实时更新。
 * state（default / menu-open / uploading / filled）不是 prop：desktop 点上传区弹出上传菜单，选一个文件即可看到已上传状态。
 */
function UploadPlayground() {
  return (
    <Playground
      defaults={{ media: "image" as UploadMediaKind, size: "desktop" as UploadSize, fit: "cover" as UploadFit, showTutorial: false, description: false, isDisabled: false }}
      controls={[
        { prop: "media", type: "segmented", options: MEDIA_KINDS },
        { prop: "size", type: "segmented", options: UPLOAD_SIZES },
        { prop: "fit", type: "segmented", options: UPLOAD_FITS },
        { prop: "showTutorial", type: "switch" },
        { prop: "description", type: "switch" },
        { prop: "isDisabled", type: "switch" },
      ]}
      code={(v) => {
        const desktop = v.size === "desktop";
        const attrs = [
          v.media !== "image" ? `media="${v.media}"` : "",
          v.size !== "desktop" ? `size="${v.size}"` : "",
          v.fit !== "cover" ? `fit="${v.fit}"` : "",
          v.description ? 'description="(3–30s)"' : "",
          "files={files}",
          "onFilesChange={setFiles}",
          desktop ? "onChooseFromAssets={openAssets}" : "onMobileAddPress={openAssetsPanel}",
          desktop && v.media === "audio" ? "onRecordAudio={record}" : "",
          desktop && v.media === "audio" ? "onTextToSpeech={openTts}" : "",
          "onPreview={openPreview}",
          v.showTutorial ? "onTutorialPress={openTutorial}" : "",
          v.isDisabled ? "isDisabled" : "",
        ].filter(Boolean);
        return `import { Upload, type UploadFile } from "@domoai/ui";\nimport { useState } from "react";\n\nconst [files, setFiles] = useState<UploadFile[]>([]);\n\n<Upload\n${attrs.map((a) => `  ${a}`).join("\n")}\n/>`;
      }}
    >
      {(v) => (
        <div className={v.size === "desktop" || v.fit === "contain" ? (v.size === "mobile" ? "w-[351px] max-w-full" : "w-[444px] max-w-full") : undefined}>
          <ControlledUpload
            key={v.media}
            media={v.media}
            size={v.size}
            fit={v.fit}
            description={v.description ? "(3–30s)" : undefined}
            showTutorial={v.showTutorial}
            onTutorialPress={noop}
            onChooseFromAssets={noop}
            onRecordAudio={v.media === "audio" ? noop : undefined}
            onTextToSpeech={v.media === "audio" ? noop : undefined}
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
  description,
}: {
  media: UploadMediaKind;
  size?: "desktop" | "mobile";
  description?: string;
}) {
  const state = useFakeUpload();
  return (
    <div
      className={size === "desktop" ? "w-[444px] max-w-full" : undefined}
    >
      <UploadWithPreview
        media={media}
        size={size}
        description={description}
        {...state}
        onChooseFromAssets={noop}
        onRecordAudio={media === "audio" ? noop : undefined}
        onTextToSpeech={media === "audio" ? noop : undefined}
        onTutorialPress={noop}
        onEdit={noop}
      />
    </div>
  );
}

const SAMPLE: Record<string, UploadFile[]> = {
  uploading: [{ id: "u", type: "image", status: "uploading", progress: 45 }],
  image: [{ id: "i", type: "image", url: IMG }],
  landscape: [{ id: "l", type: "image", url: IMG_LANDSCAPE }],
  portrait: [{ id: "p", type: "image", url: IMG_PORTRAIT }],
  video: [{ id: "v", type: "video", url: VIDEO, poster: IMG_LANDSCAPE, duration: 5 }],
  audio: [{ id: "a", type: "audio", duration: 3 }],
  r2v: [
    { id: "1", type: "image", url: IMG },
    { id: "2", type: "image", url: IMG },
    { id: "3", type: "image", url: IMG_PORTRAIT },
    { id: "4", type: "video", poster: IMG_LANDSCAPE, duration: 5 },
    { id: "5", type: "audio", duration: 5 },
  ],
  r2vUploading: [
    { id: "1", type: "image", url: IMG },
    { id: "2", type: "image", status: "uploading", progress: 60 },
  ],
};

function Filled({
  files: initial,
  media,
  size = "desktop",
  fit,
}: {
  files: UploadFile[];
  media: UploadMediaKind;
  size?: "desktop" | "mobile";
  fit?: UploadFit;
}) {
  const [files, setFiles] = useState(initial);
  return (
    <div
      className={
        fit === "contain"
          ? size === "desktop"
            ? "w-[444px] max-w-full" // Figma CreationPanel 里的上传区 444
            : "w-[351px] max-w-full" // Figma 手机 375 − 两侧 12
          : size === "desktop"
            ? "w-[444px] max-w-full"
            : media === "r2v"
              ? "w-[351px] max-w-full" // Figma 手机多素材网格 351（3 × 113 + 2 × 6）
              : undefined
      }
    >
      <UploadWithPreview
        media={media}
        size={size}
        fit={fit}
        files={files}
        onFilesChange={setFiles}
        onChooseFromAssets={noop}
        onEdit={noop}
      />
    </div>
  );
}

export const uploadDocs: ComponentDocs = {
  compare: ["upload", "upload-media"],
  // 总览卡片的预览区只有 160px 高，用 mobile 尺寸（136×136）
  preview: () => <Upload media="image" size="mobile" />,
  playground: UploadPlayground,
  examples: [
    {
      id: "basic",
      title: "图片 / 视频 / 音频（desktop 上传菜单）",
      description:
        "点上传区在点击位置弹出菜单：Upload files 打开系统文件选择，Choose from assets 打开资产弹窗；音频另有 Record audio、Text to speech。拖入、粘贴直接上传，点 Tutorial 不出菜单。上传区不放 Assets 按钮。标题下的限制说明用 description。这里模拟了上传进度（uploading → filled）。",
      code: `const [files, setFiles] = useState<UploadFile[]>([]);\n<Upload media="image" files={files} onFilesChange={setFiles}\n  onChooseFromAssets={openAssets} onTutorialPress={openTutorial} onEdit={edit} />\n<Upload media="audio" description="(3–30s)" files={files} onFilesChange={setFiles}\n  onChooseFromAssets={openAssets} onRecordAudio={record} onTextToSpeech={openTts} />`,
      render: () => (
        <div className="flex flex-col gap-4">
          <Demo media="image" />
          <Demo media="video" description="(3–30s)" />
          <Demo media="audio" description="(3–30s)" />
        </div>
      ),
    },
    {
      id: "states",
      title: "上传中 / 已上传",
      description:
        'state 由文件决定：status="uploading" 显示转圈与进度；完成后显示 202 正方形预览，悬停整块才出现 × 和编辑，点图看大图（onPreview 打开 UploadPreview）；视频左下角显示时长。音频与图片 / 视频一致：悬停出现 × 和替换，波形下显示「当前 / 总时长」，点击 / 拖动波形播放。只能传 1 个的上传区不显示序号。',
      code: `<Upload files={[{ id: "u", type: "image", status: "uploading", progress: 45 }]} />\n<Upload files={[{ id: "i", type: "image", url }]} onFilesChange={setFiles} onEdit={edit} onPreview={setPreview} />\n<Upload media="video" files={[{ id: "v", type: "video", url, poster, duration: 5 }]} onFilesChange={setFiles} onEdit={edit} />\n<Upload media="audio" files={[{ id: "a", type: "audio", url, duration: 3 }]} onFilesChange={setFiles} />`,
      render: () => (
        <div className="flex flex-col gap-4">
          <Filled media="image" files={SAMPLE.uploading!} />
          <Filled media="image" files={SAMPLE.image!} />
          <Filled media="video" files={SAMPLE.video!} />
          <Filled media="audio" files={SAMPLE.audio!} />
        </div>
      ),
    },
    {
      id: "mobile",
      title: "移动端",
      description:
        'size="mobile"：136×136，Tutorial 只显示图标。点上传区调 onMobileAddPress（打开资产面板，或调用参数里的 openFilePicker() 打开系统文件选择）；已上传只常显 ×，点素材调 onPreview 打开 UploadPreview（替换、编辑、删除在预览里）。',
      code: `<Upload media="image" size="mobile" files={files} onFilesChange={setFiles}\n  onMobileAddPress={({ openFilePicker }) => (hasAssets ? openAssetsPanel(openFilePicker) : openFilePicker())}\n  onPreview={setPreview} onTutorialPress={openTutorial} />`,
      render: () => (
        <div className="flex flex-wrap gap-4">
          <Demo media="image" size="mobile" />
          <Filled media="image" size="mobile" files={SAMPLE.uploading!} />
          <Filled media="image" size="mobile" files={SAMPLE.image!} />
          <Filled media="video" size="mobile" files={SAMPLE.video!} />
          <Filled media="audio" size="mobile" files={SAMPLE.audio!} />
        </div>
      ),
    },
    {
      id: "contain",
      title: "单图按原比例完整显示",
      description:
        'fit="contain"：已上传的图片 / 视频按原比例完整显示，不裁切（如图生视频首帧）。desktop 444×218，mobile 撑满宽度、高 218；预览在内边距以内尽量放大（最高 202），按钮叠在图上。比例读自图片元数据，已知时可在文件上带 width / height。',
      code: `<Upload media="image" fit="contain" files={files} onFilesChange={setFiles} onEdit={edit} />\n<Upload media="image" size="mobile" fit="contain" files={files} onFilesChange={setFiles} onPreview={setPreview} />`,
      render: () => (
        <div className="flex flex-col gap-4">
          <Filled media="image" fit="contain" files={SAMPLE.landscape!} />
          <Filled media="image" fit="contain" files={SAMPLE.portrait!} />
          <div className="flex flex-wrap gap-4">
            <Filled media="image" size="mobile" fit="contain" files={SAMPLE.landscape!} />
            <Filled media="image" size="mobile" fit="contain" files={SAMPLE.portrait!} />
          </div>
        </div>
      ),
    },
    {
      id: "r2v",
      title: "参考生视频（多素材）",
      description:
        'media="r2v"（或任意 media 加 maxFiles > 1）：有文件后固定 3 列，按当前顺序编号（Image 1 / Video 1 / Audio 1），没到上限时最后一格是添加格（图标 + 文字）。拖动格子换顺序，序号跟着变，按 Esc 放回；手机端长按拿起。web 悬停格子出现 ×、替换、编辑，点图片、视频看大图，音频多一个播放 / 暂停；mobile 只常显 ×，点格子预览。',
      code: `<Upload media="r2v" files={files} onFilesChange={setFiles} onChooseFromAssets={openAssets} onTutorialPress={openTutorial} onEdit={edit} onPreview={setPreview} />\n\n// 面板里有提示词 @ 引用时：换顺序、删除、替换后，引用仍指向原来的素材\n<Upload media="r2v" files={files} onFilesChange={(next) => {\n  setPrompt((v) => remapMentions(v, toReferences(files), toReferences(next)));\n  setFiles(next);\n}} />\n\n<Upload media="r2v" size="mobile" files={files} onFilesChange={setFiles} onMobileAddPress={openAssetsPanel} onPreview={setPreview} />`,
      render: () => (
        <div className="flex flex-col gap-4">
          <Demo media="r2v" />
          <Filled media="r2v" files={SAMPLE.r2v!} />
          <Filled media="r2v" files={SAMPLE.r2vUploading!} />
          <Filled media="r2v" size="mobile" files={SAMPLE.r2v!} />
        </div>
      ),
    },
    {
      id: "upload-media",
      title: "UploadMedia 格子",
      description:
        "web 144px：悬停显示 ×、替换、编辑（xs 28），传 onPreview 后点图片、视频打开预览；视频左下角时长；音频波形下显示「当前 / 总时长」。mobile 113px：只常显序号和 ×（sm 32），点格子调 onPreview；音频左下角显示总时长。",
      code: `<UploadMedia src={url} label="Image 1" onRemove={remove} onReplace={replace} onEdit={edit} />\n<UploadMedia type="video" src={videoUrl} poster={poster} duration={5} label="Video 1" onRemove={remove} onReplace={replace} onEdit={edit} />\n<UploadMedia type="audio" src={audioUrl} duration={5} label="Audio 1" onRemove={remove} onReplace={replace} />\n<UploadMedia platform="mobile" type="audio" src={audioUrl} duration={5} label="Audio 1" onRemove={remove} onPreview={openPreview} />`,
      render: () => (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-start gap-4">
            <UploadMedia src={IMG} label="Image 1" onRemove={noop} onReplace={noop} onEdit={noop} />
            <UploadMedia type="video" poster={IMG_LANDSCAPE} duration={5} label="Video 1" onRemove={noop} onReplace={noop} onEdit={noop} />
            <UploadMedia type="audio" duration={5} label="Audio 1" onRemove={noop} onReplace={noop} />
          </div>
          <div className="flex flex-wrap items-start gap-4">
            <UploadMedia platform="mobile" src={IMG} label="Image 1" onRemove={noop} onPreview={noop} />
            <UploadMedia platform="mobile" type="video" poster={IMG_LANDSCAPE} duration={5} label="Video 1" onRemove={noop} onPreview={noop} />
            <UploadMedia platform="mobile" type="audio" duration={5} label="Audio 1" onRemove={noop} onPreview={noop} />
          </div>
        </div>
      ),
    },
  ],
};
