import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const uploadPreviewMeta: ComponentMeta = {
  name: "UploadPreview",
  description:
    "手机端已上传素材的全屏预览（图片 / 视频 / 音频）：右上角浮着 ×，点 × 或下滑关闭；图片可双指 / 双击缩放（最大 3 倍）；底部 Replace、Edit、Delete。由 Upload / UploadMedia 的 onPreview 打开。",
  figma: { page: "Upload", nodeId: "16005:40373", url: figmaUrl("16005:40373") },
  usage: {
    do: [
      "手机端点素材格（× 以外的位置）时打开：Upload / UploadMedia 传 `onPreview`，在回调里把文件交给 `file` 并打开。",
      "替换、编辑、删除放在预览里（手机端素材格只常显 ×）：传 `onReplace` / `onEdit` / `onDelete` 才显示对应按钮；Replace、Delete 完成后自动关闭预览，Edit 不关闭。",
      "`onReplace(next, prev)` 收到的 `next` 已是带 blob 预览地址的 UploadFile，直接按 `prev.id` 替换进文件列表；新 blob URL 由使用方负责释放。",
      "音频下方默认是 WaveformPlayer（播放 `file.url`）；要自定义播放条时传 `audioPlayer` 替换。",
      "关闭时可以把 `file` 清空，退场动画期间仍显示上一个素材。",
    ],
    dont: [
      "不要用在 desktop：desktop 的替换 / 编辑在素材格悬停按钮上，不打开预览。",
      "不要给视频、音频做缩放；只有图片可以缩放（组件已处理）。",
      "音频没有 Edit（传了 onEdit 也不显示）。",
    ],
  },
  props: [
    { name: "isOpen / onOpenChange", type: "boolean / (open: boolean) => void", description: "受控打开状态（×、下滑、Esc、替换、删除后触发 false）；也支持 defaultOpen" },
    { name: "file", type: "UploadFile | null", description: "预览的素材；type 决定样式（image / video / audio），视频可带 poster，音频显示 name 与 duration", figmaProp: "media" },
    { name: "onReplace", type: "(next: UploadFile, prev: UploadFile) => void", description: "Replace：打开系统文件选择，选好后回调并关闭预览（传入才显示）" },
    { name: "accept", type: "string[]", description: "Replace 允许的文件类型，默认按素材类型（image/* 等）" },
    { name: "onEdit", type: "(file: UploadFile) => void", description: "Edit（图片 / 视频，传入才显示；音频没有）" },
    { name: "onDelete", type: "(file: UploadFile) => void", description: "Delete：最右的危险色纯图标按钮，删除后关闭预览（传入才显示）" },
    { name: "audioPlayer", type: "ReactNode", default: "<WaveformPlayer src={file.url} duration={file.duration} />", description: "音频播放条（Figma WaveformPlayer 351×44），放在文件名、时长下方；传入时替换默认播放条" },
    { name: "replaceLabel / editLabel / deleteLabel / closeLabel", type: "string", default: '"Replace" / "Edit" / "Delete" / "Close"', description: "按钮文字 / 读屏文字" },
    { name: "portalContainer", type: "HTMLElement", description: "浮层渲染容器，默认 document.body" },
  ],
  examples: [
    {
      title: "配合手机端 Upload",
      code: `const [preview, setPreview] = useState<UploadFile | null>(null);
<Upload size="mobile" files={files} onFilesChange={setFiles} onPreview={setPreview} />
<UploadPreview
  file={preview}
  isOpen={preview != null}
  onOpenChange={(open) => !open && setPreview(null)}
  onReplace={(next, prev) => setFiles((fs) => fs.map((f) => (f.id === prev.id ? next : f)))}
  onEdit={edit}
  onDelete={(f) => setFiles((fs) => fs.filter((x) => x.id !== f.id))}
/>`,
    },
    {
      title: "音频（默认 WaveformPlayer）",
      code: '<UploadPreview file={audioFile} isOpen={open} onOpenChange={setOpen} onReplace={replace} onDelete={remove} />',
    },
  ],
};
