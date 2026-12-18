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
  CloseLineIcon,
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
  ResetLineIcon,
  Resolution720pLineIcon,
  StyleFillIcon,
  SwitchLineIcon,
  TalkingAvatarLineIcon,
  TextToImageFillIcon,
  TextToSpeechFillIcon,
  TextToVideoFillIcon,
  Upscale4kLineIcon,
  UpscaleLineIcon,
  VideoToVideoLineIcon,
  VolumeLineIcon,
} from "@domoai/icons";
import { BytedanceIcon, DomoAILogo } from "@domoai/icons/brand";
import {
  Button,
  CreationPanel,
  CreationPanelFrames,
  CreationPanelGroup,
  CreationPanelHeader,
  CreationPanelItem,
  CreationPanelExpandButton,
  CreationPanelParams,
  CreationPanelSplit,
  CreationPanelTip,
  CreationFunctionItem,
  CreationFunctionMenu,
  CreationModelMenu,
  DropdownItem,
  CreationSettingsPopover,
  CreationSettingsSection,
  CreationTutorialPopover,
  Dropdown,
  Popover,
  SelectionGroup,
  Shot,
  Switch,
  Tag,
  TextArea,
  TextAreaAction,
  Tooltip,
  Upload,
  type UploadFile,
  type UploadMediaKind,
  GenerateButton,
  MentionButton,
  MentionTextArea,
  type MentionReference,
} from "@domoai/ui";
import { useState, type ReactNode } from "react";
import { Button as AriaButton } from "react-aria-components";
import { withBase } from "../lib/base-path";
import { Playground } from "../site/playground";
import { IMAGE_FUNCTIONS, partsExamples, RATIOS, TogglesContent, VIDEO_FUNCTIONS } from "./creation-panel-parts";
import type { ComponentDocs } from "./types";

const IMG = withBase("/visual/upload-sample-image.jpg");
const POSTER = withBase("/visual/upload-sample-video-poster.jpg");
const STYLE_THUMB = withBase("/visual/creation-panel/style-anime.jpg");
const OPENAI_LOGO = withBase("/visual/creation-panel/openai.svg");
const TUTORIAL_IMAGE = withBase("/visual/creation-panel/tutorial-image-editing.jpg");

/* ── 模型（CreationPanelItem 第一行） ─────────────────────────────────── */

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
  domo25: { title: "DomoAI 2.5", description: "Audio, cinematic shots & lifelike physics", isNew: true, thumb: <DomoAILogo variant="icon" height={28} />, thumbCode: '<DomoAILogo variant="icon" height={28} />' },
  domo241: { title: "DomoAI 2.4.1", description: "Lifelike motion and flawless visual consistency", thumb: <DomoAILogo variant="icon" height={28} />, thumbCode: '<DomoAILogo variant="icon" height={28} />' },
  upscaleV2: { title: "DomoAI Upscale V2", description: "High-fidelity AI upscaling", isNew: true, thumb: <DomoAILogo variant="icon" height={28} />, thumbCode: '<DomoAILogo variant="icon" height={28} />' },
  seedance25: { title: "Seedance 2.5", description: "Native 30s video generation with up to 50 references", isNew: true, thumb: <BytedanceIcon size={24} />, thumbCode: "<BytedanceIcon size={24} />" },
  seedance20fast: { title: "Seedance 2.0 Fast", description: "Quicker generation with audio & cinematic shots", isNew: true, thumb: <BytedanceIcon size={24} />, thumbCode: "<BytedanceIcon size={24} />" },
  japaneseAnime: { title: "Japanese anime", description: "V6 Model", isNew: true, thumb: STYLE_THUMB, thumbCode: "styleThumbnailUrl", styleModel: true },
  animeS1: { title: "Anime S1", description: "V2 Model", thumb: STYLE_THUMB, thumbCode: "styleThumbnailUrl", styleModel: true },
  gptImage2: {
    title: "GPT Image 2",
    description: "Sharper, faster, next level text rendering",
    isNew: true,
    thumb: <img src={OPENAI_LOGO} alt="" width={22} height={22} />,
    thumbCode: '<img src={openaiLogoUrl} alt="" width={22} height={22} />',
  },
} satisfies Record<string, Model>;
type ModelKey = keyof typeof MODELS;

/** 模型行点开后的模型列表（Figma Web UI A018 / A047；最大高度 355，超出滚动） */
const SEEDANCE = <BytedanceIcon size={22} />;
const DOMO = <DomoAILogo variant="icon" height={28} alt="" />;
interface ModelOption {
  title: string;
  description: string;
  isNew?: boolean;
  thumb: ReactNode;
}
const MODEL_LISTS: Record<"video" | "upscale", ModelOption[]> = {
  video: [
    { title: "Seedance 2.0 Fast", description: "Quicker generation with audio & cinematic shots", isNew: true, thumb: SEEDANCE },
    { title: "Seedance 2.0", description: "1080p cinematic video with audio & multi-shot support", isNew: true, thumb: SEEDANCE },
    { title: "DomoAI 2.5", description: "Audio, cinematic shots & lifelike physics", isNew: true, thumb: DOMO },
    { title: "DomoAI 2.4.1 Fast", description: "Blazing fast. Fluid results with zero fuss", thumb: DOMO },
    { title: "DomoAI 2.4.1 Advanced", description: "Lifelike motion and flawless visual consistency", thumb: DOMO },
    { title: "DomoAI 2.4 Fast", description: "Faster speed with better results", thumb: DOMO },
    { title: "DomoAI 2.4 Advanced", description: "Enhanced precision and consistency", thumb: DOMO },
  ],
  upscale: [
    { title: "DomoAI Upscale V2", description: "High-fidelity AI upscaling", isNew: true, thumb: DOMO },
    { title: "DomoAI Upscale V1", description: "Classic upscaling model", thumb: DOMO },
  ],
};
const MODEL_LIST_OF: Partial<Record<ModelKey, keyof typeof MODEL_LISTS>> = {
  domo25: "video",
  domo241: "video",
  seedance25: "video",
  seedance20fast: "video",
  upscaleV2: "upscale",
};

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

interface UploadSpec {
  media: UploadMediaKind;
  title?: string;
  height?: number;
  /** filled 状态的高度（Figma 视频上传后从 250 变为 272） */
  filledHeight?: number;
  aspectRatio?: string;
  /** 最多上传几个（r2v 默认 50；全能参考跟线上一致是 20） */
  maxFiles?: number;
  assets?: boolean;
  tutorial?: boolean;
  /** filled 状态的文件 */
  filled?: UploadFile[];
}

type Block =
  | { kind: "model"; model: ModelKey }
  | { kind: "upload"; upload: UploadSpec }
  /** 并排的独立上传区（各自圆角，间距 8） */
  | { kind: "uploadRow"; uploads: UploadSpec[] }
  /** 首尾帧 / 多帧：上传区 + Multi-Frame Mode 开关行拼成一张卡片 */
  | { kind: "frames"; uploads?: UploadSpec[]; multi?: boolean }
  | { kind: "prompt"; title?: string; placeholder: string; required?: boolean; tutorial?: boolean; optimize?: boolean; maxLength?: number; templates?: boolean; omni?: boolean; filledValue?: string; references?: MentionReference[] }
  | { kind: "selection"; label: string; options: string[]; value: string }
  | { kind: "item"; icon: "style" | "voice"; title: string }
  | { kind: "tip"; text: string }
  | { kind: "tts" }
  | { kind: "imageEdit" };

interface PanelSpec {
  id: string;
  label: string;
  header: { icon: ReactNode; iconCode: string; title: string };
  blocks: Block[];
  /** 无参数的功能只有 Generate */
  params?: Param[];
  /** 有 filled 变体（Figma state=filled） */
  hasFilled?: boolean;
  /** filled 状态下 Generate 仍不可用（如 Talking Avatar 未填提示词） */
  filledGenerateDisabled?: boolean;
}

const img = (n: number): UploadFile => ({ id: `i${n}`, type: "image", url: IMG, label: `Image ${n}` });
// 全能参考已上传的 3 张图（与 Figma Upload r2v filled 同一组素材）
const r2vImg = (n: number): UploadFile => ({ id: `i${n}`, type: "image", url: withBase(`/visual/upload-sample-r2v-${n}.jpg`), label: `Image ${n}` });
// 全能参考提示词里可 @ 引用的素材（filled 状态，与上传区同一组；名称按 Figma 命名规则 Image1 / Video1 / Audio1）
const OMNI_REFERENCES: MentionReference[] = [
  ...[1, 2, 3].map((n): MentionReference => ({ id: `i${n}`, type: "image", label: `Image${n}`, thumbnail: withBase(`/visual/upload-sample-r2v-${n}.jpg`) })),
  { id: "v1", type: "video", label: "Video1", thumbnail: POSTER, duration: 5 },
  { id: "a1", type: "audio", label: "Audio1", duration: 5 },
];
const DESCRIBE_VIDEO = "Describe the video you want. Clear details make the result better.";
const DESCRIBE_AVATAR = "Describe the avatar’s actions or expressions (not the spoken script), e.g., smile, wave, nod.";
const ROBOT = "A robot dancing in neon lights.";

export const PANELS: PanelSpec[] = [
  {
    id: "omni-reference",
    label: "Omni Reference",
    header: { icon: <ReferenceToVideoLineIcon />, iconCode: "<ReferenceToVideoLineIcon />", title: "Omni Reference" },
    hasFilled: true,
    blocks: [
      { kind: "model", model: "seedance25" },
      {
        kind: "upload",
        upload: {
          media: "r2v",
          maxFiles: 20,
          assets: true,
          tutorial: true,
          filled: [r2vImg(1), r2vImg(2), r2vImg(3), { id: "v1", type: "video", poster: POSTER, label: "Video 1", duration: 5 }, { id: "a1", type: "audio", label: "Audio 1", duration: 5 }],
        },
      },
      {
        kind: "prompt",
        omni: true,
        references: OMNI_REFERENCES,
        placeholder: "Upload images, videos or audio to freely combine characters, scenes, actions and music. e.g. @Image1 as the starting frame, @Video2 for motion, @Audio3 as the soundtrack",
        filledValue: `${ROBOT} @Image1 ${ROBOT} @Video1 ${ROBOT}`,
      },
    ],
    params: [["auto", "Auto"], ["duration", "30s"], ["p720", "720P"]],
  },
  {
    id: "image-to-video",
    label: "Image to Video",
    header: { icon: <ImageToVideoLineIcon />, iconCode: "<ImageToVideoLineIcon />", title: "Image to Video" },
    hasFilled: true,
    blocks: [
      { kind: "model", model: "domo25" },
      { kind: "upload", upload: { media: "image", height: 250, assets: true, tutorial: true, filled: [img(1)] } },
      { kind: "prompt", placeholder: DESCRIBE_VIDEO, templates: true, filledValue: ROBOT },
    ],
    params: [["auto", "Auto"], ["duration", "5s"], ["p720", "720P"]],
  },
  {
    id: "i2v-seedance",
    label: "Image to Video（Seedance）",
    header: { icon: <ImageToVideoLineIcon />, iconCode: "<ImageToVideoLineIcon />", title: "Image to Video" },
    blocks: [
      { kind: "model", model: "seedance20fast" },
      { kind: "upload", upload: { media: "image", title: "Click / Paste / Drop Image (Max 9)", height: 250, assets: true, tutorial: true } },
      { kind: "prompt", placeholder: DESCRIBE_VIDEO },
    ],
    params: [["auto", "Auto"], ["duration", "5s"], ["p720", "720P"]],
  },
  {
    id: "character-to-video",
    label: "Character to Video",
    header: { icon: <CharacterToVideoLineIcon />, iconCode: "<CharacterToVideoLineIcon />", title: "Character to Video" },
    hasFilled: true,
    blocks: [
      { kind: "model", model: "seedance20fast" },
      {
        kind: "uploadRow",
        uploads: [
          { media: "video", title: "Click / Paste / Drop Reference Video", aspectRatio: "1 / 1", assets: true, tutorial: true, filled: [img(1)] },
          { media: "image", title: "Click / Paste / Drop Character Image", aspectRatio: "1 / 1", assets: true, tutorial: true, filled: [img(1)] },
        ],
      },
      { kind: "prompt", placeholder: DESCRIBE_VIDEO, filledValue: ROBOT },
      { kind: "selection", label: "Character type", options: ["Human", "Animal"], value: "Human" },
    ],
    params: [["auto", "Auto"], ["duration", "5s"], ["p720", "720P"]],
  },
  {
    id: "frames-to-video",
    label: "Frames to Video",
    header: { icon: <FramesToVideoLineIcon />, iconCode: "<FramesToVideoLineIcon />", title: "Frames to Video" },
    hasFilled: true,
    blocks: [
      { kind: "model", model: "seedance20fast" },
      {
        kind: "frames",
        uploads: [
          { media: "image", title: "Start Frame", height: 221, assets: true, tutorial: true, filled: [img(1)] },
          { media: "image", title: "End Frame", height: 221, assets: true, tutorial: true, filled: [img(1)] },
        ],
      },
      { kind: "prompt", placeholder: "Describe the action or smooth transition between these two frames.", filledValue: ROBOT },
    ],
    params: [["auto", "Auto"], ["duration", "5s"], ["p720", "720P"]],
  },
  {
    id: "multi-frame",
    label: "Frames to Video（Multi-frame Mode）",
    header: { icon: <FramesToVideoLineIcon />, iconCode: "<FramesToVideoLineIcon />", title: "Frames to Video" },
    hasFilled: true,
    blocks: [
      { kind: "model", model: "domo241" },
      { kind: "frames", multi: true, uploads: [{ media: "image", title: "Add Multiple Frames (Max 8)", height: 221 }] },
    ],
    params: [["auto", "Auto"], ["duration", "5s"], ["p720", "720P"]],
  },
  {
    id: "video-to-video",
    label: "Video to Video",
    header: { icon: <VideoToVideoLineIcon />, iconCode: "<VideoToVideoLineIcon />", title: "Video to Video" },
    blocks: [
      { kind: "model", model: "japaneseAnime" },
      { kind: "upload", upload: { media: "video", height: 250, assets: true, tutorial: true } },
      { kind: "prompt", placeholder: DESCRIBE_VIDEO },
    ],
    params: [["auto", "Auto"], ["duration", "3s"]],
  },
  {
    id: "text-to-video",
    label: "Text to Video",
    header: { icon: <TextToVideoFillIcon />, iconCode: "<TextToVideoFillIcon />", title: "Text to Video" },
    blocks: [
      { kind: "model", model: "seedance20fast" },
      { kind: "prompt", placeholder: DESCRIBE_VIDEO, required: true, tutorial: true, optimize: true },
      { kind: "item", icon: "style", title: "Style Model" },
    ],
    params: [["auto", "Auto"], ["duration", "5s"], ["p720", "720P"]],
  },
  {
    id: "talking-avatar",
    label: "Talking Avatar",
    header: { icon: <TalkingAvatarLineIcon />, iconCode: "<TalkingAvatarLineIcon />", title: "Talking Avatar" },
    hasFilled: true,
    blocks: [
      {
        kind: "uploadRow",
        uploads: [
          { media: "image", title: "Click / Paste / Drop Images or Video", aspectRatio: "1 / 1", assets: true, tutorial: true, filled: [img(1)] },
          { media: "audio", title: "Click / Paste / Drop Audio", aspectRatio: "1 / 1", tutorial: true, filled: [{ id: "a", type: "audio", duration: 3 }] },
        ],
      },
      { kind: "prompt", placeholder: DESCRIBE_AVATAR },
    ],
    params: [["auto", "Auto"], ["duration", "5s"]],
    filledGenerateDisabled: true,
  },
  {
    id: "text-to-speech",
    label: "Text to Speech",
    header: { icon: <TextToSpeechFillIcon />, iconCode: "<TextToSpeechFillIcon />", title: "Text to Speech" },
    blocks: [
      { kind: "selection", label: "Speakers", options: ["Single", "Multi"], value: "Single" },
      { kind: "item", icon: "voice", title: "Choose a voice" },
      { kind: "prompt", title: "Text Script", placeholder: "Type here... Highlight text or type tags like [Cheerful] to add emotion.", required: true, tutorial: true, maxLength: 4000 },
    ],
  },
  {
    id: "tts-multi",
    label: "Text to Speech（Multi）",
    header: { icon: <TextToSpeechFillIcon />, iconCode: "<TextToSpeechFillIcon />", title: "Text to Speech" },
    blocks: [{ kind: "selection", label: "Speakers", options: ["Single", "Multi"], value: "Multi" }, { kind: "tts" }],
  },
  {
    id: "video-upscale",
    label: "Video Upscale",
    header: { icon: <UpscaleLineIcon />, iconCode: "<UpscaleLineIcon />", title: "Video Upscale" },
    hasFilled: true,
    blocks: [
      { kind: "model", model: "upscaleV2" },
      { kind: "upload", upload: { media: "video", height: 250, filledHeight: 272, assets: true, filled: [{ id: "v", type: "video", poster: POSTER, label: "Video1" }] } },
      { kind: "selection", label: "Duration", options: ["3s", "5s", "10s", "20s", "30s", "60s"], value: "60s" },
      { kind: "selection", label: "Resolution", options: ["1080P", "2K", "4K"], value: "1080P" },
      { kind: "tip", text: "Video Upscale V2 limited to 30fps." },
      { kind: "tip", text: "Upscaler V1 has been upgraded to V2 for better quality." },
    ],
    filledGenerateDisabled: true,
  },
  {
    id: "text-to-image",
    label: "Text to Image",
    header: { icon: <TextToImageFillIcon />, iconCode: "<TextToImageFillIcon />", title: "Text to Image" },
    blocks: [
      { kind: "model", model: "animeS1" },
      { kind: "prompt", placeholder: DESCRIBE_VIDEO, required: true, tutorial: true, optimize: true, maxLength: 4000 },
    ],
    params: [["auto", "Auto"]],
  },
  {
    id: "image-editing",
    label: "Image Editing",
    header: { icon: <ImageEditingLineIcon />, iconCode: "<ImageEditingLineIcon />", title: "Image Editing" },
    blocks: [
      { kind: "model", model: "gptImage2" },
      { kind: "imageEdit" },
      { kind: "prompt", required: true, placeholder: "Tell me how to edit or what to create. I can precisely modify details or generate a brand-new image based on your prompt." },
    ],
    params: [["auto", "Auto"], ["k4", "4K"]],
  },
  {
    id: "image-upscale",
    label: "Image Upscale",
    header: { icon: <UpscaleLineIcon />, iconCode: "<UpscaleLineIcon />", title: "Image Upscale" },
    blocks: [
      { kind: "upload", upload: { media: "image", height: 250, assets: true } },
      { kind: "selection", label: "Resolution", options: ["2K", "4K", "6K"], value: "2K" },
      { kind: "tip", text: "Upscaler V1 has been upgraded to V2 for better quality." },
    ],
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

/* ── render ───────────────────────────────────────────────────────────── */

function NewTag() {
  return (
    <Tag size="xs" variant="soft" color="accent">
      NEW
    </Tag>
  );
}

function renderUpload(
  u: UploadSpec,
  state: State,
  index = 1,
  onTutorial?: (e: { target: Element }) => void,
  controlled?: { files: UploadFile[]; onFilesChange: (files: UploadFile[]) => void },
) {
  return (
    <Upload
      media={u.media}
      title={u.title}
      height={state === "filled" && u.filledHeight ? u.filledHeight : u.height}
      aspectRatio={u.aspectRatio}
      maxFiles={u.maxFiles}
      index={index}
      {...(controlled ? { files: controlled.files, onFilesChange: controlled.onFilesChange } : { defaultFiles: state === "filled" ? u.filled : undefined })}
      onChooseFromAssets={u.assets ? noop : undefined}
      onTutorialPress={u.tutorial ? (onTutorial ?? noop) : undefined}
      onEdit={state === "filled" ? noop : undefined}
    />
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
          <AriaButton aria-label="Multi-Frame Mode guide" onPress={onHelp} className="flex cursor-pointer rounded-full outline-none data-[focus-visible]:focus-ring">
            <HelpFillIcon size={14} />
          </AriaButton>
        ) : (
          <HelpFillIcon />
        )
      }
      endContent={<Switch size="sm" aria-label="Multi-Frame Mode" defaultSelected={on} />}
    />
  );
}

/** 模型行 + 模型列表：选中的模型同步到行上（标题、描述、Logo、NEW） */
function ModelSelect({ initial, list }: { initial: Model; list: ModelOption[] }) {
  const items = list.some((x) => x.title === initial.title) ? list : [{ title: initial.title, description: initial.description, isNew: initial.isNew, thumb: initial.thumb as ReactNode }, ...list];
  const [selected, setSelected] = useState(initial.title);
  const current = items.find((x) => x.title === selected) ?? items[0]!;
  // 行上的 Logo 比列表里大一号（Seedance 24 / 列表 22），与 MODELS 里同名模型保持一致
  const rowThumb = Object.values(MODELS as Record<string, Model>).find((x) => x.title === current.title)?.thumb ?? (current.thumb === SEEDANCE ? <BytedanceIcon size={24} /> : current.thumb);
  return (
    <Dropdown>
      <CreationPanelItem thumbnail={rowThumb} title={current.title} tag={current.isNew ? <NewTag /> : undefined} description={current.description} onPress={noop} />
      <CreationModelMenu
        aria-label="Model"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={[selected]}
        onSelectionChange={(k) => {
          const next = [...k][0];
          if (next != null) setSelected(String(next));
        }}
      >
        {items.map((x) => (
          <DropdownItem key={x.title} id={x.title} thumbnail={x.thumb} title={x.title} tag={x.isNew ? <NewTag /> : undefined} description={x.description} />
        ))}
      </CreationModelMenu>
    </Dropdown>
  );
}

function renderBlock(b: Block, state: State, key: number, tutorial?: TutorialOpener): ReactNode {
  switch (b.kind) {
    case "model": {
      const m: Model = MODELS[b.model];
      const row = (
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
      const listKey = MODEL_LIST_OF[b.model];
      if (!listKey) return row;
      return <ModelSelect key={key} initial={m} list={MODEL_LISTS[listKey]} />;
    }
    case "upload":
      return <div key={key}>{renderUpload(b.upload, state, undefined, tutorial?.("upload"))}</div>;
    case "uploadRow":
      return (
        <div key={key} className="flex w-full gap-2">
          {b.uploads.map((u, i) => (
            <div key={i} className="min-w-0 flex-1">
              {renderUpload(u, state, undefined, tutorial?.(`upload-${i}`))}
            </div>
          ))}
        </div>
      );
    case "frames": {
      const filled = state === "filled";
      return (
        <CreationPanelGroup key={key}>
          {b.multi ? (
            filled ? (
              <CreationPanelFrames images={[IMG, IMG, IMG, IMG, IMG]} onReset={noop} />
            ) : (
              renderUpload(b.uploads![0]!, state)
            )
          ) : (
            <CreationPanelGroup.Row>
              {b.uploads!.map((u, i) => (
                <div key={i} className="min-w-0 flex-1">
                  {renderUpload(u, state, undefined, tutorial?.(`frame-${i}`))}
                </div>
              ))}
              {filled ? (
                <span className="absolute left-1/2 top-1/2 z-[2] -translate-x-1/2 -translate-y-1/2">
                  <Button variant="secondary-black" size="xs" isIconOnly aria-label="Swap frames">
                    <SwitchLineIcon />
                  </Button>
                </span>
              ) : null}
            </CreationPanelGroup.Row>
          )}
          <MultiFrameRow on={!!b.multi} onHelp={tutorial?.("multi-frame")} />
        </CreationPanelGroup>
      );
    }
    case "prompt": {
      const filled = state === "filled" && b.filledValue != null;
      if (b.omni) {
        // 全能参考的提示词一般跟在上传区后面，由 OmniSplit 渲染（素材、清空、放大都有状态）；这里只是单独使用时的兜底
        return <MentionTextArea key={key} title={b.title ?? "Prompt"} height="fill" references={state === "filled" ? b.references : []} placeholder={b.placeholder} defaultValue={filled ? b.filledValue : undefined} footer={<MentionButton />} />;
      }
      const textarea = (
        <TextArea
          title={b.title ?? "Prompt"}
          height="fill"
          isRequired={b.required}
          placeholder={b.placeholder}
          defaultValue={filled ? b.filledValue : undefined}
          maxLength={b.maxLength}
          isResizable={!b.omni}
          headerEnd={
            b.tutorial ? (
              <TextAreaAction icon={<HelpFillIcon />} onPress={tutorial?.("prompt") ?? noop}>
                Tutorial
              </TextAreaAction>
            ) : undefined
          }
          footer={
            b.optimize ? (
              <Button variant="outline" size="xs" startIcon={<OptimizeLineIcon />}>
                AI optimize
              </Button>
            ) : undefined
          }
        />
      );
      if (!b.templates) return <div key={key} className="contents">{textarea}</div>;
      return (
        <CreationPanelGroup key={key} className="min-h-0 flex-1">
          {textarea}
          <CreationPanelItem appearance="footer" icon={<StyleFillIcon />} title="Templates" onPress={noop} />
        </CreationPanelGroup>
      );
    }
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
            {["A", "B"].map((s) => (
              <div key={s} className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="px-1 typo-body-12-400 text-foreground-tertiary">Speaker {s}</span>
                <CreationPanelItem icon={<VolumeLineIcon />} title={`Voice ${s}`} onPress={noop} />
              </div>
            ))}
          </div>
          {[0, 1].map((i) => (
            <TextArea
              key={i}
              variant="speech"
              aria-label={`Dialog ${i + 1}`}
              placeholder="Type here... Highlight text or type tags like [Cheerful] to add emotion."
              headerStart={
                <Button variant="outline" size="xs" startIcon={<ProfileLineIcon />} endIcon={<DownSmallLineIcon />}>
                  Speaker A
                </Button>
              }
              headerEnd={
                <Button variant="ghost" size="xs" isIconOnly aria-label="Remove dialog">
                  <CloseLineIcon />
                </Button>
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
      return (
        <div key={key} className="flex h-[143px] w-full gap-2">
          <div className="w-[143px] shrink-0">{renderUpload({ media: "image", title: "Add Images", height: 143, assets: true }, state)}</div>
          <img src={TUTORIAL_IMAGE} alt="How to Use Image Editing" className="h-full min-w-0 flex-1 rounded-xl object-cover" />
        </div>
      );
  }
}

/**
 * 全能参考：上传区 + 提示词有状态（Figma CreationPanel「提示词区」注释）——
 * 清空（↻）清掉面板里的图片、视频、音频和文字，悬停提示 Clear all inputs；清空和右下角放大按钮有内容后才显示；
 * 右下角按钮点一下提示词放大占满内容区，再点还原。
 */
function OmniSplit({
  upload,
  prompt,
  state,
  tutorial,
  initialFiles,
}: {
  upload: UploadSpec;
  prompt: Extract<Block, { kind: "prompt" }>;
  state: State;
  tutorial?: TutorialOpener;
  initialFiles?: UploadFile[];
}) {
  const [files, setFiles] = useState<UploadFile[]>(() => initialFiles ?? (state === "filled" ? (upload.filled ?? []) : []));
  const [text, setText] = useState(() => (state === "filled" ? (prompt.filledValue ?? "") : ""));
  const hasContent = files.length > 0 || text.trim() !== "";
  return (
    <CreationPanelSplit
      top={renderUpload(upload, state, undefined, tutorial?.("upload"), { files, onFilesChange: setFiles })}
      bottom={
        <MentionTextArea
          title={prompt.title ?? "Prompt"}
          height="fill"
          references={toReferences(files)}
          placeholder={prompt.placeholder}
          value={text}
          onChange={setText}
          footer={
            <>
              <MentionButton />
              {hasContent ? (
                <Tooltip content="Clear all inputs">
                  <Button
                    variant="secondary"
                    size="xs"
                    isIconOnly
                    aria-label="Clear all inputs"
                    onPress={() => {
                      setFiles([]);
                      setText("");
                    }}
                  >
                    <ResetLineIcon />
                  </Button>
                </Tooltip>
              ) : null}
            </>
          }
          footerEnd={hasContent ? <CreationPanelExpandButton /> : null}
        />
      }
    />
  );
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

/** 上传区后面紧跟提示词时，两者放进 CreationPanelSplit：素材多时上传区内部滚动、分界线可拖（Web UI A018「拖拽交互」） */
function renderBlocks(blocks: Block[], state: State, tutorial?: TutorialOpener, initialFiles?: UploadFile[]): ReactNode[] {
  const out: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]!;
    const next = blocks[i + 1];
    if (next?.kind === "prompt" && (b.kind === "upload" || b.kind === "uploadRow" || b.kind === "frames" || b.kind === "imageEdit")) {
      out.push(
        next.omni && b.kind === "upload" ? (
          <OmniSplit key={`${i}-${state}`} upload={b.upload} prompt={next} state={state} tutorial={tutorial} initialFiles={initialFiles} />
        ) : (
          <CreationPanelSplit key={i} top={renderBlock(b, state, i, tutorial)} bottom={renderBlock(next, state, i + 1, tutorial)} />
        ),
      );
      i++;
      continue;
    }
    out.push(renderBlock(b, state, i, tutorial));
  }
  return out;
}

/** 示例「素材多时」：12 张图（同 Web UI A018「拖拽交互」稿） */
const OVERFLOW_FILES: UploadFile[] = Array.from({ length: 12 }, (_, i) => ({
  id: `o${i + 1}`,
  type: "image",
  url: i % 4 === 3 ? IMG : withBase(`/visual/upload-sample-r2v-${(i % 4) + 1}.jpg`),
  label: `Image ${i + 1}`,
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

/**
 * 按 spec 渲染一种生成功能的面板（文档示例与视觉比对共用）。
 * 交互与 Figma 生成页（3009:106337）一致：点顶部按钮打开功能菜单；点设置按钮 / 参数摘要从底部操作栏向上弹出浮层。
 */
export function CreationPanelPreset({
  id,
  state = "default",
  className = "h-[852px] w-[460px]",
  files,
}: {
  id: string;
  state?: State;
  className?: string;
  /** 全能参考的初始素材（示例「素材多时」用） */
  files?: UploadFile[];
}) {
  // 顶部功能菜单可以切换：选中另一个功能就换成那个功能的面板（菜单项 id 与 PANELS 的 id 一致）
  const [currentId, setCurrentId] = useState(id);
  const spec = PANELS.find((p) => p.id === currentId) ?? PANELS[0]!;
  // 只有初始那一种功能沿用传入的 state；切换到别的功能时显示它的默认状态
  const filled = state === "filled" && currentId === id && Boolean(spec.hasFilled);
  // 点 Tutorial 在面板右侧打开教程浮窗（顶部对齐被点的按钮）；关闭时保留内容，等退场动画播完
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
  return (
    <CreationPanel
      className={className}
      header={
        <Dropdown>
          <CreationPanelHeader icon={spec.header.icon}>{spec.header.title}</CreationPanelHeader>
          <CreationFunctionMenu
            aria-label="Functions"
            selectionMode="single"
            selectedKeys={[fnId]}
            onAction={(key) => {
              const next = String(key);
              if (next !== fnId && PANELS.some((p) => p.id === next)) setCurrentId(next);
            }}
          >
            {functions.map((f) => (
              <CreationFunctionItem key={f.id} id={f.id} icon={f.icon}>
                {f.label}
              </CreationFunctionItem>
            ))}
          </CreationFunctionMenu>
        </Dropdown>
      }
      footer={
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
          {/* 未填写只显示 Generate 且不可点；填好后显示本次积分（示例 150；Relax 模式不传 cost） */}
          <GenerateButton className="flex-1" isDisabled={!filled || spec.filledGenerateDisabled} cost={filled && !spec.filledGenerateDisabled ? 150 : undefined} />
        </>
      }
    >
      {renderBlocks(spec.blocks, filled ? "filled" : "default", openTutorial, currentId === id ? files : undefined)}
      {guide && tutorial ? (
        <CreationTutorialPopover
          isOpen={tutorialOpen}
          onOpenChange={setTutorialOpen}
          anchor={tutorialAnchor}
          title={guide.title}
          image={tutorialImage(tutorial)}
          items={guide.tips}
          excludedItems={guide.excluded}
        />
      ) : null}
    </CreationPanel>
  );
}

/* ── code（与 render 同一份 spec） ─────────────────────────────────────── */

const ind = (s: string, n: number) => s.replace(/^/gm, " ".repeat(n));
const attr = (name: string, v: unknown) => (v == null || v === false ? "" : v === true ? ` ${name}` : typeof v === "number" ? ` ${name}={${v}}` : ` ${name}="${v}"`);

function uploadCode(u: UploadSpec, index?: number) {
  return `<Upload media="${u.media}"${attr("title", u.title)}${attr("height", u.height)}${attr("aspectRatio", u.aspectRatio)}${attr("maxFiles", u.maxFiles)}${index && index > 1 ? ` index={${index}}` : ""}${u.assets ? " onChooseFromAssets={openAssets}" : ""}${u.tutorial ? " onTutorialPress={openTutorial}" : ""} />`;
}

function blockCode(b: Block): string {
  switch (b.kind) {
    case "model": {
      const m: Model = MODELS[b.model];
      const item = `<CreationPanelItem\n  thumbnail={${m.thumbCode}}\n  title="${m.title}"${m.isNew ? '\n  tag={<Tag size="xs" variant="soft" color="accent">NEW</Tag>}' : ""}\n  description="${m.description}"${m.styleModel ? "\n  descriptionIcon={<StyleFillIcon />}" : ""}\n  onPress={() => {}}\n/>`;
      if (!MODEL_LIST_OF[b.model]) return item.replace("onPress={() => {}}", "onPress={openStyles}");
      const row = `{/* 行上显示当前选中的模型：current = models.find((m) => m.id === model) */}\n<CreationPanelItem\n  thumbnail={current.logo}\n  title={current.name}\n  tag={current.isNew ? <Tag size="xs" variant="soft" color="accent">NEW</Tag> : undefined}\n  description={current.description}\n  onPress={() => {}}\n/>`;
      return `{/* 点模型行：列表在行下方 4px 弹出、与行同宽、最大高度 355 */}\n<Dropdown>\n${ind(row, 2)}\n  <CreationModelMenu aria-label="Model" selectionMode="single" disallowEmptySelection selectedKeys={[model]} onSelectionChange={(k) => setModel([...k][0])}>\n    {models.map((m) => (\n      <DropdownItem key={m.id} id={m.id} thumbnail={m.logo} title={m.name} tag={m.isNew ? <Tag size="xs" variant="soft" color="accent">NEW</Tag> : undefined} description={m.description} />\n    ))}\n  </CreationModelMenu>\n</Dropdown>`;
    }
    case "upload":
      return uploadCode(b.upload);
    case "uploadRow":
      return `<div className="flex w-full gap-2">\n${b.uploads.map((u) => ind(`<div className="min-w-0 flex-1">${uploadCode(u)}</div>`, 2)).join("\n")}\n</div>`;
    case "frames": {
      const row = '<CreationPanelItem\n  appearance="attached"\n  icon={<MoreFramesLineIcon />}\n  title="Multi-Frame Mode"\n  titleIcon={<HelpFillIcon />}\n  endContent={<Switch size="sm" aria-label="Multi-Frame Mode" isSelected={isMultiFrame} onChange={setMultiFrame} />}\n/>';
      const top = b.multi
        ? `{frames.length ? <CreationPanelFrames images={frames} onReset={resetFrames} /> : ${uploadCode(b.uploads![0]!)}}`
        : `<CreationPanelGroup.Row>\n${b.uploads!.map((u) => ind(`<div className="min-w-0 flex-1">${uploadCode(u)}</div>`, 2)).join("\n")}\n  {/* 两帧都有时显示交换按钮 */}\n  <span className="absolute left-1/2 top-1/2 z-[2] -translate-x-1/2 -translate-y-1/2">\n    <Button variant="secondary-black" size="xs" isIconOnly aria-label="Swap frames"><SwitchLineIcon /></Button>\n  </span>\n</CreationPanelGroup.Row>`;
      return `<CreationPanelGroup>\n${ind(top, 2)}\n${ind(row, 2)}\n</CreationPanelGroup>`;
    }
    case "prompt": {
      if (b.omni) {
        // 全能参考：MentionTextArea（输入 @ 或点 @ 按钮引用已上传素材，值里写成 @Image1）；清空、放大有内容后才显示
        return `<MentionTextArea\n  title="${b.title ?? "Prompt"}"\n  height="fill"\n  references={references} // 由已上传素材生成：{ id, type, label: "Image1", thumbnail, src, duration }\n  value={prompt}\n  onChange={setPrompt}\n  placeholder="${b.placeholder}"\n  footer={\n    <>\n      <MentionButton />\n      {/* 清空：清掉面板里的素材和文字 */}\n      {hasContent ? (\n        <Tooltip content="Clear all inputs">\n          <Button variant="secondary" size="xs" isIconOnly aria-label="Clear all inputs" onPress={clearAll}><ResetLineIcon /></Button>\n        </Tooltip>\n      ) : null}\n    </>\n  }\n  {/* 右下角放大 / 还原 */}\n  footerEnd={hasContent ? <CreationPanelExpandButton /> : null}\n/>`;
      }
      const footer = b.optimize ? '\n  footer={<Button variant="outline" size="xs" startIcon={<OptimizeLineIcon />}>AI optimize</Button>}' : "";
      const ta = `<TextArea\n  title="${b.title ?? "Prompt"}"\n  height="fill"\n  isResizable${b.required ? "\n  isRequired" : ""}${b.tutorial ? "\n  headerEnd={<TextAreaAction icon={<HelpFillIcon />}>Tutorial</TextAreaAction>}" : ""}${b.maxLength ? `\n  maxLength={${b.maxLength}}` : ""}\n  placeholder="${b.placeholder}"${footer}\n/>`;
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
      headerEnd={<Button variant="ghost" size="xs" isIconOnly aria-label="Remove dialog"><CloseLineIcon /></Button>}
    />
  ))}
  <div className="flex w-full gap-1">
    <Button variant="secondary" size="md" startIcon={<PlusLineIcon />} className="flex-1">Add Dialog</Button>
    <Button variant="secondary" size="md" isIconOnly aria-label="Paste script"><ClipboardLineIcon /></Button>
  </div>
</div>`;
    case "imageEdit":
      return `<div className="flex h-[143px] w-full gap-2">
  <div className="w-[143px] shrink-0">
    <Upload media="image" title="Add Images" height={143} onChooseFromAssets={openAssets} />
  </div>
  {/* 教程视频封面 */}
  <img src={tutorialCoverUrl} alt="How to Use Image Editing" className="h-full min-w-0 flex-1 rounded-xl object-cover" />
</div>`;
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
</CreationPanel>`;
}

/** 与 renderBlocks 一致：上传区后面紧跟提示词时包进 CreationPanelSplit */
function blocksCode(blocks: Block[]): string {
  const out: string[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i]!;
    const next = blocks[i + 1];
    if (next?.kind === "prompt" && (b.kind === "upload" || b.kind === "uploadRow" || b.kind === "frames" || b.kind === "imageEdit")) {
      const top = b.kind === "upload" && next.omni ? uploadCode(b.upload).replace(" />", " files={files} onFilesChange={setFiles} />") : blockCode(b);
      out.push(ind(`<CreationPanelSplit\n  top={\n${ind(top, 4)}\n  }\n  bottom={\n${ind(blockCode(next), 4)}\n  }\n/>`, 2));
      i++;
      continue;
    }
    out.push(ind(blockCode(b), 2));
  }
  return out.join("\n");
}

/* ── docs ─────────────────────────────────────────────────────────────── */

function CreationPanelPlayground() {
  return (
    <Playground
      minHeight="min-h-[900px]"
      canvas="page"
      defaults={{ type: "image-to-video", state: "default" as State }}
      controls={[
        { prop: "type", type: "select", options: PANELS.map((p) => p.id) },
        { prop: "state", type: "segmented", options: (v) => (PANELS.find((p) => p.id === v.type)?.hasFilled ? (["default", "filled"] as State[]) : (["default"] as State[])) },
      ]}
      code={(v) => panelCode(v.type)}
    >
      {(v) => <CreationPanelPreset key={`${v.type}-${v.state}`} id={v.type} state={v.state} />}
    </Playground>
  );
}

export const creationPanelDocs: ComponentDocs = {
  compare: PANELS.flatMap((p) => [`creation-panel-${p.id}`, ...(p.hasFilled ? [`creation-panel-${p.id}-filled`] : [])]),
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
      title: "素材多时：上传区内部滚动，分界线可拖",
      description:
        "上传区后面紧跟提示词时用 CreationPanelSplit：提示词占满剩余高度、最小 120；素材放不下时上传区在内部滚动（滚动条在面板右侧留白里），两者之间的间隙变成分界线——悬停显示 2px 的线、光标变成上下移动，往下拖露出更多素材，往上拖提示词变高。也可以 Tab 聚焦后用 ↑ / ↓ 调整。",
      center: true,
      code: `<CreationPanelSplit
  top={<Upload media="r2v" maxFiles={20} files={files} onFilesChange={setFiles} />}
  bottom={<TextArea title="Prompt" height="fill" footer={…} footerEnd={hasContent ? <CreationPanelExpandButton /> : null} />}
/>`,
      render: () => <CreationPanelPreset id="omni-reference" files={OVERFLOW_FILES} />,
    },
    {
      id: "parts",
      title: "组成部分",
      description: "顶部功能切换、选择行（filled / attached / footer）、参数摘要、提示、多帧缩略图、素材引用 Shot。",
      code: `<CreationPanelHeader icon={<ImageToVideoLineIcon />}>Image to Video</CreationPanelHeader>
<CreationPanelItem icon={<VolumeLineIcon />} title="Choose a voice" onPress={openVoices} />
<CreationPanelParams items={[{ icon: <RadioAutoLineIcon />, label: "Auto" }, { icon: <DurationLineIcon />, label: "5s" }]} onPress={openSettings} />
<CreationPanelTip>Upscaler V1 has been upgraded to V2 for better quality.</CreationPanelTip>
<p>A robot dancing in neon lights. <Shot thumbnail={imageUrl}>Image1</Shot></p>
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
            A robot dancing in neon lights. <Shot thumbnail={IMG}>Image1</Shot> A robot dancing in neon lights. <Shot isDisabled>Video1</Shot>
          </p>
        </div>
      ),
    },
    ...partsExamples,
  ],
};
