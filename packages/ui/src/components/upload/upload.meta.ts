import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const uploadMeta: ComponentMeta = {
  name: "Upload",
  description:
    "素材上传区：拖拽 / 点击 / 粘贴选择图片、视频、音频，显示上传中与已上传预览，可删除、替换。r2v 模式支持多素材网格（最多 50 个）。只负责选文件与预览，不做网络上传。",
  figma: { page: "Upload", nodeId: "1545:2447", url: figmaUrl("1545:2447") },
  usage: {
    do: [
      "用受控的 `files` + `onFilesChange` 管理文件；新选的文件带 `file`（原始 File）和 `url`（blob 预览地址）。",
      '自己上传时，把对应文件的 `status` 设为 "uploading" 并更新 `progress`（0–100），完成后改回 "done" 并可把 `url` 换成远程地址。',
      '生成页侧栏用 `size="desktop"`（撑满父容器宽度）；移动端紧凑布局用 `size="mobile"`（136×136）。',
      '参考生视频（多图 / 视频 / 音频混合）用 `media="r2v"`。',
      '单张图片要按原比例完整显示（不裁切，如图生视频）时用 `fit="contain"`：上传区撑满宽度、默认高 250，图片在内边距以内尽量放大，角标和按钮叠在图上。已知宽高时在文件上带 `width` / `height`，避免读到元数据前先按 1:1 显示。',
      "Assets、Tutorial 按钮传了 `onAssetsPress` / `onTutorialPress` 才显示；额外按钮放 `actionSlot`。",
    ],
    dont: [
      "不要用 className 改背景、圆角、高度。",
      "state（default / hover / uploading / filled）不是 prop：由文件列表与鼠标交互决定。",
      "r2v（desktop）空状态的三张图标卡：悬停哪张，哪张放大 1.15 倍并弹跳（Figma 弹簧 Bouncy），另外两张让位；移开后 250ms 缓出复原。悬停空白处图标不动（Web UI 原型 12428:177864）。",
      "不要在组件外再包一层 input[type=file]，点击、拖入、粘贴都已处理。",
    ],
  },
  props: [
    {
      name: "media",
      type: '"image" | "video" | "audio" | "r2v"',
      default: '"image"',
      description: "素材类型（Figma 的 Video 统一为小写 video）",
      figmaProp: "media",
    },
    {
      name: "size",
      type: '"desktop" | "mobile"',
      default: '"desktop"',
      description: "desktop 撑满宽度，高 212（video 272 / r2v 220）；mobile 136×136",
      figmaProp: "size",
    },
    {
      name: "fit",
      type: '"cover" | "contain"',
      default: '"cover"',
      description:
        "单张图片 / 视频的预览：cover 1:1 裁切铺满；contain 按原比例完整显示（上传区撑满宽度，mobile 也是，默认高 250）。r2v 网格不受影响",
      figmaProp: "state=filled-landscape / filled-portrait",
    },
    {
      name: "files / defaultFiles",
      type: "UploadFile[]",
      description: "已选文件（受控 / 非受控）。图片 / 视频可带 width / height（原始像素），供 fit=\"contain\" 提前确定比例",
    },
    {
      name: "onFilesChange",
      type: "(files: UploadFile[]) => void",
      description: "选择、拖入、粘贴、替换、删除时触发",
    },
    {
      name: "accept",
      type: "string[]",
      description: "允许的 MIME / 扩展名，默认按 media 推断（image/* 等）",
    },
    {
      name: "maxFiles",
      type: "number",
      default: "r2v 50，其余 1",
      description: "最多文件数；单文件时新文件替换旧文件",
    },
    {
      name: "showTutorial / onTutorialPress",
      type: "boolean / () => void",
      description: "右上角 Tutorial 按钮",
      figmaProp: "showTutorial",
    },
    {
      name: "showAssets / onAssetsPress",
      type: "boolean / () => void",
      description: "Assets（素材库）按钮",
      figmaProp: "showAssets",
    },
    {
      name: "actionSlot",
      type: "ReactNode",
      description: "空状态按钮区的额外内容",
      figmaProp: "actionSlot",
    },
    {
      name: "showIndex / index",
      type: "boolean / number",
      default: "true / 1",
      description: "角标序号（Image 1）与音频左上角序号",
      figmaProp: "showIndex",
    },
    { name: "title / icon", type: "ReactNode", description: "覆盖空状态的默认文字与图标" },
    { name: "onEdit", type: "(file) => void", description: "图片 / 视频编辑按钮（传入才显示）" },
    {
      name: "onAddToAssets",
      type: "(file) => void",
      description: "音频「加入素材库」按钮（传入才显示）",
    },
    { name: "isDisabled", type: "boolean", default: "false", description: "禁用" },
    { name: "height", type: "number", description: "desktop 自定义高度（px），覆盖默认 212 / 272 / 220；已上传缩略图随之占满（如生成面板 250 → 234）。fit=\"contain\" 时 mobile 也生效（默认 250）" },
    { name: "aspectRatio", type: "string", description: "desktop 按宽高比撑开（如 \"1 / 1\"），用于并排的方形上传区；与 height 二选一。fit=\"contain\" 时 mobile 也生效" },
  ],
  examples: [
    {
      title: "图片上传",
      code: '<Upload media="image" files={files} onFilesChange={setFiles} onAssetsPress={openAssets} onTutorialPress={openTutorial} />',
    },
    {
      title: "移动端",
      code: '<Upload media="image" size="mobile" files={files} onFilesChange={setFiles} />',
    },
    {
      title: "单图按原比例完整显示",
      code: '<Upload media="image" fit="contain" files={files} onFilesChange={setFiles} onEdit={edit} />',
    },
    {
      title: "参考生视频（多素材）",
      code: '<Upload media="r2v" files={files} onFilesChange={setFiles} onAssetsPress={openAssets} />',
    },
  ],
};

export const uploadMediaMeta: ComponentMeta = {
  name: "UploadMedia",
  description:
    "已上传图片 / 视频的缩略图：左上角名称角标，右上角删除、右下角编辑。web 悬停显示按钮，mobile 常显。",
  figma: { page: "Upload", nodeId: "12906:88969", url: figmaUrl("12906:88969") },
  usage: {
    do: [
      "在素材列表、参考图网格中展示已上传的素材。",
      "需要删除 / 编辑时传 `onRemove` / `onEdit`，按钮才会出现。",
    ],
    dont: ["不要用它做上传入口；上传入口用 Upload。"],
  },
  props: [
    {
      name: "type",
      type: '"image" | "video"',
      default: '"image"',
      description: "素材类型",
      figmaProp: "type",
    },
    { name: "src / poster / alt", type: "string", description: "素材地址 / 视频封面 / 替代文本" },
    { name: "label", type: "ReactNode", description: "左上角角标，如 Image 1" },
    {
      name: "platform",
      type: '"web" | "mobile"',
      default: '"web"',
      description: "web 144px 悬停显示按钮；mobile 113px 按钮常显",
      figmaProp: "platform",
    },
    {
      name: "onRemove / onEdit",
      type: "() => void",
      description: "删除 / 编辑（传入才显示按钮）",
      figmaProp: "State=hover",
    },
  ],
  examples: [
    {
      title: "图片",
      code: '<UploadMedia src={url} label="Image 1" onRemove={remove} onEdit={edit} />',
    },
  ],
};
