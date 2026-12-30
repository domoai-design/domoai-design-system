import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const uploadMeta: ComponentMeta = {
  name: "Upload",
  description:
    "素材上传区：拖拽 / 粘贴直接上传，点击时 desktop 在点击位置弹出上传菜单（Upload files / Choose from assets，音频另有 Record audio / Text to speech），mobile 交给使用方打开资产面板。显示上传中与已上传预览，可删除、替换。maxFiles > 1（如 r2v，最多 50）时为 3 列多素材网格。只负责选文件与预览，不做网络上传。",
  figma: { page: "Upload", nodeId: "1545:2447", url: figmaUrl("1545:2447") },
  usage: {
    do: [
      "用受控的 `files` + `onFilesChange` 管理文件；新选的文件带 `file`（原始 File）和 `url`（blob 预览地址）。",
      '自己上传时，把对应文件的 `status` 设为 "uploading" 并更新 `progress`（0–100），完成后改回 "done" 并可把 `url` 换成远程地址。',
      'desktop 上传入口：传 `onChooseFromAssets` 打开资产弹窗；音频上传区再传 `onRecordAudio` / `onTextToSpeech`。点上传区或添加格时在点击位置下方弹出菜单，「Upload files」打开系统文件选择；拖入、粘贴直接上传，点 Tutorial 不出菜单。',
      "mobile 上传入口：传 `onMobileAddPress`，点上传区或添加格时打开资产面板（默认 Uploads 页签）；用户还没有任何素材、或点资产面板底部 Upload 时，调用回调参数里的 `openFilePicker()` 打开系统文件选择。",
      "点已上传的素材看大图：传 `onPreview` 打开 UploadPreview。desktop 点图片、视频（按钮以外）打开，音频直接在格子上播放；mobile 三种都能打开，格子只常显 ×，替换、编辑、删除都在预览里。",
      '文案按 Figma「上传区文案」：Web "Click / Paste / Drop + 素材名"、手机 "Add + 素材名"，用 `title` 覆盖（如 "Click / Paste / Drop Reference Video"）；时长、张数、Max N 等跟模型走的限制用 `description` 显示在标题下。',
      'desktop 默认 444×218（撑满父容器宽度、高 218，单张预览 202 正方形）；两张并排时各传 `aspectRatio="1 / 1"`（218×218）。',
      '单张图片要按原比例完整显示（不裁切，如图生视频首帧）时用 `fit="contain"`：预览在内边距以内尽量放大，按钮叠在图上；mobile 也撑满宽度、高 218。已知宽高时在文件上带 `width` / `height`，避免读到元数据前先按 1:1 显示。',
      "多素材（`maxFiles` > 1，r2v 默认 50）：有文件后固定 3 列，按当前顺序编号（Image 1 / Video 1 / Audio 1），没到上限时最后一格是添加格（图标 + 文字，r2v 默认 Add Files，图片 Add Images，可用 `addLabel` 改）。",
      "多素材网格可以拖动换顺序（内置，不用传参数）：鼠标按住格子拖，手指长按 300ms 拿起；其他格子让位、序号跟着变，松手后触发一次 `onFilesChange`，按 Esc 放回原位；添加格始终在最后。键盘：Tab 到格子，空格拿起 / 放下，方向键移动。",
      "有提示词 @ 引用的面板：在 `onFilesChange` 里用 `remapMentions`（MentionTextArea 导出）同步更新提示词，换顺序、删除、替换后引用仍指向原来的素材。",
      "Tutorial 按钮传了 `onTutorialPress` 才显示；额外内容放 `actionSlot`。",
    ],
    dont: [
      "不要在上传区放 Assets 按钮（两端都不放）；`showAssets` / `onAssetsPress` / `assetsLabel` 已弃用，传了也不显示。",
      "不要用 className 改背景、圆角、高度。",
      "state（default / hover / menu-open / uploading / filled / filled-hover）不是 prop：由文件列表与鼠标交互决定。",
      "只能传 1 个素材的上传区不显示序号；音频不提供「加入资产」（`onAddToAssets` 已弃用）。",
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
      description: "desktop 撑满宽度、高 218（Figma 444×218）；mobile 136×136",
      figmaProp: "size",
    },
    {
      name: "fit",
      type: '"cover" | "contain"',
      default: '"cover"',
      description:
        "单张图片 / 视频的预览：cover 1:1 裁切铺满（desktop 202 正方形）；contain 按原比例完整显示（mobile 也撑满宽度，高 218）。多素材网格不受影响",
      figmaProp: "state=filled / filled-landscape / filled-portrait",
    },
    {
      name: "files / defaultFiles",
      type: "UploadFile[]",
      description: "已选文件（受控 / 非受控）。图片 / 视频可带 width / height（原始像素）；视频 / 音频可带 duration（秒）",
    },
    {
      name: "onFilesChange",
      type: "(files: UploadFile[]) => void",
      description: "选择、拖入、粘贴、替换、删除、拖动换顺序时触发",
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
      description: "最多文件数；1 时新文件替换旧文件，大于 1 时为 3 列多素材网格",
    },
    {
      name: "onChooseFromAssets",
      type: "() => void",
      description: "desktop 上传菜单「Choose from assets」（传入才有）；菜单只剩 Upload files 时点击直接打开系统文件选择",
      figmaProp: "state=menu-open",
    },
    {
      name: "onRecordAudio / onTextToSpeech",
      type: "() => void",
      description: "desktop 上传菜单「Record audio」/「Text to speech」（音频上传区，传入才有）",
      figmaProp: "media=audio, state=menu-open",
    },
    {
      name: "menuLabels",
      type: "{ upload?, assets?, record?, tts? }",
      description: '上传菜单文字，默认 "Upload files" / "Choose from assets" / "Record audio" / "Text to speech"',
    },
    {
      name: "onMobileAddPress",
      type: "({ openFilePicker }) => void",
      description: "mobile 点上传区或添加格：打开资产面板，或同步调用 openFilePicker() 打开系统文件选择。不传时直接打开系统文件选择",
    },
    {
      name: "onPreview",
      type: "(file: UploadFile) => void",
      description: "点已上传的素材（按钮以外）：通常打开 UploadPreview。desktop 的音频不触发；多素材网格里按住拖动是换顺序，不触发",
    },
    {
      name: "showTutorial / onTutorialPress",
      type: "boolean / (e) => void",
      description: "右上角 Tutorial 按钮（点击不弹上传菜单）",
      figmaProp: "showTutorial",
    },
    {
      name: "title / description",
      type: "ReactNode",
      description: "空状态标题（覆盖默认文案）/ 标题下的限制说明（如 (3–30s)、Max 9，传入才显示）",
      figmaProp: "showDescription / description",
    },
    {
      name: "actionSlot",
      type: "ReactNode",
      description: "空状态内容下方的额外内容",
      figmaProp: "actionSlot",
    },
    {
      name: "showIndex / index",
      type: "boolean / number",
      default: "maxFiles > 1 / 1",
      description: "序号角标（Image 1 / Video 1 / Audio 1），默认只在多素材时显示",
    },
    { name: "icon", type: "ReactNode", description: "覆盖空状态的默认图标" },
    { name: "addLabel", type: "ReactNode", description: "多素材添加格文字，默认 r2v Add Files / image Add Images / video Add Videos / audio Add Audio" },
    { name: "onEdit", type: "(file) => void", description: "desktop 悬停时图片 / 视频的编辑按钮（传入才显示）；mobile 的编辑在 UploadPreview" },
    { name: "isDisabled", type: "boolean", default: "false", description: "禁用" },
    { name: "height", type: "number", description: "desktop 自定义高度（px），覆盖默认 218；已上传缩略图随之占满。mobile 传了会撑满父容器宽度（创作面板 351×172）；fit=\"contain\" 时 mobile 默认 218" },
    { name: "aspectRatio", type: "string", description: "desktop 按宽高比撑开（如 \"1 / 1\"），用于并排的方形上传区（各 218×218）；与 height 二选一。mobile 传了也生效" },
    {
      name: "showAssets / onAssetsPress / assetsLabel",
      type: "—",
      description: "已弃用：上传区不再放 Assets 按钮，传了也不显示（desktop 用 onChooseFromAssets，mobile 用 onMobileAddPress）",
      figmaProp: "showAssets（已不用）",
    },
    { name: "onAddToAssets", type: "—", description: "已弃用：音频不再提供「加入资产」，传了也不显示" },
  ],
  examples: [
    {
      title: "图片上传（desktop 上传菜单）",
      code: '<Upload media="image" files={files} onFilesChange={setFiles} onChooseFromAssets={openAssets} onTutorialPress={openTutorial} onEdit={edit} />',
    },
    {
      title: "音频上传（菜单多录音、文字转语音）",
      code: '<Upload media="audio" description="(3–30s)" files={files} onFilesChange={setFiles} onChooseFromAssets={openAssets} onRecordAudio={record} onTextToSpeech={openTts} />',
    },
    {
      title: "移动端",
      code: '<Upload media="image" size="mobile" files={files} onFilesChange={setFiles}\n  onMobileAddPress={({ openFilePicker }) => (hasAssets ? openAssetsPanel(openFilePicker) : openFilePicker())}\n  onPreview={setPreview} />',
    },
    {
      title: "单图按原比例完整显示",
      code: '<Upload media="image" fit="contain" files={files} onFilesChange={setFiles} onEdit={edit} />',
    },
    {
      title: "参考生视频（多素材）",
      code: '<Upload media="r2v" files={files} onFilesChange={setFiles} onChooseFromAssets={openAssets} />',
    },
  ],
};

export const uploadMediaMeta: ComponentMeta = {
  name: "UploadMedia",
  description:
    "已上传素材的格子（图片 / 视频 / 音频）：左上角序号角标，视频左下角总时长。web 悬停显示右上角 ×、右下角替换 / 编辑；mobile 只常显 ×；点格子打开预览（web 的音频除外）。",
  figma: { page: "Upload", nodeId: "12906:88969", url: figmaUrl("12906:88969") },
  usage: {
    do: [
      "在素材列表、参考图网格中展示已上传的素材。序号（Image 1 / Video 1 / Audio 1）只在能传多个素材的地方显示。",
      "web：需要删除 / 替换 / 编辑时传 `onRemove` / `onReplace` / `onEdit`，悬停才出现按钮；传 `onPreview` 后点图片、视频格子打开 UploadPreview。",
      "mobile：传 `onRemove`（常显 ×）和 `onPreview`（点格子打开 UploadPreview，替换、编辑、删除都在预览里）。",
      "音频：web 在波形下显示「当前 / 总时长」，悬停时左下角出现播放按钮，播放中一直显示暂停；点击 / 拖动波形从那个位置播放，空格播放 / 暂停。同一时间只播一段。mobile 在左下角显示总时长，在 UploadPreview 里播放。",
      "音频波形（Upload 单个音频、多素材网格、UploadMedia）：没播放时 00:00、没有亮条、播放线在最左；播放或定位后已播放的波形条变亮，播放线（1px、与波形同高）在亮暗交界。点按 / 拖动跟手定位，拖动时不出声、松手后播放。没传 waveform 时用 Figma 的示意波形。",
    ],
    dont: ["不要用它做上传入口；上传入口用 Upload。", "mobile 不要放替换 / 编辑按钮（传了也不显示）。"],
  },
  props: [
    {
      name: "type",
      type: '"image" | "video" | "audio"',
      default: '"image"',
      description: "素材类型",
      figmaProp: "type",
    },
    { name: "src / poster / alt", type: "string", description: "素材地址 / 视频封面 / 替代文本" },
    { name: "label", type: "ReactNode", description: "左上角序号角标，如 Image 1" },
    { name: "duration", type: "number", description: "视频 / 音频总时长（秒）；视频不传时读取元数据", figmaProp: "DurationBadge" },
    { name: "waveform", type: "number[]", description: "音频波形峰值（0–1），不传时用示意波形" },
    {
      name: "platform",
      type: '"web" | "mobile"',
      default: '"web"',
      description: "web 144px 悬停显示按钮（xs 28）；mobile 113px 只常显 ×（sm 32）",
      figmaProp: "platform",
    },
    {
      name: "onRemove",
      type: "() => void",
      description: "删除（传入才显示右上角 ×）",
      figmaProp: "State=hover",
    },
    {
      name: "onReplace / accept",
      type: "(file: File) => void / string[]",
      description: "web 替换：打开系统文件选择，选中后回调（传入才显示）",
      figmaProp: "State=hover",
    },
    { name: "playLabel / pauseLabel", type: "string", default: '"Play" / "Pause"', description: "音频播放 / 暂停按钮的读屏名称", figmaProp: "state=playing" },
    { name: "onEdit", type: "() => void", description: "web 编辑（图片 / 视频，传入才显示）", figmaProp: "State=hover" },
    { name: "onPreview", type: "() => void", description: "点格子（按钮以外）时调用，通常打开 UploadPreview；web 的音频不触发" },
  ],
  examples: [
    {
      title: "web",
      code: '<UploadMedia src={url} label="Image 1" onRemove={remove} onReplace={replace} onEdit={edit} onPreview={openPreview} />\n<UploadMedia type="audio" src={audioUrl} duration={5} label="Audio 1" onRemove={remove} onReplace={replace} />',
    },
    {
      title: "mobile",
      code: '<UploadMedia platform="mobile" type="video" src={videoUrl} poster={poster} label="Video 1" onRemove={remove} onPreview={openPreview} />',
    },
  ],
};
