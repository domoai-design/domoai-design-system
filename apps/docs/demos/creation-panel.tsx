"use client";

/**
 * CreationPanel 文档示例：15 种生成功能（Figma CreationPanel 1919:3142 的 type × state）。
 * 每种功能写成一份 spec，同一份 spec 同时生成预览（render）和示例代码（code），保证两边一致。
 * 视觉比对页（app/visual/[slug]/cells/creation-panel.tsx）也直接用这里的 CreationPanelPreset。
 */

import {
  AdjustLineIcon,
  CharacterToVideoLineIcon,
  ClipboardLineIcon,
  DownSmallLineIcon,
  DurationLineIcon,
  FramesToVideoLineIcon,
  HelpFillIcon,
  ImageEditingLineIcon,
  ImageToVideoLineIcon,
  MoreFramesLineIcon,
  OptimizeLineIcon,
  PlusLineIcon,
  ProfileLineIcon,
  RadioAutoLineIcon,
  ReferenceToVideoLineIcon,
  Resolution720pLineIcon,
  StyleFillIcon,
  TalkingAvatarLineIcon,
  TextToImageFillIcon,
  TextToSpeechFillIcon,
  TextToVideoFillIcon,
  Upscale4kLineIcon,
  UpscaleLineIcon,
  VideoToVideoLineIcon,
  VolumeLineIcon,
} from "@domoai/icons";
import {
  Button,
  CreationPanel,
  CreationPanelFrames,
  CreationPanelGroup,
  CreationPanelHeader,
  CreationPanelHelpButton,
  CreationPanelItem,
  CreationPanelClearButton,
  CreationPanelExpandButton,
  CreationPanelParams,
  CreationPanelSwapButton,
  CreationPanelSplit,
  CreationPanelTip,
  CreationFooterMobile,
  CreationFunctionItem,
  CreationFunctionMenu,
  CreationModelMenu,
  CreationModelRow,
  CreationParamsDrawer,
  ModelMenuItem,
  CreationSettingsPopover,
  CreationSettingsSection,
  CreationTutorialPopover,
  Dropdown,
  Popover,
  PromptModal,
  SelectionGroup,
  Shot,
  Switch,
  Tag,
  TextArea,
  TextAreaAction,
  TextAreaRemoveButton,
  Upload,
  UploadPreview,
  remapMentions,
  type UploadFile,
  type UploadMediaKind,
  GenerateButton,
  MentionButton,
  MentionTextArea,
  type MentionReference,
} from "@domoai/ui";
import { useState, type ReactNode } from "react";
import { withBase } from "../lib/base-path";
import { Playground } from "../site/playground";
import { MODEL_MENUS, modelDataCode, modelProps, PROMPT_LIMITS, type ModelMenuKey } from "./creation-model-data";
import { capsuleParams, IMAGE_FUNCTIONS, MobileParamsContent, partsExamples, RATIOS, TogglesContent, VIDEO_FUNCTIONS, type MobileParams } from "./creation-panel-parts";
import type { ComponentDocs } from "./types";

const IMG = withBase("/visual/upload-sample-image.jpg");
const POSTER = withBase("/visual/upload-sample-video-poster.jpg");
const POSTER_2 = withBase("/visual/upload-sample-video-poster-2.jpg");
const STYLE_THUMB = withBase("/visual/creation-panel/style-anime.jpg");
const TUTORIAL_IMAGE = withBase("/visual/creation-panel/tutorial-image-editing.jpg");

/* ── 风格行（视频转视频、文生图的 Style Model 行，CreationPanelItem） ───────────── */

interface Model {
  title: string;
  description: string;
  isNew?: boolean;
  /** 预览用的缩略图 / Logo */
  thumb: ReactNode | string;
  /** 示例代码里的 thumbnail 写法 */
  thumbCode: string;
  /** 描述前的图标（风格模型用 StyleFill） */
  styleModel?: boolean;
}

const MODELS = {
  japaneseAnime: { title: "Japanese anime", description: "V6 Model", isNew: true, thumb: STYLE_THUMB, thumbCode: "styleThumbnailUrl", styleModel: true },
  animeS1: { title: "Anime S1", description: "V2 Model", thumb: STYLE_THUMB, thumbCode: "styleThumbnailUrl", styleModel: true },
} satisfies Record<string, Model>;
type ModelKey = keyof typeof MODELS;

/* ── 参数摘要 ─────────────────────────────────────────────────────────── */

const PARAM_ICONS = {
  auto: { node: <RadioAutoLineIcon />, code: "<RadioAutoLineIcon />" },
  duration: { node: <DurationLineIcon />, code: "<DurationLineIcon />" },
  p720: { node: <Resolution720pLineIcon />, code: "<Resolution720pLineIcon />" },
  k4: { node: <Upscale4kLineIcon />, code: "<Upscale4kLineIcon />" },
};
type Param = [keyof typeof PARAM_ICONS, string];

/* ── spec ─────────────────────────────────────────────────────────────── */

type State = "default" | "filled";
type Platform = "web" | "mobile";

interface UploadSpec {
  media: UploadMediaKind;
  title?: string;
  /** 标题下的限制说明 */
  description?: string;
  /** 手机端标题（不传时用组件默认的「Add + 素材名」） */
  mobileTitle?: string;
  height?: number;
  aspectRatio?: string;
  /** 最多上传几个（跟所选模型走；全能参考 Seedance 2.5 Flash 是 20） */
  maxFiles?: number;
  addLabel?: string;
  assets?: boolean;
  tutorial?: boolean;
  /** filled 状态的文件 */
  filled?: UploadFile[];
}

type Block =
  /** 风格行（不是模型菜单） */
  | { kind: "model"; model: ModelKey }
  /** 模型行 + 模型菜单（CreationModelRow + CreationModelMenu） */
  | { kind: "modelMenu"; menu: ModelMenuKey; selected: string }
  | { kind: "upload"; upload: UploadSpec }
  /** 并排的独立上传区（各自圆角，间距 8） */
  | { kind: "uploadRow"; uploads: UploadSpec[] }
  /** 首尾帧 / 多帧：上传区 + Multi-Frame Mode 开关行拼成一张卡片 */
  | { kind: "frames"; uploads: UploadSpec[]; multi?: boolean }
  | PromptBlock
  | { kind: "selection"; label: string; options: string[]; value: string }
  | { kind: "item"; icon: "style" | "voice"; title: string }
  | { kind: "tip"; text: string }
  | { kind: "tts" }
  | { kind: "imageEdit"; upload: UploadSpec };

interface PromptBlock {
  kind: "prompt";
  title?: string;
  placeholder: string;
  required?: boolean;
  tutorial?: boolean;
  optimize?: boolean;
  templates?: boolean;
  /** 所选模型能放多张图：用 MentionTextArea + @ 按钮 */
  mention?: boolean;
  /** 显示 ↻（清空面板里的素材和文字） */
  clear?: boolean;
  /** 字数上限；所选模型有自己的上限时用模型的（PROMPT_LIMITS） */
  maxLength: number;
  filledValue?: string;
  mobileFilledValue?: string;
}

interface PanelSpec {
  id: string;
  label: string;
  header: { icon: ReactNode; iconCode: string; title: string };
  blocks: Block[];
  /** 无参数的功能只有 Generate */
  params?: Param[];
  /** 不传素材也能生成（全能参考可以只写提示词，图片编辑可以凭空生成） */
  uploadsOptional?: boolean;
  /** 填好后按钮上的积分 */
  cost?: number;
}

const img = (n: number): UploadFile => ({ id: `i${n}`, type: "image", url: IMG, label: `Image ${n}` });
// 多图示例（与 Figma 同一组素材）：r2v-1 … r2v-8，第 6 张是 IMG
const sampleUrl = (k: number) => (k === 6 ? IMG : withBase(`/visual/upload-sample-r2v-${k}.jpg`));
const sampleImages = (keys: number[]): UploadFile[] => keys.map((k, i) => ({ id: `i${i + 1}`, type: "image", url: sampleUrl(k) }));
const FRAMES: UploadFile[] = [1, 2, 3, 4, 5].map(img);
const DESCRIBE_VIDEO = "Describe the video you want. Clear details make the result better.";
const DESCRIBE_AVATAR = "Describe the avatar’s actions or expressions (not the spoken script), e.g., smile, wave, nod.";
const ROBOT = "A robot dancing in neon lights.";

export const PANELS: PanelSpec[] = [
  {
    id: "omni-reference",
    label: "Omni Reference",
    header: { icon: <ReferenceToVideoLineIcon />, iconCode: "<ReferenceToVideoLineIcon />", title: "Omni Reference" },
    blocks: [
      { kind: "modelMenu", menu: "omni", selected: "Seedance 2.5 Flash" },
      {
        kind: "upload",
        upload: {
          media: "r2v",
          maxFiles: 20,
          assets: true,
          tutorial: true,
          filled: [...sampleImages([1, 2, 4, 3]), { id: "v1", type: "video", poster: POSTER, duration: 5 }, { id: "a1", type: "audio", duration: 5 }],
        },
      },
      {
        kind: "prompt",
        mention: true,
        clear: true,
        maxLength: 15000,
        placeholder: "Upload images, videos or audio to freely combine characters, scenes, actions and music. e.g. @Image1 as the starting frame, @Video2 for motion, @Audio3 as the soundtrack",
        filledValue: `${ROBOT} @Image1 ${ROBOT} @Video1 ${ROBOT}`,
        mobileFilledValue: `${ROBOT} @Image1\nFollow @Video1 for the moves.`,
      },
    ],
    uploadsOptional: true,
    params: [["auto", "Auto"], ["duration", "30s"], ["p720", "720P"]],
  },
  {
    id: "image-to-video",
    label: "Image to Video",
    header: { icon: <ImageToVideoLineIcon />, iconCode: "<ImageToVideoLineIcon />", title: "Image to Video" },
    blocks: [
      { kind: "modelMenu", menu: "i2v", selected: "DomoAI 2.6" },
      { kind: "upload", upload: { media: "image", title: "Click / Paste / Drop Image (Max 9)", mobileTitle: "Add Images (Max 9)", assets: true, tutorial: true, filled: [{ id: "i1", type: "image", url: IMG }] } },
      { kind: "prompt", placeholder: DESCRIBE_VIDEO, templates: true, mention: true, maxLength: 7000, filledValue: ROBOT },
    ],
    params: [["auto", "Auto"], ["duration", "5s"], ["p720", "720P"]],
  },
  {
    id: "i2v-seedance",
    label: "Image to Video（Seedance）",
    header: { icon: <ImageToVideoLineIcon />, iconCode: "<ImageToVideoLineIcon />", title: "Image to Video" },
    blocks: [
      { kind: "modelMenu", menu: "i2v", selected: "Seedance 2.0 Fast" },
      { kind: "upload", upload: { media: "image", title: "Click / Paste / Drop Image (Max 9)", mobileTitle: "Add Images (Max 9)", maxFiles: 9, addLabel: "Add Image", assets: true, tutorial: true, filled: sampleImages([1, 2, 3, 5, 6, 7, 8]) } },
      { kind: "prompt", placeholder: DESCRIBE_VIDEO, mention: true, maxLength: 4000, filledValue: ROBOT },
    ],
    params: [["auto", "Auto"], ["duration", "5s"], ["p720", "720P"]],
  },
  {
    id: "character-to-video",
    label: "Character to Video",
    header: { icon: <CharacterToVideoLineIcon />, iconCode: "<CharacterToVideoLineIcon />", title: "Character to Video" },
    blocks: [
      { kind: "modelMenu", menu: "character", selected: "Kling 4.0" },
      {
        kind: "uploadRow",
        uploads: [
          { media: "video", title: "Click / Paste / Drop\nReference Video", description: "(3–30s)", mobileTitle: "Add Reference Video", aspectRatio: "1 / 1", assets: true, tutorial: true, filled: [{ id: "v", type: "video", poster: POSTER_2, duration: 5 }] },
          { media: "image", title: "Click / Paste / Drop\nCharacter Image", description: "(Up to 10 images)", mobileTitle: "Add Character Image", aspectRatio: "1 / 1", assets: true, tutorial: true, filled: [{ id: "i", type: "image", url: IMG }] },
        ],
      },
      { kind: "prompt", placeholder: DESCRIBE_VIDEO, mention: true, maxLength: 8000, filledValue: ROBOT },
      { kind: "selection", label: "Character type", options: ["Human", "Animal"], value: "Human" },
    ],
    params: [["auto", "Auto"], ["duration", "5s"], ["p720", "720P"]],
  },
  {
    id: "frames-to-video",
    label: "Frames to Video",
    header: { icon: <FramesToVideoLineIcon />, iconCode: "<FramesToVideoLineIcon />", title: "Frames to Video" },
    blocks: [
      { kind: "modelMenu", menu: "frames", selected: "Seedance 2.5 Flash" },
      {
        kind: "frames",
        uploads: [
          { media: "image", title: "Start Frame", mobileTitle: "Start Frame", assets: true, tutorial: true, filled: [{ id: "s", type: "image", url: IMG }] },
          { media: "image", title: "End Frame", mobileTitle: "End Frame", assets: true, tutorial: true, filled: [{ id: "e", type: "image", url: withBase("/visual/upload-sample-r2v-2.jpg") }] },
        ],
      },
      { kind: "prompt", placeholder: "Describe the action or smooth transition between these two frames.", maxLength: 15000, filledValue: ROBOT },
    ],
    params: [["auto", "Auto"], ["duration", "5s"], ["p720", "720P"]],
  },
  {
    id: "multi-frame",
    label: "Frames to Video（Multi-frame Mode）",
    header: { icon: <FramesToVideoLineIcon />, iconCode: "<FramesToVideoLineIcon />", title: "Frames to Video" },
    blocks: [
      { kind: "modelMenu", menu: "frames", selected: "DomoAI 2.4.1" },
      { kind: "frames", multi: true, uploads: [{ media: "image", title: "Add Multiple Frames (Max 8)", mobileTitle: "Add Multiple Frames (Max 8)", maxFiles: 8, filled: FRAMES }] },
    ],
    params: [["auto", "Auto"], ["duration", "5s"], ["p720", "720P"]],
  },
  {
    id: "video-to-video",
    label: "Video to Video",
    header: { icon: <VideoToVideoLineIcon />, iconCode: "<VideoToVideoLineIcon />", title: "Video to Video" },
    blocks: [
      { kind: "model", model: "japaneseAnime" },
      { kind: "upload", upload: { media: "video", assets: true, tutorial: true, filled: [{ id: "v", type: "video", poster: POSTER_2, duration: 5 }] } },
      { kind: "prompt", placeholder: DESCRIBE_VIDEO, maxLength: 1000, filledValue: ROBOT },
    ],
    params: [["auto", "Auto"], ["duration", "3s"]],
  },
  {
    id: "text-to-video",
    label: "Text to Video",
    header: { icon: <TextToVideoFillIcon />, iconCode: "<TextToVideoFillIcon />", title: "Text to Video" },
    blocks: [
      { kind: "modelMenu", menu: "t2v", selected: "Seedance 2.0 Fast" },
      { kind: "prompt", placeholder: DESCRIBE_VIDEO, required: true, tutorial: true, optimize: true, maxLength: 4000, filledValue: ROBOT },
      { kind: "item", icon: "style", title: "Style Model" },
    ],
    params: [["auto", "Auto"], ["duration", "5s"], ["p720", "720P"]],
  },
  {
    id: "talking-avatar",
    label: "Talking Avatar",
    header: { icon: <TalkingAvatarLineIcon />, iconCode: "<TalkingAvatarLineIcon />", title: "Talking Avatar" },
    blocks: [
      { kind: "modelMenu", menu: "avatar", selected: "DomoAI Avatar V3" },
      {
        kind: "uploadRow",
        uploads: [
          { media: "image", title: "Click / Paste / Drop\nImages or Video", mobileTitle: "Add Image or Video", aspectRatio: "1 / 1", assets: true, tutorial: true, filled: [{ id: "i", type: "image", url: IMG }] },
          { media: "audio", title: "Click / Paste / Drop\nAudio", aspectRatio: "1 / 1", tutorial: true, filled: [{ id: "a", type: "audio", duration: 3 }] },
        ],
      },
      { kind: "prompt", placeholder: DESCRIBE_AVATAR, maxLength: 1000, filledValue: "Smile and wave at the camera." },
    ],
    params: [["auto", "Auto"], ["duration", "5s"]],
  },
  {
    id: "text-to-speech",
    label: "Text to Speech",
    header: { icon: <TextToSpeechFillIcon />, iconCode: "<TextToSpeechFillIcon />", title: "Text to Speech" },
    blocks: [
      { kind: "selection", label: "Speakers", options: ["Single", "Multi"], value: "Single" },
      { kind: "item", icon: "voice", title: "Choose a voice" },
      { kind: "prompt", title: "Text Script", placeholder: "Type here... Highlight text or type tags like [Cheerful] to add emotion.", required: true, tutorial: true, maxLength: 4000, filledValue: "Welcome to DomoAI. Turn your ideas into videos in seconds." },
    ],
    cost: 2,
  },
  {
    id: "tts-multi",
    label: "Text to Speech（Multi）",
    header: { icon: <TextToSpeechFillIcon />, iconCode: "<TextToSpeechFillIcon />", title: "Text to Speech" },
    blocks: [{ kind: "selection", label: "Speakers", options: ["Single", "Multi"], value: "Multi" }, { kind: "tts" }],
    cost: 2,
  },
  {
    id: "video-upscale",
    label: "Video Upscale",
    header: { icon: <UpscaleLineIcon />, iconCode: "<UpscaleLineIcon />", title: "Video Upscale" },
    blocks: [
      { kind: "modelMenu", menu: "videoUpscale", selected: "DomoAI Upscaler V2" },
      { kind: "upload", upload: { media: "video", assets: true, filled: [{ id: "v", type: "video", poster: POSTER_2, duration: 5 }] } },
      { kind: "selection", label: "Duration", options: ["3s", "5s", "10s", "20s", "30s", "60s"], value: "60s" },
      { kind: "selection", label: "Resolution", options: ["1080P", "2K", "4K"], value: "1080P" },
      { kind: "tip", text: "Video Upscale V2 limited to 30fps." },
      { kind: "tip", text: "Upscaler V1 has been upgraded to V2 for better quality." },
    ],
  },
  {
    id: "text-to-image",
    label: "Text to Image",
    header: { icon: <TextToImageFillIcon />, iconCode: "<TextToImageFillIcon />", title: "Text to Image" },
    blocks: [
      { kind: "model", model: "animeS1" },
      { kind: "prompt", placeholder: DESCRIBE_VIDEO, required: true, tutorial: true, optimize: true, maxLength: 1000, filledValue: ROBOT },
    ],
    params: [["auto", "Auto"]],
    cost: 10,
  },
  {
    id: "image-editing",
    label: "Image Editing",
    header: { icon: <ImageEditingLineIcon />, iconCode: "<ImageEditingLineIcon />", title: "Image Editing" },
    blocks: [
      { kind: "modelMenu", menu: "imageEdit", selected: "GPT Image 2.6 Sunburst" },
      { kind: "imageEdit", upload: { media: "image", title: "Add Images", maxFiles: 16, assets: true, filled: sampleImages([1, 2, 4, 3]) } },
      { kind: "prompt", required: true, mention: true, maxLength: 32000, filledValue: "Change the background to a sunny beach.", placeholder: "Tell me how to edit or what to create. I can precisely modify details or generate a brand-new image based on your prompt." },
    ],
    params: [["auto", "Auto"], ["k4", "4K"]],
    uploadsOptional: true,
    cost: 10,
  },
  {
    id: "image-upscale",
    label: "Image Upscale",
    header: { icon: <UpscaleLineIcon />, iconCode: "<UpscaleLineIcon />", title: "Image Upscale" },
    blocks: [
      { kind: "modelMenu", menu: "imageUpscale", selected: "DomoAI Upscaler V2" },
      { kind: "upload", upload: { media: "image", assets: true, filled: [{ id: "i", type: "image", url: IMG }] } },
      { kind: "selection", label: "Resolution", options: ["2K", "4K", "6K"], value: "2K" },
      { kind: "tip", text: "Upscaler V1 has been upgraded to V2 for better quality." },
    ],
    cost: 10,
  },
];

const noop = () => {};

/* ── 教程浮窗（Figma 生成页教程物料 8478:38031；Omni Reference 见 Web UI A018 12428:177999） ─────────── */

type TutorialKey = "omni" | "i2v" | "t2v" | "avatar" | "audio" | "v2v" | "tts" | "frames-start" | "frames-end" | "multi-frame";
const FRAMES_TIPS = [
  "Step 1: Upload your starting First Frame.",
  "Step 2: Upload your ending Last Frame.",
  "The DomoAI automatically generates a seamless, cinematic transition between them. Enjoy your stunning video output!",
];
/** 文案照抄 Figma；配图是 Figma 里演示视频 / 图片的画面 */
const TUTORIALS: Record<TutorialKey, { title: string; tips: string[]; excluded?: string[] }> = {
  omni: {
    title: "Omni Reference Guide",
    tips: [
      "Add up to 30 images, 10 videos, and 10 audio files.",
      "Generate videos from text, combine images, video clips, and audio, or create a video from audio alone. Each video or audio reference can be 2–30 seconds long, with a combined duration of up to 30 seconds.",
      "Use timestamps in your prompt to control when actions and scene transitions happen.",
      "Edit complex videos more accurately. Match a reference voice, use multiple people as references, and create smoother, more vivid videos.",
      "Omni Reference intelligently analyzes your references and understands your prompt to generate the video you envision with greater precision.",
    ],
  },
  i2v: { title: "Image to Video Guide", tips: ["Upload one image and describe the video you want with prompt."] },
  t2v: {
    title: "Text to Video Guide",
    tips: ["To ensure better results, you prompt should be more detailed.", "If you have trouble finding inspirations, try AI Prompt optimization!"],
  },
  avatar: {
    title: "Upload Guide for Talking Avatar",
    tips: [
      "Upload a photo or video with a clear, visible face.",
      "Upload or record audio, or generate with Text to Speech",
      "Describe the avatar’s actions or expressions (not the spoken script), e.g., smile, wave, nod.",
      "Generate your talking avatar in seconds.",
    ],
  },
  audio: {
    title: "Audio Upload Guide",
    tips: [
      "To ensure better results, please upload audio with no background noise and contains only one speaker.",
      "Please upload audio of the same length as the video or longer.",
    ],
  },
  v2v: { title: "Video Upload Guide", tips: ["Your video should have a clear subject.", "The subject should not be too close or too far away from the camera."] },
  tts: {
    title: "Text to Speech Guide",
    tips: [
      "Pick a voice and upload your script to generate speech.",
      "Highlight text to change the emotional tone of any segment (not supported for custom voices).",
      "Insert tags like [happy] to set emotions. Use [ ] to end  or reset.",
    ],
  },
  "frames-start": { title: "Upload Guide for Frames to Video", tips: FRAMES_TIPS },
  "frames-end": { title: "Upload Guide for Frames to Video", tips: FRAMES_TIPS },
  "multi-frame": {
    title: "Multi-Frame Mode Guide",
    tips: [
      "Upload 2 to 8 keyframe images to create a seamless, one-shot visual effect.",
      "Freely set the per-frame duration (1–8s) to control rhythm and better match story beats.",
      "Add camera-movement prompts to ensure smooth, natural transitions and visual coherence.",
      "Ideal for diverse scenarios like product showcases, spatial walkthroughs, storytelling, and anime dance. Perfect for achieving a seamless \"one-shot\" effect with cinematic transitions and consistent pacing.",
    ],
    excluded: ["Multi-Frame Mode is not available for Seedance."],
  },
};
const tutorialImage = (k: TutorialKey) => withBase(`/visual/creation-panel/tutorial-${k}.jpg`);

/** 面板里每个 Tutorial 入口（「面板 id/位置」）打开哪一份教程；Figma 没有设计的入口（Character to Video、Text to Image）不打开 */
const TUTORIAL_OF: Record<string, TutorialKey> = {
  "omni-reference/upload": "omni",
  "image-to-video/upload": "i2v",
  "i2v-seedance/upload": "i2v",
  "frames-to-video/frame-0": "frames-start",
  "frames-to-video/frame-1": "frames-end",
  "frames-to-video/multi-frame": "multi-frame",
  "multi-frame/multi-frame": "multi-frame",
  "video-to-video/upload": "v2v",
  "talking-avatar/upload-0": "avatar",
  "talking-avatar/upload-1": "audio",
  "text-to-video/prompt": "t2v",
  "text-to-speech/prompt": "tts",
};
/** 按入口位置拿到「打开教程」的回调（参数是点击事件，用 e.target 定位浮窗）；没有对应教程时返回 undefined */
type TutorialOpener = (slot: string) => ((e: { target: Element }) => void) | undefined;

/* ── 面板的输入（素材、提示词、模型）：一份状态，上传区、提示词框、提示词弹窗、Generate 共用 ───────────── */

interface PanelInputs {
  text: string;
  /** 每个上传区的文件；key 同教程入口的位置（upload / upload-0 / frame-1 …） */
  files: Record<string, UploadFile[]>;
  /** 所选模型（没有模型菜单的功能为空） */
  model?: string;
}

/** 一个 Block 里的上传区：[位置, 配置] */
function uploadSlots(b: Block): [slot: string, upload: UploadSpec][] {
  if (b.kind === "upload" || b.kind === "imageEdit") return [["upload", b.upload]];
  if (b.kind === "uploadRow") return b.uploads.map((u, i) => [`upload-${i}`, u]);
  if (b.kind === "frames") return b.uploads.map((u, i) => [`frame-${i}`, u]);
  return [];
}

function initialInputs(spec: PanelSpec, state: State, platform: Platform, files?: UploadFile[]): PanelInputs {
  const filled = state === "filled";
  const out: PanelInputs = { text: "", files: {} };
  for (const b of spec.blocks) {
    if (b.kind === "modelMenu") out.model = b.selected;
    if (b.kind === "prompt" && filled) out.text = (platform === "mobile" ? b.mobileFilledValue : undefined) ?? b.filledValue ?? "";
    for (const [slot, u] of uploadSlots(b)) out.files[slot] = filled ? (u.filled ?? []) : [];
  }
  if (files) out.files.upload = files;
  return out;
}

interface PanelContext {
  state: State;
  platform: Platform;
  inputs: PanelInputs;
  setInputs: (update: (prev: PanelInputs) => PanelInputs) => void;
  openTutorial?: TutorialOpener;
}

/** 改素材（增删、替换、换顺序）：提示词里的 @ 引用跟着素材走，不会因为重新编号指到别的素材 */
const setFiles = (ctx: PanelContext, slot: string, files: UploadFile[]) =>
  ctx.setInputs((p) => {
    const next = { ...p, files: { ...p.files, [slot]: files } };
    return { ...next, text: remapMentions(p.text, toReferences(allFiles(p)), toReferences(allFiles(next))) };
  });
const allFiles = (inputs: PanelInputs) => Object.values(inputs.files).flat();
const hasInputs = (inputs: PanelInputs) => inputs.text !== "" || allFiles(inputs).length > 0;
const promptLimit = (b: PromptBlock, inputs: PanelInputs) => (inputs.model ? PROMPT_LIMITS[inputs.model] : undefined) ?? b.maxLength;

/** 能不能点 Generate：素材齐了、必填的提示词写了、字数没超 */
function canGenerate(spec: PanelSpec, state: State, inputs: PanelInputs): boolean {
  const prompt = spec.blocks.find((b) => b.kind === "prompt");
  if (prompt && inputs.text.length > promptLimit(prompt, inputs)) return false;
  // 配音：示例里的音色只在 filled 状态选好
  if (spec.blocks.some((b) => b.kind === "tts" || (b.kind === "item" && b.icon === "voice")) && state !== "filled") return false;
  if (prompt?.required && inputs.text.trim() === "") return false;
  return spec.uploadsOptional ? hasInputs(inputs) : Object.values(inputs.files).every((f) => f.length > 0);
}

/* ── render ───────────────────────────────────────────────────────────── */

function NewTag() {
  return (
    <Tag size="xs" variant="soft" color="accent">
      NEW
    </Tag>
  );
}

/** 手机端上传区的高度（Figma 351×172；并排时 1:1） */
const MOBILE_UPLOAD_HEIGHT = 172;

const renderUpload = (u: UploadSpec, slot: string, ctx: PanelContext) => <PanelUpload spec={u} slot={slot} ctx={ctx} />;

function PanelUpload({ spec: u, slot, ctx }: { spec: UploadSpec; slot: string; ctx: PanelContext }) {
  const mobile = ctx.platform === "mobile";
  const files = ctx.inputs.files[slot] ?? [];
  // 点素材打开全屏预览；手机端的替换、删除在预览里
  const [preview, setPreview] = useState<UploadFile | null>(null);
  return (
    <>
      <Upload
        media={u.media}
        size={mobile ? "mobile" : "desktop"}
        fit={mobile ? "contain" : undefined}
        title={mobile ? u.mobileTitle : u.title}
        description={u.description}
        height={u.aspectRatio ? undefined : mobile ? (u.height ? 113 : MOBILE_UPLOAD_HEIGHT) : u.height}
        aspectRatio={u.aspectRatio}
        maxFiles={u.maxFiles}
        addLabel={mobile ? undefined : u.addLabel}
        files={files}
        onFilesChange={(next) => setFiles(ctx, slot, next)}
        onChooseFromAssets={u.assets ? noop : undefined}
        onTutorialPress={u.tutorial ? (ctx.openTutorial?.(slot) ?? noop) : undefined}
        onEdit={noop}
        onPreview={setPreview}
      />
      <UploadPreview
        platform={mobile ? "mobile" : "web"}
        file={preview}
        isOpen={preview != null}
        onOpenChange={(open) => {
          if (!open) setPreview(null);
        }}
        onReplace={(next, prev) => setFiles(ctx, slot, files.map((f) => (f.id === prev.id ? next : f)))}
        onEdit={noop}
        onDelete={(f) => setFiles(ctx, slot, files.filter((x) => x.id !== f.id))}
      />
    </>
  );
}

function MultiFrameRow({ on, onHelp }: { on: boolean; onHelp?: (e: { target: Element }) => void }) {
  return (
    <CreationPanelItem
      appearance="attached"
      icon={<MoreFramesLineIcon />}
      title="Multi-Frame Mode"
      titleIcon={
        onHelp ? (
          <CreationPanelHelpButton aria-label="Multi-Frame Mode guide" onPress={onHelp} />
        ) : (
          <HelpFillIcon />
        )
      }
      endContent={<Switch size="sm" aria-label="Multi-Frame Mode" defaultSelected={on} />}
    />
  );
}

/** 模型行 + 模型菜单：选中的模型同步到行上（Figma 1.1.2，规则见 CreationModelMenu）；切模型直接切，已输入的内容保留 */
function ModelSelect({ menu, ctx }: { menu: ModelMenuKey; ctx: PanelContext }) {
  const list = MODEL_MENUS[menu];
  const current = list.find((x) => x.name === ctx.inputs.model) ?? list[0]!;
  return (
    <Dropdown>
      <CreationModelRow {...modelProps(current)} />
      <CreationModelMenu
        aria-label="Model"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={[current.name]}
        onSelectionChange={(k) => {
          const next = [...k][0];
          if (next != null) ctx.setInputs((p) => ({ ...p, model: String(next) }));
        }}
      >
        {list.map((x) => (
          <ModelMenuItem key={x.name} id={x.name} {...modelProps(x)} />
        ))}
      </CreationModelMenu>
    </Dropdown>
  );
}

/**
 * 提示词框 + 提示词弹窗（Figma「提示词区」注释）：两处共用同一个 value。
 * - @ 按钮：所选模型能放多张图、并且已经传了素材时才有（没有素材时 MentionButton 自动不显示）；↻ 面板有内容后才显示；放大按钮有文字后才显示，点击打开 PromptModal。
 */
function PromptBox({ block: b, ctx }: { block: PromptBlock; ctx: PanelContext }) {
  const [isOpen, setOpen] = useState(false);
  const { inputs } = ctx;
  const setText = (text: string) => ctx.setInputs((p) => ({ ...p, text }));
  const clearAll = b.clear && hasInputs(inputs) ? () => ctx.setInputs((p) => ({ ...p, text: "", files: Object.fromEntries(Object.keys(p.files).map((k) => [k, []])) })) : undefined;
  const references = b.mention ? toReferences(allFiles(inputs)) : undefined;
  const field = {
    title: b.title ?? "Prompt",
    height: "fill",
    isRequired: b.required,
    value: inputs.text,
    onChange: setText,
    placeholder: b.placeholder,
    maxLength: promptLimit(b, inputs),
    headerEnd: b.tutorial ? (
      <TextAreaAction icon={<HelpFillIcon />} onPress={ctx.openTutorial?.("prompt") ?? noop}>
        Tutorial
      </TextAreaAction>
    ) : undefined,
    footerEnd: inputs.text ? <CreationPanelExpandButton onPress={() => setOpen(true)} /> : undefined,
  } as const;
  const box = references ? (
    <MentionTextArea
      {...field}
      references={references}
      footer={
        <>
          <MentionButton />
          {clearAll ? <CreationPanelClearButton onPress={clearAll} /> : null}
        </>
      }
    />
  ) : (
    <TextArea
      {...field}
      footer={
        b.optimize ? (
          <Button variant="outline" size="xs" isDisabled={!inputs.text} startIcon={<OptimizeLineIcon className={inputs.text ? undefined : "text-foreground-muted"} />}>
            AI optimize
          </Button>
        ) : undefined
      }
    />
  );
  return (
    <>
      {b.templates ? (
        <CreationPanelGroup className="min-h-0 flex-1">
          {box}
          <CreationPanelItem appearance="footer" icon={<StyleFillIcon />} title="Templates" onPress={noop} />
        </CreationPanelGroup>
      ) : (
        box
      )}
      <PromptModal
        isOpen={isOpen}
        onOpenChange={setOpen}
        title={field.title}
        value={inputs.text}
        onChange={setText}
        references={references}
        placeholder={b.placeholder}
        maxLength={field.maxLength}
        onClear={clearAll}
        platform={ctx.platform === "mobile" ? "auto" : "web"}
      />
    </>
  );
}

const VOICE_AVATAR = { Alice: withBase("/visual/creation-panel/voice-alice.png"), Charlie: withBase("/visual/creation-panel/voice-charlie.png") };
const DIALOGS = [
  { speaker: "A", voice: "Alice", text: "Hi, have you tried DomoAI yet?" },
  { speaker: "B", voice: "Charlie", text: "Yes! I made my first video in seconds." },
] as const;

function renderBlock(b: Block, ctx: PanelContext, key: number): ReactNode {
  const filled = ctx.state === "filled";
  switch (b.kind) {
    case "model": {
      const m: Model = MODELS[b.model];
      return (
        <CreationPanelItem
          key={key}
          thumbnail={m.thumb}
          title={m.title}
          tag={m.isNew ? <NewTag /> : undefined}
          description={m.description}
          descriptionIcon={m.styleModel ? <StyleFillIcon /> : undefined}
          onPress={noop}
        />
      );
    }
    case "modelMenu":
      return <ModelSelect key={key} menu={b.menu} ctx={ctx} />;
    case "upload":
      return <div key={key}>{renderUpload(b.upload, "upload", ctx)}</div>;
    case "uploadRow":
      return (
        <div key={key} className="flex w-full gap-2">
          {uploadSlots(b).map(([slot, u]) => (
            <div key={slot} className="min-w-0 flex-1">
              {renderUpload(u, slot, ctx)}
            </div>
          ))}
        </div>
      );
    case "frames": {
      const slots = uploadSlots(b);
      const frames = ctx.inputs.files["frame-0"] ?? [];
      return (
        <CreationPanelGroup key={key}>
          {b.multi ? (
            frames.length > 0 ? (
              <CreationPanelFrames images={frames.map((f) => f.url ?? "")} onReset={() => setFiles(ctx, "frame-0", [])} />
            ) : (
              renderUpload(b.uploads[0]!, "frame-0", ctx)
            )
          ) : (
            <CreationPanelGroup.Row>
              {slots.map(([slot, u]) => (
                <div key={slot} className="min-w-0 flex-1">
                  {renderUpload(u, slot, ctx)}
                </div>
              ))}
              {slots.every(([slot]) => ctx.inputs.files[slot]?.length) ? (
                <CreationPanelSwapButton
                  onPress={() => ctx.setInputs((p) => ({ ...p, files: { "frame-0": p.files["frame-1"] ?? [], "frame-1": p.files["frame-0"] ?? [] } }))}
                />
              ) : null}
            </CreationPanelGroup.Row>
          )}
          <MultiFrameRow on={!!b.multi} onHelp={ctx.openTutorial?.("multi-frame")} />
        </CreationPanelGroup>
      );
    }
    case "prompt":
      return <PromptBox key={key} block={b} ctx={ctx} />;
    case "selection":
      return (
        <SelectionGroup
          key={key}
          type="selectableCard"
          aria-label={b.label}
          defaultValue={b.value}
          options={b.options.map((o) => ({ id: o, label: o }))}
        />
      );
    case "item":
      if (b.icon === "voice" && filled) return <CreationPanelItem key={key} avatar={VOICE_AVATAR.Alice} title="Alice" description="Female - Upbeat, Bright" onPress={noop} />;
      return (
        <CreationPanelItem
          key={key}
          icon={b.icon === "style" ? <StyleFillIcon /> : <VolumeLineIcon />}
          title={b.title}
          onPress={noop}
        />
      );
    case "tip":
      return <CreationPanelTip key={key}>{b.text}</CreationPanelTip>;
    case "tts":
      return (
        <div key={key} className="flex w-full flex-col gap-2">
          <div className="flex w-full gap-2">
            {DIALOGS.map(({ speaker, voice }) => (
              <div key={speaker} className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="px-1 typo-body-12-400 text-foreground-tertiary">Speaker {speaker}</span>
                {filled ? (
                  <CreationPanelItem avatar={VOICE_AVATAR[voice]} title={`Voice ${speaker}`} description={voice} onPress={noop} />
                ) : (
                  <CreationPanelItem icon={<VolumeLineIcon />} title={`Voice ${speaker}`} onPress={noop} />
                )}
              </div>
            ))}
          </div>
          {DIALOGS.map(({ speaker, text }, i) => (
            <TextArea
              key={speaker}
              variant="speech"
              aria-label={`Dialog ${i + 1}`}
              placeholder="Type here... Highlight text or type tags like [Cheerful] to add emotion."
              defaultValue={filled ? text : undefined}
              headerStart={
                <Button variant="outline" size="xs" startIcon={<ProfileLineIcon />} endIcon={<DownSmallLineIcon />}>
                  Speaker {filled ? speaker : "A"}
                </Button>
              }
              headerEnd={
                <TextAreaRemoveButton aria-label="Remove dialog" />
              }
            />
          ))}
          <div className="flex w-full gap-1">
            <Button variant="secondary" size="md" startIcon={<PlusLineIcon />} className="flex-1">
              Add Dialog
            </Button>
            <Button variant="secondary" size="md" isIconOnly aria-label="Paste script">
              <ClipboardLineIcon />
            </Button>
          </div>
        </div>
      );
    case "imageEdit":
      // 没有图：添加格 + 教程；有图后换成三列网格
      if (ctx.inputs.files.upload?.length) return <div key={key}>{renderUpload(b.upload, "upload", ctx)}</div>;
      return (
        <div key={key} className={ctx.platform === "mobile" ? "flex h-[113px] w-full gap-2" : "flex h-[143px] w-full gap-2"}>
          <div className={ctx.platform === "mobile" ? "w-[113px] shrink-0" : "w-[143px] shrink-0"}>{renderUpload({ ...b.upload, height: 143 }, "upload", ctx)}</div>
          <img src={TUTORIAL_IMAGE} alt="How to Use Image Editing" className="h-full min-w-0 flex-1 rounded-xl object-cover" />
        </div>
      );
  }
}

/**
 * 已上传素材 → 提示词里可 @ 引用的素材（Figma 命名规则：按类型各自编号 Image1 / Video1 / Audio1，上传中的不算）。
 * 文档站的示例素材没有视频 / 音频文件，悬停预览用示例文件代替。
 */
function toReferences(files: UploadFile[]): MentionReference[] {
  const count = { image: 0, video: 0, audio: 0 };
  return files
    .filter((f) => f.status !== "uploading")
    .map((f) => {
      const n = ++count[f.type];
      const name = f.type === "image" ? "Image" : f.type === "video" ? "Video" : "Audio";
      return {
        id: f.id,
        type: f.type,
        label: `${name}${n}`,
        thumbnail: f.type === "image" ? f.url : f.poster,
        src: f.url ?? (f.type === "video" ? SAMPLE_VIDEO : f.type === "audio" ? SAMPLE_AUDIO : undefined),
        duration: f.duration,
      };
    });
}
const SAMPLE_VIDEO = withBase("/visual/mention-sample-video.webm");
const SAMPLE_AUDIO = withBase("/visual/mention-sample-audio.mp3");

/** 上传区后面紧跟提示词时，两者放进 CreationPanelSplit（最多露出 3 行、高度可拖） */
const isSplit = (b: Block, next: Block | undefined): next is PromptBlock => next?.kind === "prompt" && (b.kind === "upload" || b.kind === "uploadRow" || b.kind === "frames" || b.kind === "imageEdit");

function renderBlocks(blocks: Block[], ctx: PanelContext): ReactNode[] {
  const out: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]!;
    const next = blocks[i + 1];
    if (isSplit(b, next)) {
      out.push(
        <CreationPanelSplit key={i} resizeHandle={ctx.platform === "mobile" ? "grip" : "auto"} top={renderBlock(b, ctx, i)} bottom={renderBlock(next, ctx, i + 1)} />,
      );
      i++;
      continue;
    }
    out.push(renderBlock(b, ctx, i));
  }
  return out;
}

/** 示例「素材多时」：12 张图（同 Web UI A018「拖拽交互」稿） */
const OVERFLOW_FILES: UploadFile[] = Array.from({ length: 12 }, (_, i) => ({
  id: `o${i + 1}`,
  type: "image",
  url: sampleUrl((i % 8) + 1),
}));

/** 示例里每种功能对应功能菜单的哪一项（同一功能的变体示例指向同一项） */
const FUNCTION_OF: Record<string, string> = { "i2v-seedance": "image-to-video", "multi-frame": "frames-to-video", "tts-multi": "text-to-speech" };

/** 参数浮层内容：按参数摘要里有的项生成分组（Figma 生成页 3.2.3：Ratio + Duration） */
function ParamsContent({ params }: { params: Param[] }) {
  const kinds = new Set(params.map(([k]) => k));
  const duration = params.find(([k]) => k === "duration")?.[1];
  const durations = duration === "30s" ? ["5s", "10s", "15s", "30s"] : duration === "3s" ? ["3s", "5s", "10s"] : ["5s", "10s"];
  return (
    <>
      {kinds.has("auto") ? (
        <CreationSettingsSection label="Ratio">
          <SelectionGroup type="selectableCard" aria-label="Ratio" defaultValue="auto" options={RATIOS} />
        </CreationSettingsSection>
      ) : null}
      {duration ? (
        <CreationSettingsSection label="Duration">
          <SelectionGroup type="selectableCard" aria-label="Duration" defaultValue={duration} options={durations.map((d) => ({ id: d, label: d }))} />
        </CreationSettingsSection>
      ) : null}
      {kinds.has("k4") ? (
        <CreationSettingsSection label="Resolution">
          <SelectionGroup type="selectableCard" aria-label="Resolution" defaultValue="4K" options={["1K", "2K", "4K"].map((d) => ({ id: d, label: d }))} />
        </CreationSettingsSection>
      ) : null}
    </>
  );
}

/** 手机端底栏：参数胶囊 + Generate，点胶囊打开参数抽屉 */
function MobileFooter({ params = [], filled, generate }: { params?: Param[]; filled: boolean; generate: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const of = (k: Param[0]) => params.find(([kind]) => kind === k)?.[1] ?? "";
  // 比例为 Auto 时胶囊里不显示；filled 示例选了 16:9
  const [value, setValue] = useState<MobileParams>({ ratio: params.length && filled ? "16:9" : "auto", duration: of("duration"), resolution: of("p720") || of("k4") });
  return (
    <>
      <CreationFooterMobile params={params.length ? capsuleParams(value).filter((p) => p.value) : []} onParamsPress={() => setOpen(true)} generate={generate} />
      <CreationParamsDrawer isOpen={isOpen} onOpenChange={setOpen} parameters={<MobileParamsContent value={value} onChange={setValue} />} options={<TogglesContent />} />
    </>
  );
}

/**
 * 按 spec 渲染一种生成功能的面板（文档示例与视觉比对共用）。
 * 交互与 Figma 生成页（3009:106337）一致：点顶部按钮打开功能菜单；点设置按钮 / 参数摘要从底部操作栏向上弹出浮层。
 * platform="mobile"：手机端面板（Figma platform=mobile，375×601），没有顶部功能切换，底栏是参数胶囊。
 */
export function CreationPanelPreset({
  id,
  state = "default",
  platform = "web",
  className = platform === "mobile" ? "h-[593px] w-[367px]" : "h-[852px] w-[460px]",
  files,
}: {
  id: string;
  state?: State;
  platform?: Platform;
  className?: string;
  /** 全能参考的初始素材（示例「素材多时」用） */
  files?: UploadFile[];
}) {
  // 顶部功能菜单可以切换：选中另一个功能就换成那个功能的面板（菜单项 id 与 PANELS 的 id 一致）
  const [currentId, setCurrentId] = useState(id);
  const spec = PANELS.find((p) => p.id === currentId) ?? PANELS[0]!;
  // 只有初始那一种功能沿用传入的 state；切换到别的功能时显示它的默认状态
  const currentState: State = currentId === id ? state : "default";
  const [inputs, setInputs] = useState<PanelInputs>(() => initialInputs(spec, state, platform, files));
  const switchTo = (next: PanelSpec) => {
    setCurrentId(next.id);
    setInputs(initialInputs(next, "default", platform));
  };
  // 点 Tutorial 在面板右侧打开教程浮窗（顶部对齐被点的按钮），多帧模式的「?」贴着「?」右侧打开；关闭时保留内容，等退场动画播完
  const [tutorial, setTutorial] = useState<TutorialKey | null>(null);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [tutorialAnchor, setTutorialAnchor] = useState<Element | null>(null);
  const openTutorial: TutorialOpener = (slot) => {
    const key = TUTORIAL_OF[`${spec.id}/${slot}`];
    return key
      ? (e) => {
          setTutorial(key);
          setTutorialAnchor(e.target);
          setTutorialOpen(true);
        }
      : undefined;
  };
  const guide = tutorial ? TUTORIALS[tutorial] : null;
  const fnId = FUNCTION_OF[spec.id] ?? spec.id;
  const functions = IMAGE_FUNCTIONS.some((f) => f.id === fnId) ? IMAGE_FUNCTIONS : VIDEO_FUNCTIONS;
  // 没填好（或字数超了）只显示 Generate 且不可点；填好后显示本次积分（示例 150；Relax 模式不传 cost）
  const ready = canGenerate(spec, currentState, inputs);
  const generate = <GenerateButton className="flex-1" isDisabled={!ready} cost={ready ? (spec.cost ?? 150) : undefined} />;
  return (
    <CreationPanel
      className={className}
      header={
        platform === "mobile" ? undefined : (
          <Dropdown>
            <CreationPanelHeader icon={spec.header.icon}>{spec.header.title}</CreationPanelHeader>
            <CreationFunctionMenu
              aria-label="Functions"
              selectionMode="single"
              selectedKeys={[fnId]}
              onAction={(key) => {
                const next = PANELS.find((p) => p.id === String(key));
                if (next && next.id !== fnId) switchTo(next);
              }}
            >
              {functions.map((f) => (
                <CreationFunctionItem key={f.id} id={f.id} icon={f.icon}>
                  {f.label}
                </CreationFunctionItem>
              ))}
            </CreationFunctionMenu>
          </Dropdown>
        )
      }
      footer={
        platform === "mobile" ? (
          <MobileFooter params={spec.params} filled={state === "filled"} generate={generate} />
        ) : (
          <>
            {spec.params ? (
              <>
                <Popover>
                  <Button variant="secondary" size="lg" isIconOnly aria-label="More settings">
                    <AdjustLineIcon />
                  </Button>
                  <CreationSettingsPopover size="sm" aria-label="More settings" className="w-[260px]">
                    <TogglesContent />
                  </CreationSettingsPopover>
                </Popover>
                <Popover>
                  <CreationPanelParams items={spec.params.map(([icon, label]) => ({ icon: PARAM_ICONS[icon].node, label }))} />
                  <CreationSettingsPopover aria-label="Generation settings">
                    <ParamsContent params={spec.params} />
                  </CreationSettingsPopover>
                </Popover>
              </>
            ) : null}
            {generate}
          </>
        )
      }
    >
      {renderBlocks(spec.blocks, { state: currentState, platform, inputs, setInputs, openTutorial })}
      {guide && tutorial ? (
        <CreationTutorialPopover
          isOpen={tutorialOpen}
          onOpenChange={setTutorialOpen}
          anchor={tutorialAnchor}
          attachTo={tutorial === "multi-frame" ? "button" : "panel"}
          title={guide.title}
          image={tutorialImage(tutorial)}
          items={guide.tips}
          excludedItems={guide.excluded}
        />
      ) : null}
    </CreationPanel>
  );
}

/**
 * 落地页里的创作面板（Figma CreationPanelUGC 15948:138092，430 宽）：没有顶部功能切换、模型行和参数，按钮不带价格；
 * 上传区、提示词框、弹窗与站内同一套规则。
 */
function LandingPanel({ id, state = "default" }: { id: "omni-reference" | "image-to-video"; state?: State }) {
  const spec = PANELS.find((p) => p.id === id)!;
  const blocks = spec.blocks.filter((b) => b.kind !== "modelMenu").map((b): Block => (b.kind === "prompt" ? { ...b, templates: false, filledValue: ROBOT } : b));
  const [inputs, setInputs] = useState<PanelInputs>(() => ({ ...initialInputs({ ...spec, blocks }, state, "web") }));
  return (
    <CreationPanel
      className={id === "omni-reference" ? "h-[796px] w-[430px]" : "h-[700px] w-[430px]"}
      footer={<GenerateButton className="flex-1" isDisabled={!canGenerate({ ...spec, blocks }, state, inputs)} />}
    >
      {renderBlocks(blocks, { state, platform: "web", inputs, setInputs })}
    </CreationPanel>
  );
}

/* ── code（与 render 同一份 spec） ─────────────────────────────────────── */

const ind = (s: string, n: number) => s.replace(/^/gm, " ".repeat(n));
const attr = (name: string, v: unknown) => (v == null || v === false ? "" : v === true ? ` ${name}` : typeof v === "number" ? ` ${name}={${v}}` : typeof v === "string" && v.includes("\n") ? ` ${name}={${JSON.stringify(v)}}` : ` ${name}="${v}"`);

/** files：受控写法用到的变量名（如 files / images） */
function uploadCode(u: UploadSpec, files = "files") {
  const setter = `set${files[0]!.toUpperCase()}${files.slice(1)}`;
  return `<Upload media="${u.media}"${attr("title", u.title)}${attr("description", u.description)}${attr("height", u.height)}${attr("aspectRatio", u.aspectRatio)}${attr("maxFiles", u.maxFiles)}${attr("addLabel", u.addLabel)} files={${files}} onFilesChange={${setter}} onPreview={setPreview}${u.assets ? " onChooseFromAssets={openAssets}" : ""}${u.tutorial ? " onTutorialPress={openTutorial}" : ""} />`;
}

function blockCode(b: Block): string {
  switch (b.kind) {
    case "model": {
      const m: Model = MODELS[b.model];
      return `<CreationPanelItem\n  thumbnail={${m.thumbCode}}\n  title="${m.title}"${m.isNew ? '\n  tag={<Tag size="xs" variant="soft" color="accent">NEW</Tag>}' : ""}\n  description="${m.description}"${m.styleModel ? "\n  descriptionIcon={<StyleFillIcon />}" : ""}\n  onPress={openStyles}\n/>`;
    }
    case "modelMenu": {
      const list = MODEL_MENUS[b.menu];
      const data = `const models = [\n${list.slice(0, 3).map((m) => "  " + modelDataCode(m) + ",").join("\n")}\n  // …\n];`;
      return `{/*\n${data}\nconst [model, setModel] = useState("${b.selected}");\nconst current = models.find((m) => m.id === model)!;\n*/}\n{/* 点模型行：菜单在行下方 4px 弹出、与行同宽，最多露出 5 个半，超出滚动 */}\n<Dropdown>\n  <CreationModelRow {...current} />\n  <CreationModelMenu aria-label="Model" selectionMode="single" disallowEmptySelection selectedKeys={[model]} onSelectionChange={(k) => setModel(String([...k][0]))}>\n    {models.map((m) => <ModelMenuItem key={m.id} {...m} />)}\n  </CreationModelMenu>\n</Dropdown>`;
    }
    case "upload":
      return uploadCode(b.upload);
    case "uploadRow":
      return `<div className="flex w-full gap-2">\n${b.uploads.map((u) => ind(`<div className="min-w-0 flex-1">${uploadCode(u, `${u.media}Files`)}</div>`, 2)).join("\n")}\n</div>`;
    case "frames": {
      const row = '<CreationPanelItem\n  appearance="attached"\n  icon={<MoreFramesLineIcon />}\n  title="Multi-Frame Mode"\n  titleIcon={<HelpFillIcon />}\n  endContent={<Switch size="sm" aria-label="Multi-Frame Mode" isSelected={isMultiFrame} onChange={setMultiFrame} />}\n/>';
      const top = b.multi
        ? `{frames.length ? <CreationPanelFrames images={frames.map((f) => f.url)} onReset={() => setFrames([])} /> : ${uploadCode(b.uploads[0]!, "frames")}}`
        : `<CreationPanelGroup.Row>\n${b.uploads.map((u, i) => ind(`<div className="min-w-0 flex-1">${uploadCode(u, i === 0 ? "startFrame" : "endFrame")}</div>`, 2)).join("\n")}\n  {/* 两帧都有时显示交换按钮 */}\n  <CreationPanelSwapButton onPress={swapFrames} />\n</CreationPanelGroup.Row>`;
      return `<CreationPanelGroup>\n${ind(top, 2)}\n${ind(row, 2)}\n</CreationPanelGroup>`;
    }
    case "prompt": {
      const lines = [
        `title="${b.title ?? "Prompt"}"`,
        `height="fill"`,
        b.required ? "isRequired" : "",
        `value={prompt}`,
        `onChange={setPrompt}`,
        // 由已上传素材生成：{ id, type, label: "Image1", thumbnail, src, duration }
        b.mention ? "references={references}" : "",
        `placeholder="${b.placeholder}"`,
        `maxLength={model.promptLimit} // 到 90% 才显示字数，超出变红、不截断`,
        b.tutorial ? "headerEnd={<TextAreaAction icon={<HelpFillIcon />}>Tutorial</TextAreaAction>}" : "",
        b.mention
          ? b.clear
            ? "footer={<><MentionButton />{hasInputs ? <CreationPanelClearButton onPress={clearAll} /> : null}</>}"
            : "footer={<MentionButton />}"
          : b.optimize
            ? 'footer={<Button variant="outline" size="xs" isDisabled={!prompt} startIcon={<OptimizeLineIcon />}>AI optimize</Button>}'
            : "",
        "footerEnd={prompt ? <CreationPanelExpandButton onPress={() => setPromptOpen(true)} /> : null}",
      ].filter(Boolean);
      const ta = `<${b.mention ? "MentionTextArea" : "TextArea"}\n${lines.map((l) => `  ${l}`).join("\n")}\n/>`;
      if (!b.templates) return ta;
      return `<CreationPanelGroup className="min-h-0 flex-1">\n${ind(ta, 2)}\n  <CreationPanelItem appearance="footer" icon={<StyleFillIcon />} title="Templates" onPress={openTemplates} />\n</CreationPanelGroup>`;
    }
    case "selection":
      return `<SelectionGroup\n  type="selectableCard"\n  aria-label="${b.label}"\n  defaultValue="${b.value}"\n  options={[${b.options.map((o) => `{ id: "${o}", label: "${o}" }`).join(", ")}]}\n/>`;
    case "item":
      return `<CreationPanelItem icon={${b.icon === "style" ? "<StyleFillIcon />" : "<VolumeLineIcon />"}} title="${b.title}" onPress={${b.icon === "style" ? "openStyles" : "openVoices"}} />`;
    case "tip":
      return `<CreationPanelTip>${b.text}</CreationPanelTip>`;
    case "tts":
      return `<div className="flex w-full flex-col gap-2">
  <div className="flex w-full gap-2">
    {speakers.map((s) => (
      <div key={s.id} className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="px-1 typo-body-12-400 text-foreground-tertiary">{s.name}</span>
        <CreationPanelItem icon={<VolumeLineIcon />} title={s.voice} onPress={() => openVoices(s.id)} />
      </div>
    ))}
  </div>
  {dialogs.map((d) => (
    <TextArea
      key={d.id}
      variant="speech"
      aria-label="Dialog"
      placeholder="Type here... Highlight text or type tags like [Cheerful] to add emotion."
      headerStart={<Button variant="outline" size="xs" startIcon={<ProfileLineIcon />} endIcon={<DownSmallLineIcon />}>{d.speaker}</Button>}
      headerEnd={<TextAreaRemoveButton aria-label="Remove dialog" onPress={() => removeDialog(d.id)} />}
    />
  ))}
  <div className="flex w-full gap-1">
    <Button variant="secondary" size="md" startIcon={<PlusLineIcon />} className="flex-1">Add Dialog</Button>
    <Button variant="secondary" size="md" isIconOnly aria-label="Paste script"><ClipboardLineIcon /></Button>
  </div>
</div>`;
    case "imageEdit":
      return `{files.length ? (
  ${uploadCode(b.upload)}
) : (
  <div className="flex h-[143px] w-full gap-2">
    <div className="w-[143px] shrink-0">
      ${uploadCode({ ...b.upload, height: 143 })}
    </div>
    {/* 教程视频封面 */}
    <img src={tutorialCoverUrl} alt="How to Use Image Editing" className="h-full min-w-0 flex-1 rounded-xl object-cover" />
  </div>
)}`;
  }
}

export function panelCode(id: string) {
  const spec = PANELS.find((p) => p.id === id) ?? PANELS[0]!;
  const footer = spec.params
    ? `<>
      {/* 设置按钮 → 开关浮层；参数摘要 → 参数浮层。两者都从底部操作栏向上弹出，自动与面板对齐 */}
      <Popover>
        <Button variant="secondary" size="lg" isIconOnly aria-label="More settings">
          <AdjustLineIcon />
        </Button>
        <CreationSettingsPopover size="sm" aria-label="More settings" className="w-[260px]">
          <CreationSettingsToggle title="No Watermark" isSelected={noWatermark} onChange={setNoWatermark} />
          {/* … */}
        </CreationSettingsPopover>
      </Popover>
      <Popover>
        <CreationPanelParams items={[${spec.params.map(([icon, label]) => `{ icon: ${PARAM_ICONS[icon].code}, label: "${label}" }`).join(", ")}]} />
        <CreationSettingsPopover aria-label="Generation settings">
          <CreationSettingsSection label="Ratio">
            <SelectionGroup type="selectableCard" aria-label="Ratio" value={ratio} onChange={setRatio} options={ratioOptions} />
          </CreationSettingsSection>
          {/* … */}
        </CreationSettingsPopover>
      </Popover>
      {/* 未填写只显示 Generate；填好后显示本次积分；Relax 模式不传 cost */}
      <GenerateButton className="flex-1" isDisabled={!canGenerate} cost={canGenerate ? cost : undefined} />
    </>`
    : `<GenerateButton className="flex-1" isDisabled={!canGenerate} cost={canGenerate ? cost : undefined} />`;
  return `<CreationPanel
  className="h-full w-[460px]"
  header={
    <Dropdown>
      <CreationPanelHeader icon={${spec.header.iconCode}}>${spec.header.title}</CreationPanelHeader>
      <CreationFunctionMenu aria-label="Functions" selectionMode="single" selectedKeys={[current]} onAction={switchFunction}>
        {functions.map((f) => (
          <CreationFunctionItem key={f.id} id={f.id} icon={f.icon}>{f.label}</CreationFunctionItem>
        ))}
      </CreationFunctionMenu>
    </Dropdown>
  }
  footer={
    ${footer}
  }
>
${blocksCode(spec.blocks)}
${promptModalCode(spec.blocks)}</CreationPanel>`;
}

/** 与 renderBlocks 一致：上传区后面紧跟提示词时包进 CreationPanelSplit */
function blocksCode(blocks: Block[]): string {
  const out: string[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]!;
    const next = blocks[i + 1];
    if (isSplit(b, next)) {
      out.push(ind(`<CreationPanelSplit\n  top={\n${ind(blockCode(b), 4)}\n  }\n  bottom={\n${ind(blockCode(next), 4)}\n  }\n/>`, 2));
      i++;
      continue;
    }
    out.push(ind(blockCode(b), 2));
  }
  return out.join("\n");
}

/** 提示词弹窗：和提示词框共用 value */
function promptModalCode(blocks: Block[]): string {
  const b = blocks.find((x) => x.kind === "prompt");
  if (!b) return "";
  return `  <PromptModal
    isOpen={isPromptOpen}
    onOpenChange={setPromptOpen}
    value={prompt}
    onChange={setPrompt}${b.title ? `\n    title="${b.title}"` : ""}${b.mention ? "\n    references={references}" : ""}
    maxLength={model.promptLimit}${b.clear ? "\n    onClear={hasInputs ? clearAll : undefined}" : ""}
  />
`;
}

/* ── docs ─────────────────────────────────────────────────────────────── */

/** 一段分镜提示词（Figma PromptModal 示例） */
export const PROMPT_MODAL_VALUE = {
  web: [
    "Shot 1 (0–5s): @Image1 walks into a neon-lit arcade at night, the camera slowly pushes in from behind.",
    "Shot 2 (5–12s): @Image2 looks up from the counter and smiles. Cut to a close-up, shallow depth of field, warm rim light on the hair.",
    "Shot 3 (12–20s): They run outside into the rain, matching the motion of @Video1 with a handheld wide lens and reflections on the wet asphalt.",
    "Shot 4 (20–30s): They stop under a train bridge and laugh. The music swells, then fades as the street lights go out one by one.",
    "Style: 35mm film grain, teal and magenta palette, soft halation, natural skin texture, no text on screen.",
  ].join("\n"),
  mobile: [
    "Shot 1 (0–5s): @Image1 walks into a neon-lit arcade at night, the camera slowly pushes in from behind.",
    "Shot 2 (5–12s): @Image2 looks up from the counter and smiles. Cut to a close-up, shallow depth of field, warm rim light on the hair.",
    "Shot 3 (12–20s): They run outside into the rain, matching the motion of @Video1 with a handheld wide lens.",
  ].join("\n"),
};

function PromptModalDemo() {
  const [isOpen, setOpen] = useState(false);
  const [value, setValue] = useState(PROMPT_MODAL_VALUE.web);
  const references = toReferences(PANELS[0]!.blocks.flatMap((b) => uploadSlots(b)).flatMap(([, u]) => u.filled ?? []));
  return (
    <div className="flex h-[240px] w-[444px] flex-col">
      {/* 和面板里一样：圆角 xl，点进去不加描边 */}
      <CreationPanelGroup className="min-h-0 flex-1">
        <MentionTextArea
          title="Prompt"
          height="fill"
          references={references}
          value={value}
          onChange={setValue}
          maxLength={15000}
          placeholder={DESCRIBE_VIDEO}
          footer={
            <>
              <MentionButton />
              {value ? <CreationPanelClearButton onPress={() => setValue("")} /> : null}
            </>
          }
          footerEnd={value ? <CreationPanelExpandButton onPress={() => setOpen(true)} /> : undefined}
        />
      </CreationPanelGroup>
      <PromptModal isOpen={isOpen} onOpenChange={setOpen} value={value} onChange={setValue} references={references} maxLength={15000} placeholder={DESCRIBE_VIDEO} onClear={value ? () => setValue("") : undefined} />
    </div>
  );
}

function CreationPanelPlayground() {
  return (
    <Playground
      minHeight="min-h-[900px]"
      canvas="page"
      defaults={{ type: "image-to-video", state: "default" as State, platform: "web" as Platform }}
      controls={[
        { prop: "type", type: "select", options: PANELS.map((p) => p.id) },
        { prop: "state", type: "segmented", options: ["default", "filled"] as State[] },
        { prop: "platform", type: "segmented", options: ["web", "mobile"] as Platform[] },
      ]}
      code={(v) => panelCode(v.type)}
    >
      {(v) => <CreationPanelPreset key={`${v.type}-${v.state}-${v.platform}`} id={v.type} state={v.state} platform={v.platform} />}
    </Playground>
  );
}

export const creationPanelDocs: ComponentDocs = {
  compare: [...PANELS.flatMap((p) => [`creation-panel-${p.id}`, `creation-panel-${p.id}-filled`]), "creation-panel-omni-mobile", "creation-panel-omni-mobile-filled", "prompt-modal"],
  preview: () => (
    <div className="pointer-events-none h-[220px] w-[220px] overflow-hidden">
      <div className="origin-top-left scale-[0.46]">
        <CreationPanelPreset id="image-to-video" />
      </div>
    </div>
  ),
  playground: CreationPanelPlayground,
  canvas: "page",
  examples: [
    ...PANELS.map((p) => ({
      id: p.id,
      title: p.label,
      center: true,
      code: panelCode(p.id),
      render: () => <CreationPanelPreset id={p.id} />,
    })),
    {
      id: "upload-overflow",
      title: "素材多时：最多露出 3 行，高度可拖",
      description:
        "上传区后面紧跟提示词时用 CreationPanelSplit：提示词占满剩余高度、最小 120；上传区最多露出 3 行，超出的在内部滚动，底边直接切、不加渐隐，右侧滚动条在还有素材没露出来时一直显示。素材超过 1 行时可以拖两者之间的间隙（最少 1 行、最多 3 行），悬停显示 2px 的线，按住才能拖，双击回到默认高度；也可以 Tab 聚焦后用 ↑ / ↓ 调整。上传区为空或只有 1 行时不能拖。",
      center: true,
      code: `<CreationPanelSplit
  top={<Upload media="r2v" maxFiles={20} files={files} onFilesChange={setFiles} onPreview={openPreview} />}
  bottom={<MentionTextArea title="Prompt" height="fill" … />}
/>`,
      render: () => <CreationPanelPreset id="omni-reference" files={OVERFLOW_FILES} />,
    },
    {
      id: "mobile",
      title: "手机端：把手拖动，松手停在整行",
      description:
        "手机端和触屏平板没有悬停，改用提示词卡片顶部 36×4 的把手：拖把手或标题这一条调整上传区高度，松手停在 1–3 整行；点一下把手在 1 行和最多行之间切换。resizeHandle 默认按设备自动选，这里固定成 grip。面板不传 header，底栏放 CreationFooterMobile。",
      center: true,
      code: `<CreationPanel className="h-full w-full" footer={<CreationFooterMobile params={params} onParamsPress={openParams} generate={<GenerateButton cost={150} />} />}>
  <CreationModelRow {...model} />
  <CreationPanelSplit
    top={<Upload media="r2v" size="mobile" height={172} maxFiles={20} files={files} onFilesChange={setFiles} onMobileAddPress={openAssets} onPreview={openPreview} />}
    bottom={<MentionTextArea title="Prompt" height="fill" … />}
  />
</CreationPanel>`,
      render: () => <CreationPanelPreset id="omni-reference" state="filled" platform="mobile" />,
    },
    {
      id: "prompt-modal",
      title: "提示词弹窗 PromptModal",
      description:
        "提示词有内容后右下角出现放大按钮，点击打开弹窗，和提示词框共用同一个值，边写边同步。电脑端居中、可拖四条边或四个角改大小（默认 640×560，最小 480×320，最大到视口四周各留 12，始终居中，下次打开沿用上次的大小；改过大小后双击边或角回到默认），点 Done、×、遮罩或按 Esc 关闭；从弹窗里拖选文字、拖右下角时在外面松手不会关闭。宽度小于 768 时是全屏编辑，没有关闭按钮，底栏贴在键盘上方。",
      center: true,
      code: `const [isPromptOpen, setPromptOpen] = useState(false);

<CreationPanelExpandButton onPress={() => setPromptOpen(true)} />
<PromptModal
  isOpen={isPromptOpen}
  onOpenChange={setPromptOpen}
  value={prompt}
  onChange={setPrompt}
  references={references} // 所选模型能放多张图时才传：支持 @ 引用，有素材时显示 @ 按钮
  maxLength={model.promptLimit}
  onClear={hasInputs ? clearAll : undefined}
/>`,
      render: () => <PromptModalDemo />,
    },
    {
      id: "landing",
      title: "落地页面板",
      description: "落地页里的面板（430 宽）没有顶部功能切换、模型行和参数，按钮不带价格；上传区、@、↻、放大按钮和站内同一套规则（Figma CreationPanelUGC）。",
      center: true,
      code: `<CreationPanel className="h-[700px] w-[430px]" footer={<GenerateButton className="flex-1" isDisabled={!canGenerate} />}>
  <CreationPanelSplit top={<Upload media="image" … />} bottom={<MentionTextArea title="Prompt" height="fill" … />} />
</CreationPanel>`,
      render: () => (
        <div className="flex flex-wrap justify-center gap-6">
          <LandingPanel id="omni-reference" state="filled" />
          <LandingPanel id="image-to-video" />
        </div>
      ),
    },
    {
      id: "parts",
      title: "组成部分",
      description: "顶部功能切换、选择行（filled / attached / footer）、参数摘要、提示、多帧缩略图、素材引用 Shot。",
      code: `<CreationPanelHeader icon={<ImageToVideoLineIcon />}>Image to Video</CreationPanelHeader>
<CreationPanelItem icon={<VolumeLineIcon />} title="Choose a voice" onPress={openVoices} />
<CreationPanelParams items={[{ icon: <RadioAutoLineIcon />, label: "Auto" }, { icon: <DurationLineIcon />, label: "5s" }]} onPress={openSettings} />
<CreationPanelTip>Upscaler V1 has been upgraded to V2 for better quality.</CreationPanelTip>
<p>A robot dancing in neon lights. <Shot thumbnail={imageUrl}>Image1</Shot> <Shot type="video" src={videoUrl}>Video1</Shot> <Shot type="audio">Audio1</Shot></p>
<Shot isDisabled>Image1</Shot>`,
      render: () => (
        <div className="flex w-[444px] flex-col gap-3">
          <CreationPanelHeader icon={<ImageToVideoLineIcon />}>Image to Video</CreationPanelHeader>
          <CreationPanelItem icon={<VolumeLineIcon />} title="Choose a voice" onPress={noop} />
          <div className="flex gap-1">
            <CreationPanelParams items={[{ icon: <RadioAutoLineIcon />, label: "Auto" }, { icon: <DurationLineIcon />, label: "5s" }, { icon: <Resolution720pLineIcon />, label: "720P" }]} onPress={noop} />
          </div>
          <CreationPanelTip>Upscaler V1 has been upgraded to V2 for better quality.</CreationPanelTip>
          <p className="typo-body-14-400 text-foreground">
            A robot dancing in neon lights. <Shot thumbnail={IMG}>Image1</Shot> <Shot type="video" src={SAMPLE_VIDEO}>Video1</Shot> <Shot type="audio">Audio1</Shot> A robot dancing in neon lights. <Shot isDisabled>Image2</Shot>
          </p>
        </div>
      ),
    },
    ...partsExamples,
  ],
};
