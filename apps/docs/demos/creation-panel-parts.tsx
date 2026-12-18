"use client";

/**
 * CreationPanel 配套部件的文档示例：功能切换菜单（Web / 移动端）、参数与开关浮层、移动端底部输入条、移动端抽屉。
 * Figma：BusinessComponents / CreationPanel 区块的 Web（2955:75965）与 Mobile（2955:75966）。
 * 视觉比对页也用这里的静态渲染（FunctionMenuStatic / VideoSettingsPanel / TogglesPanel / ChatBoxStatic）。
 */

import {
  AddImagesLineIcon,
  AdjustLineIcon,
  AssetsLineIcon,
  HelpFillIcon,
  MoreFramesLineIcon,
  CharacterToVideoLineIcon,
  DurationLineIcon,
  FramesToVideoLineIcon,
  ImageEditingLineIcon,
  ImageToVideoLineIcon,
  RadioAutoLineIcon,
  ReferenceToVideoLineIcon,
  Ratio16x9LineIcon,
  Ratio1x1LineIcon,
  Ratio3x4LineIcon,
  Ratio4x3LineIcon,
  Ratio9x16LineIcon,
  Resolution720pLineIcon,
  TalkingAvatarLineIcon,
  TextToImageFillIcon,
  TextToSpeechFillIcon,
  TextToVideoFillIcon,
  UpscaleLineIcon,
  VideoToVideoLineIcon,
} from "@domoai/icons";
import { BytedanceIcon, DomoAILogo } from "@domoai/icons/brand";
import {
  Button,
  ColorSwatchPicker,
  CreationChatBox,
  CreationChatBoxFunctionButton,
  CreationFrameAdd,
  CreationFrameImage,
  CreationFramePrompt,
  CreationFramePromptPopover,
  CreationFramesRail,
  CreationFrameTransition,
  CreationPanel,
  CreationPanelGroup,
  CreationPanelItem,
  CreationModelMenu,
  DropdownItem,
  DropdownMenu,
  Switch,
  Tag,
  Upload,
  CreationFunctionItem,
  CreationFunctionMenu,
  CreationFunctionSection,
  CreationPanelHeader,
  CreationPanelParams,
  CreationSettingsDivider,
  CreationSettingsPanel,
  CreationSettingsPopover,
  CreationSettingsSection,
  CreationSettingsToggle,
  KEYING_COLORS,
  Dropdown,
  Popover,
  SelectionGroup,
  CreationFooterMobile,
  CreationParamsDrawer,
  GenerateButton,
  ParamsCapsule,
  type CreationParamValue,
} from "@domoai/ui";
import { useState, type ReactNode } from "react";
import { withBase } from "../lib/base-path";
import type { Example } from "./types";

const FRAME_IMG = withBase("/visual/upload-sample-image.jpg");
const LONG_PROMPT = "Please describe the content between the two frames. Please describe the content between the two frames.";

/* ── 功能列表 ─────────────────────────────────────────────────────────── */

type FunctionDef = { id: string; label: string; icon: ReactNode };
const fnOf = (list: FunctionDef[], ids: string[]) => ids.map((id) => list.find((f) => f.id === id)!);

/** Web 功能菜单（Figma DropdownMenuWeb AI Video 15625:137931）：Omni Reference 排第一，2 列 × 5 行 */
export const VIDEO_FUNCTIONS: FunctionDef[] = [
  { id: "omni-reference", label: "Omni Reference", icon: <ReferenceToVideoLineIcon /> },
  { id: "image-to-video", label: "Image to Video", icon: <ImageToVideoLineIcon /> },
  { id: "frames-to-video", label: "Frames to Video", icon: <FramesToVideoLineIcon /> },
  { id: "character-to-video", label: "Character to Video", icon: <CharacterToVideoLineIcon /> },
  { id: "video-to-video", label: "Video to Video", icon: <VideoToVideoLineIcon /> },
  { id: "text-to-video", label: "Text to Video", icon: <TextToVideoFillIcon /> },
  { id: "talking-avatar", label: "Talking Avatar", icon: <TalkingAvatarLineIcon /> },
  { id: "text-to-speech", label: "Text to Speech", icon: <TextToSpeechFillIcon /> },
  { id: "video-upscale", label: "Video Upscale", icon: <UpscaleLineIcon /> },
];
/** Web 功能菜单（Figma DropdownMenuWeb AI Image 3036:144603）：Image Editing 排第一 */
export const IMAGE_FUNCTIONS: FunctionDef[] = [
  { id: "image-editing", label: "Image Editing", icon: <ImageEditingLineIcon /> },
  { id: "text-to-image", label: "Text to Image", icon: <TextToImageFillIcon /> },
  { id: "image-upscale", label: "Image Upscaler", icon: <UpscaleLineIcon /> },
];
/** 移动端功能菜单（Figma 2939:61932，未改版）：没有 Omni Reference，图片组 Text to Image 在前 */
const MOBILE_VIDEO_FUNCTIONS = VIDEO_FUNCTIONS.filter((f) => f.id !== "omni-reference");
const MOBILE_IMAGE_FUNCTIONS = fnOf(IMAGE_FUNCTIONS, ["text-to-image", "image-editing", "image-upscale"]);
/** 移动端菜单里的叫法（Figma：Video Upscale / Image Upscale） */
const mobileLabel = (label: string) => label.replace("Upscaler", "Upscale");

const noop = () => {};

/** Web：面板顶部按钮 + 功能卡片菜单 */
function WebFunctionSwitcher() {
  const [current, setCurrent] = useState("image-to-video");
  const fn = [...VIDEO_FUNCTIONS, ...IMAGE_FUNCTIONS].find((f) => f.id === current)!;
  const list = VIDEO_FUNCTIONS.some((f) => f.id === current) ? VIDEO_FUNCTIONS : IMAGE_FUNCTIONS;
  return (
    <div className="w-[460px]">
      <Dropdown>
        <CreationPanelHeader icon={fn.icon}>{fn.label}</CreationPanelHeader>
        <CreationFunctionMenu aria-label="AI Video" selectionMode="single" selectedKeys={[current]} onAction={(k) => setCurrent(String(k))}>
          {list.map((f) => (
            <CreationFunctionItem key={f.id} id={f.id} icon={f.icon}>
              {f.label}
            </CreationFunctionItem>
          ))}
        </CreationFunctionMenu>
      </Dropdown>
    </div>
  );
}

/** 移动端：底部输入条左侧功能按钮 + 分组菜单 */
function MobileFunctionSwitcher() {
  const [current, setCurrent] = useState("image-to-video");
  const fn = [...VIDEO_FUNCTIONS, ...IMAGE_FUNCTIONS].find((f) => f.id === current)!;
  return (
    <div className="w-[375px]">
      <CreationChatBox
        functionIcon={fn.icon}
        functionLabel={fn.label}
        onPress={noop}
        onSubmit={noop}
        functionButton={
          <Dropdown>
            <CreationChatBoxFunctionButton icon={fn.icon} label={fn.label} />
            <CreationFunctionMenu variant="list" aria-label="Functions" selectionMode="single" selectedKeys={[current]} onAction={(k) => setCurrent(String(k))}>
              <CreationFunctionSection title="AI Video">
                {MOBILE_VIDEO_FUNCTIONS.map((f) => (
                  <CreationFunctionItem key={f.id} id={f.id} icon={f.icon}>
                    {mobileLabel(f.label)}
                  </CreationFunctionItem>
                ))}
              </CreationFunctionSection>
              <CreationFunctionSection title="AI Image">
                {MOBILE_IMAGE_FUNCTIONS.map((f) => (
                  <CreationFunctionItem key={f.id} id={f.id} icon={f.icon}>
                    {mobileLabel(f.label)}
                  </CreationFunctionItem>
                ))}
              </CreationFunctionSection>
            </CreationFunctionMenu>
          </Dropdown>
        }
      />
    </div>
  );
}

/* ── 参数 / 开关 ──────────────────────────────────────────────────────── */

export const RATIOS = [
  { id: "auto", label: "Auto", icon: <RadioAutoLineIcon /> },
  { id: "3:4", label: "3:4", icon: <Ratio3x4LineIcon /> },
  { id: "4:3", label: "4:3", icon: <Ratio4x3LineIcon /> },
  { id: "9:16", label: "9:16", icon: <Ratio9x16LineIcon /> },
  { id: "16:9", label: "16:9", icon: <Ratio16x9LineIcon /> },
  { id: "1:1", label: "1:1", icon: <Ratio1x1LineIcon /> },
];
const opts = (ids: string[]) => ids.map((id) => ({ id, label: id }));

/** 参数面板内容（Figma 6353:54355：Ratio / Duration 4–15s / Resolution / Audio） */
export function VideoSettingsContent() {
  return (
    <>
      <CreationSettingsSection label="Ratio">
        <SelectionGroup type="selectableCard" aria-label="Ratio" defaultValue="auto" options={RATIOS} />
      </CreationSettingsSection>
      <CreationSettingsSection label="Duration">
        <SelectionGroup type="selectableCard" aria-label="Duration" columns={6} defaultValue="5s" options={opts(["4s", "5s", "6s", "7s", "8s", "9s", "10s", "11s", "12s", "13s", "14s", "15s"])} />
      </CreationSettingsSection>
      <CreationSettingsSection label="Resolution">
        <SelectionGroup type="selectableCard" aria-label="Resolution" defaultValue="720P" options={opts(["480P", "720P", "1080P", "4K"])} />
      </CreationSettingsSection>
      <CreationSettingsSection label="Audio">
        <SelectionGroup type="selectableCard" aria-label="Audio" defaultValue="On" options={opts(["On", "Off"])} />
      </CreationSettingsSection>
    </>
  );
}

/** 开关面板内容（Figma 2688:6637） */
export function TogglesContent() {
  const [keying, setKeying] = useState(true);
  return (
    <>
      <CreationSettingsToggle title="No Watermark" defaultSelected />
      <CreationSettingsToggle title="Relax Mode" info="Generate without spending credits. Queues may be longer." />
      <CreationSettingsDivider />
      <CreationSettingsToggle title="Lip Sync" info="Sync the character’s lips to the audio." />
      <CreationSettingsToggle title="Subject Only" info="Keep only the main subject and remove the background." />
      <CreationSettingsToggle title="Screen Keying" info="Replace the background with a solid color for keying." isSelected={keying} onChange={setKeying} />
      {keying ? <ColorSwatchPicker aria-label="Keying color" defaultValue={KEYING_COLORS[0]} /> : null}
    </>
  );
}

function ParamsPopoverDemo() {
  return (
    <div className="flex items-center gap-1">
      <Popover>
        <Button variant="secondary" size="lg" isIconOnly aria-label="More settings">
          <AdjustLineIcon />
        </Button>
        <CreationSettingsPopover size="sm" aria-label="More settings" className="w-[260px]">
          <TogglesContent />
        </CreationSettingsPopover>
      </Popover>
      <Popover>
        <CreationPanelParams items={[{ icon: <RadioAutoLineIcon />, label: "Auto" }, { icon: <DurationLineIcon />, label: "5s" }, { icon: <Resolution720pLineIcon />, label: "720P" }]} />
        <CreationSettingsPopover aria-label="Video settings" className="w-[444px]">
          <VideoSettingsContent />
        </CreationSettingsPopover>
      </Popover>
    </div>
  );
}

/* ── 手机端参数抽屉（Figma 参数抽屉 · Parameters 16028:9090 / · Options 16028:9233） ─────────── */

/** 手机端参数：比例（id，"auto" 在胶囊里不显示）、时长、分辨率。 */
export interface MobileParams {
  ratio: string;
  duration: string;
  resolution: string;
}

/** 参数抽屉的选项。比例、时长同 Figma 参数抽屉；分辨率与底部胶囊的 720P 一致（Figma 抽屉示例写的是图片的 2K / 4K）。 */
export const MOBILE_PARAM_OPTIONS = {
  ratio: RATIOS,
  duration: opts(["5s", "10s", "20s", "30s", "60s"]),
  resolution: opts(["720P", "1080P"]),
};

/** 胶囊里显示的参数（顺序 比例 → 时长 → 分辨率）。 */
export const capsuleParams = (p: MobileParams): CreationParamValue[] => [
  { id: "ratio", value: p.ratio },
  { id: "duration", value: p.duration },
  { id: "resolution", value: p.resolution },
];

/** 参数抽屉 Parameters 页：比例 / 时长 / 分辨率，每组 标题 + SelectionGroup（受控，选了胶囊跟着变）。 */
export function MobileParamsContent({
  value,
  onChange,
  options = MOBILE_PARAM_OPTIONS,
}: {
  value: MobileParams;
  onChange: (next: MobileParams) => void;
  options?: typeof MOBILE_PARAM_OPTIONS;
}) {
  return (
    <>
      <CreationSettingsSection label="Ratio">
        <SelectionGroup type="selectableCard" aria-label="Ratio" value={value.ratio} onChange={(ratio) => onChange({ ...value, ratio })} options={options.ratio} />
      </CreationSettingsSection>
      <CreationSettingsSection label="Duration">
        <SelectionGroup type="selectableCard" aria-label="Duration" value={value.duration} onChange={(duration) => onChange({ ...value, duration })} options={options.duration} />
      </CreationSettingsSection>
      <CreationSettingsSection label="Resolution">
        <SelectionGroup type="selectableCard" aria-label="Resolution" value={value.resolution} onChange={(resolution) => onChange({ ...value, resolution })} options={options.resolution} />
      </CreationSettingsSection>
    </>
  );
}

/** 单独的参数抽屉：点参数胶囊打开（Parameters 默认；Options 是开关，同电脑端设置按钮的开关浮层）。 */
function MobileSettingsDrawerDemo() {
  const [open, setOpen] = useState(false);
  const [params, setParams] = useState<MobileParams>({ ratio: "auto", duration: "5s", resolution: "720P" });
  return (
    <>
      <ParamsCapsule params={capsuleParams(params)} onPress={() => setOpen(true)} />
      <CreationParamsDrawer
        isOpen={open}
        onOpenChange={setOpen}
        parameters={<MobileParamsContent value={params} onChange={setParams} />}
        options={<TogglesContent />}
      />
    </>
  );
}

/* ── 多帧模式（Frames to Video） ──────────────────────────────────────── */

interface Transition {
  prompt: string;
  duration: number;
}

/** 两帧之间的过渡：卡片 + 右侧提示词编辑浮层（Save 才写回，Reset 清空草稿） */
function TransitionEditor({ value, onChange }: { value: Transition; onChange: (t: Transition) => void }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  return (
    <Popover
      isOpen={open}
      onOpenChange={(o) => {
        if (o) setDraft(value);
        setOpen(o);
      }}
    >
      <CreationFrameTransition prompt={value.prompt} duration={`${value.duration}s`} />
      <CreationFramePromptPopover
        prompt={draft.prompt}
        onPromptChange={(prompt) => setDraft({ ...draft, prompt })}
        duration={draft.duration}
        onDurationChange={(duration) => setDraft({ ...draft, duration })}
        onReset={() => setDraft({ prompt: "", duration: 5 })}
        onSave={() => {
          onChange(draft);
          setOpen(false);
        }}
      />
    </Popover>
  );
}

/** 面板 + 右侧帧轨道（Figma 生成页 3.2.5）：打开 Multi-Frame Mode 才显示轨道 */
function MultiFrameDemo() {
  const [multi, setMulti] = useState(true);
  const [frames, setFrames] = useState<string[]>([FRAME_IMG, FRAME_IMG]);
  const [transitions, setTransitions] = useState<Transition[]>([{ prompt: LONG_PROMPT, duration: 5 }]);
  const addFrame = () => {
    if (frames.length >= 8) return;
    setFrames([...frames, FRAME_IMG]);
    setTransitions([...transitions, { prompt: "", duration: 5 }]);
  };
  const removeFrame = (i: number) => {
    setFrames(frames.filter((_, j) => j !== i));
    setTransitions(transitions.filter((_, j) => j !== Math.max(0, i - 1)));
  };
  return (
    <div className="flex items-start gap-2">
      <CreationPanel
        className="h-[852px] w-[460px]"
        header={<CreationPanelHeader icon={<FramesToVideoLineIcon />}>Frames to Video</CreationPanelHeader>}
        footer={
          <Button variant="primary" size="lg" className="flex-1" isDisabled={frames.length < 2}>
            Generate
          </Button>
        }
      >
        <CreationPanelItem thumbnail={<DomoAILogo variant="icon" height={28} alt="" />} title="DomoAI 2.4.1" description="Lifelike motion and flawless visual consistency" onPress={noop} />
        <CreationPanelGroup>
          <Upload media="image" title="Add Multiple Frames (Max 8)" height={221} />
          <CreationPanelItem
            appearance="attached"
            icon={<MoreFramesLineIcon />}
            title="Multi-Frame Mode"
            titleIcon={<HelpFillIcon />}
            endContent={<Switch size="sm" aria-label="Multi-Frame Mode" isSelected={multi} onChange={setMulti} />}
          />
        </CreationPanelGroup>
      </CreationPanel>
      {multi ? (
        <CreationFramesRail className="h-[852px]">
          {frames.map((src, i) => (
            <div key={i} className="contents">
              {i > 0 ? (
                <TransitionEditor value={transitions[i - 1]!} onChange={(t) => setTransitions(transitions.map((x, j) => (j === i - 1 ? t : x)))} />
              ) : null}
              <CreationFrameImage src={src} alt={`Frame ${i + 1}`} label="Image 1" onRemove={() => removeFrame(i)} onEdit={noop} />
            </div>
          ))}
          <Dropdown>
            <CreationFrameAdd isDisabled={frames.length >= 8} />
            <DropdownMenu aria-label="Add frame" placement="right" offset={4} className="w-[200px] min-w-0" onAction={addFrame}>
              <DropdownItem id="upload" title="Upload Image" startContent={<AddImagesLineIcon />} />
              <DropdownItem id="assets" title="Select from Assets" startContent={<AssetsLineIcon />} />
            </DropdownMenu>
          </Dropdown>
        </CreationFramesRail>
      ) : null}
    </div>
  );
}

/* ── 视觉比对用的静态渲染 ──────────────────────────────────────────────── */

const MODEL_ITEMS: { title: string; desc: string; seedance?: boolean; isNew?: boolean }[] = [
  { title: "Seedance 2.0 Fast", desc: "Quicker generation with audio & cinematic shots", seedance: true, isNew: true },
  { title: "Seedance 2.0", desc: "1080p cinematic video with audio & multi-shot support", seedance: true, isNew: true },
  { title: "DomoAI 2.5", desc: "Audio, cinematic shots & lifelike physics", isNew: true },
  { title: "DomoAI 2.4.1 Fast", desc: "Blazing fast. Fluid results with zero fuss" },
  { title: "DomoAI 2.4.1 Advanced", desc: "Lifelike motion and flawless visual consistency" },
  { title: "DomoAI 2.4 Fast", desc: "Faster speed with better results" },
  { title: "DomoAI 2.4 Advanced", desc: "Enhanced precision and consistency" },
];

/** 模型选择下拉常开（4507:69435）：触发器 444 宽、透明 */
export function ModelMenuStatic() {
  return (
    <div className="w-[444px]">
      <Dropdown isOpen>
        <CreationPanelItem title="Trigger" onPress={noop} className="opacity-0" />
        <CreationModelMenu aria-label="Model" selectionMode="single" selectedKeys={["DomoAI 2.5"]}>
          {MODEL_ITEMS.map((m) => (
            <DropdownItem
              key={m.title}
              id={m.title}
              thumbnail={m.seedance ? <BytedanceIcon size={22} /> : <DomoAILogo variant="icon" height={28} alt="" />}
              title={m.title}
              tag={m.isNew ? <Tag size="xs" variant="soft" color="accent">NEW</Tag> : undefined}
              description={m.desc}
            />
          ))}
        </CreationModelMenu>
      </Dropdown>
    </div>
  );
}

/** MoreFramesUpload 组件集的单个变体（2888:38026） */
export function FrameTileCell({ variant, size, disabled }: { variant: "add" | "text" | "prompt" | "filled"; size: "web" | "mobile"; disabled?: boolean }) {
  const box = size === "web" ? "w-32" : "";
  if (variant === "add")
    return (
      <div className={box}>
        <CreationFrameAdd size={size} isDisabled={disabled} />
      </div>
    );
  if (variant === "text" || variant === "prompt")
    return (
      <div className={box}>
        <CreationFrameTransition size={size} prompt={variant === "prompt" ? LONG_PROMPT : undefined} duration="5s" isDisabled={disabled} />
      </div>
    );
  return (
    <div className={box}>
      <CreationFrameImage size={size} src={FRAME_IMG} label="Image 1" onRemove={noop} onEdit={noop} />
    </div>
  );
}

/** MoreFramesPrompt 组件集的单个变体（2888:38113） */
export function FramePromptCell({ filled }: { filled: boolean }) {
  return <CreationFramePrompt defaultPrompt={filled ? "A girl is talking in the street." : undefined} defaultDuration={8} />;
}


/** 菜单在 Dropdown 里常开（触发器透明），比对时按 .domo-function-menu 截图。 */
export function FunctionMenuStatic({ group }: { group: "video" | "image" | "mobile" }) {
  if (group === "mobile")
    return (
      <Dropdown isOpen>
        <Button variant="secondary" className="opacity-0">
          Trigger
        </Button>
        <CreationFunctionMenu variant="list" aria-label="Functions" selectionMode="single" selectedKeys={["image-to-video"]}>
          <CreationFunctionSection title="AI Video">
            {MOBILE_VIDEO_FUNCTIONS.map((f) => (
              <CreationFunctionItem key={f.id} id={f.id} icon={f.icon}>
                {mobileLabel(f.label)}
              </CreationFunctionItem>
            ))}
          </CreationFunctionSection>
          <CreationFunctionSection title="AI Image">
            {MOBILE_IMAGE_FUNCTIONS.map((f) => (
              <CreationFunctionItem key={f.id} id={f.id} icon={f.icon}>
                {mobileLabel(f.label)}
              </CreationFunctionItem>
            ))}
          </CreationFunctionSection>
        </CreationFunctionMenu>
      </Dropdown>
    );
  const list = group === "video" ? VIDEO_FUNCTIONS : IMAGE_FUNCTIONS;
  // 菜单与触发按钮同宽：用 460 宽的面板顶部按钮（透明）作为触发器，与产品里一致
  return (
    <div className="w-[460px]">
      <Dropdown isOpen>
        <CreationPanelHeader icon={list[0]!.icon} className="opacity-0">
          {list[0]!.label}
        </CreationPanelHeader>
        <CreationFunctionMenu aria-label="Functions" selectionMode="single" selectedKeys={[list[0]!.id]}>
          {list.map((f) => (
            <CreationFunctionItem key={f.id} id={f.id} icon={f.icon}>
              {f.label}
            </CreationFunctionItem>
          ))}
        </CreationFunctionMenu>
      </Dropdown>
    </div>
  );
}

export const VideoSettingsPanel = () => (
  <CreationSettingsPanel className="w-[444px]">
    <VideoSettingsContent />
  </CreationSettingsPanel>
);
export const TogglesPanel = () => (
  <CreationSettingsPanel size="sm" className="w-[260px]">
    <TogglesContent />
  </CreationSettingsPanel>
);
export const ChatBoxStatic = () => (
  <div className="w-[375px]">
    <CreationChatBox functionIcon={<ImageToVideoLineIcon />} functionLabel="Image to Video" onPress={noop} onSubmit={noop} />
  </div>
);

/* ── 文档示例 ─────────────────────────────────────────────────────────── */

export const partsExamples: Example[] = [
  {
    id: "function-switcher",
    title: "功能切换（Web）",
    description: "面板顶部按钮作为 Dropdown 触发器，菜单是两列功能卡片（Figma ControlPanelFunction）：选中 accent-soft，悬停 surface-tertiary。AI Video 和 AI Image 各自一份列表。",
    center: true,
    code: `<Dropdown>
  <CreationPanelHeader icon={<ImageToVideoLineIcon />}>Image to Video</CreationPanelHeader>
  <CreationFunctionMenu aria-label="AI Video" selectionMode="single" selectedKeys={[current]} onAction={(k) => setCurrent(String(k))}>
    <CreationFunctionItem id="image-to-video" icon={<ImageToVideoLineIcon />}>Image to Video</CreationFunctionItem>
    <CreationFunctionItem id="frames-to-video" icon={<FramesToVideoLineIcon />}>Frames to Video</CreationFunctionItem>
    {/* … */}
  </CreationFunctionMenu>
</Dropdown>`,
    render: () => <WebFunctionSwitcher />,
  },
  {
    id: "mobile-chatbox",
    title: "移动端：底部输入条 + 功能菜单",
    description: "左侧是当前功能按钮（点开分组菜单），输入条点按打开创作抽屉，右侧是生成按钮。底色为 80% background-secondary + 背景模糊（Figma 写死的 1F1F1F 80% 未绑变量，代码用同色的语义 Token）。",
    center: true,
    code: `<CreationChatBox
  functionIcon={<ImageToVideoLineIcon />}
  functionLabel="Image to Video"
  onPress={openComposer}
  onSubmit={generate}
  functionButton={
    <Dropdown>
      <CreationChatBoxFunctionButton icon={<ImageToVideoLineIcon />} label="Image to Video" />
      <CreationFunctionMenu variant="list" aria-label="Functions" selectionMode="single" selectedKeys={[current]} onAction={…}>
        <CreationFunctionSection title="AI Video">
          <CreationFunctionItem id="image-to-video" icon={<ImageToVideoLineIcon />}>Image to Video</CreationFunctionItem>
          {/* … */}
        </CreationFunctionSection>
        <CreationFunctionSection title="AI Image">…</CreationFunctionSection>
      </CreationFunctionMenu>
    </Dropdown>
  }
/>`,
    render: () => <MobileFunctionSwitcher />,
  },
  {
    id: "settings",
    title: "参数与开关浮层",
    description: "参数摘要按钮弹出参数面板（每组：标题 + SelectionGroup；时长多时用 columns 换行）；设置按钮弹出开关面板（Info 图标悬停显示说明，Screen Keying 打开后显示颜色选择）。",
    center: true,
    code: `<Popover>
  <Button variant="secondary" size="lg" isIconOnly aria-label="More settings"><AdjustLineIcon /></Button>
  <CreationSettingsPopover size="sm" aria-label="More settings" className="w-[260px]">
    <CreationSettingsToggle title="No Watermark" defaultSelected />
    <CreationSettingsToggle title="Relax Mode" info="Generate without spending credits." />
    <CreationSettingsDivider />
    <CreationSettingsToggle title="Screen Keying" info="…" isSelected={keying} onChange={setKeying} />
    {keying ? <ColorSwatchPicker aria-label="Keying color" value={color} onChange={setColor} /> : null}
  </CreationSettingsPopover>
</Popover>

<Popover>
  <CreationPanelParams items={[{ icon: <RadioAutoLineIcon />, label: "Auto" }, …]} />
  <CreationSettingsPopover aria-label="Video settings" className="w-[444px]">
    <CreationSettingsSection label="Ratio">
      <SelectionGroup type="selectableCard" aria-label="Ratio" defaultValue="auto" options={[{ id: "auto", label: "Auto", icon: <RadioAutoLineIcon /> }, …]} />
    </CreationSettingsSection>
    <CreationSettingsSection label="Duration">
      <SelectionGroup type="selectableCard" aria-label="Duration" columns={6} defaultValue="5s" options={…} />
    </CreationSettingsSection>
  </CreationSettingsPopover>
</Popover>`,
    render: () => <ParamsPopoverDemo />,
  },
  {
    id: "frames-rail",
    title: "多帧模式（Frames to Video）",
    description:
      "打开 Multi-Frame Mode 后，面板右侧 8px 出现帧轨道（160 宽、与面板同高）：图片帧之间是过渡卡片（提示词 + 时长），点开在右侧编辑（时长 1–8s，Save 保存、Reset 清空）；末尾「+」在右侧弹出 Upload Image / Select from Assets，最多 8 帧。",
    code: `<div className="flex items-start gap-2">
  <CreationPanel …>
    <CreationPanelGroup>
      <Upload media="image" title="Add Multiple Frames (Max 8)" height={221} … />
      <CreationPanelItem appearance="attached" icon={<MoreFramesLineIcon />} title="Multi-Frame Mode" titleIcon={<HelpFillIcon />}
        endContent={<Switch size="sm" aria-label="Multi-Frame Mode" isSelected={multi} onChange={setMulti} />} />
    </CreationPanelGroup>
  </CreationPanel>
  {multi ? (
    <CreationFramesRail className="h-[852px]">
      <CreationFrameImage src={frame1} label="Image 1" onRemove={…} onEdit={…} />
      <Popover isOpen={open} onOpenChange={setOpen}>
        <CreationFrameTransition prompt={t.prompt} duration={\`\${t.duration}s\`} />
        <CreationFramePromptPopover prompt={draft.prompt} onPromptChange={…} duration={draft.duration} onDurationChange={…} onReset={…} onSave={save} />
      </Popover>
      <CreationFrameImage src={frame2} label="Image 2" onRemove={…} onEdit={…} />
      <Dropdown>
        <CreationFrameAdd isDisabled={frames.length >= 8} />
        <DropdownMenu aria-label="Add frame" placement="right" offset={4} className="w-[200px] min-w-0" onAction={add}>
          <DropdownItem id="upload" title="Upload Image" startContent={<AddImagesLineIcon />} />
          <DropdownItem id="assets" title="Select from Assets" startContent={<AssetsLineIcon />} />
        </DropdownMenu>
      </Dropdown>
    </CreationFramesRail>
  ) : null}
</div>`,
    render: () => <MultiFrameDemo />,
  },
  {
    id: "mobile-settings",
    title: "移动端：参数抽屉",
    description:
      "手机端参数和开关合在一个抽屉里（CreationParamsDrawer），点参数胶囊打开：顶部 Parameters / Options 两个页签，默认 Parameters；Parameters 放比例、时长、分辨率，Options 放开关（同电脑端设置按钮的开关浮层）。两页高度一致，切换时不跳。在抽屉里改参数，胶囊跟着变（比例选 Auto 时胶囊不显示比例）。",
    center: true,
    code: `const [open, setOpen] = useState(false);

<ParamsCapsule params={[{ id: "ratio", value: ratio }, { id: "duration", value: duration }, { id: "resolution", value: resolution }]} onPress={() => setOpen(true)} />
<CreationParamsDrawer
  isOpen={open}
  onOpenChange={setOpen}
  parameters={
    <>
      <CreationSettingsSection label="Ratio">
        <SelectionGroup type="selectableCard" aria-label="Ratio" value={ratio} onChange={setRatio} options={ratioOptions} />
      </CreationSettingsSection>
      <CreationSettingsSection label="Duration">
        <SelectionGroup type="selectableCard" aria-label="Duration" value={duration} onChange={setDuration} options={durationOptions} />
      </CreationSettingsSection>
      <CreationSettingsSection label="Resolution">
        <SelectionGroup type="selectableCard" aria-label="Resolution" value={resolution} onChange={setResolution} options={resolutionOptions} />
      </CreationSettingsSection>
    </>
  }
  options={
    <>
      <CreationSettingsToggle title="No Watermark" isSelected={noWatermark} onChange={setNoWatermark} />
      <CreationSettingsToggle title="Relax Mode" info="Generate without spending credits. Queues may be longer." />
      <CreationSettingsDivider />
      {/* Lip Sync / Subject Only / Screen Keying … */}
      {keying ? <ColorSwatchPicker aria-label="Keying color" value={color} onChange={setColor} /> : null}
    </>
  }
/>`,
    render: () => <MobileSettingsDrawerDemo />,
  },
  {
    id: "mobile-footer",
    title: "移动端：底部操作区（参数胶囊 + Generate）",
    description:
      "整个参数胶囊是一个按钮，只显示参数值、竖线分隔，值为 Auto 的不显示；放不下时按 比例 → 分辨率 → 时长 收起，音频图标留到最后，全部收起显示「⋯」。Generate 不压缩。点胶囊打开参数抽屉（CreationParamsDrawer，Parameters / Options 两个页签），收起的参数在抽屉里照样能改；每一行都可以点开试。",
    center: true,
    code: `<CreationFooterMobile
  params={[{ id: "ratio", value: ratio }, { id: "duration", value: duration }, { id: "resolution", value: resolution }]}
  audio={audioOn}
  onParamsPress={() => setParamsOpen(true)}
  generate={<GenerateButton cost={150} onPress={generate} />}
/>
<CreationParamsDrawer isOpen={paramsOpen} onOpenChange={setParamsOpen} parameters={…} options={…} />`,
    render: () => <MobileFooterDemo />,
  },
];

const MOBILE_FOOTER_ROWS: { w: number; label: string; audio: boolean; params: MobileParams }[] = [
  { w: 375, label: "375 宽", audio: false, params: { ratio: "16:9", duration: "30s", resolution: "720P" } },
  { w: 375, label: "375 宽 · 打开音频：放不下，先收起比例", audio: true, params: { ratio: "16:9", duration: "30s", resolution: "720P" } },
  { w: 320, label: "320 宽 · 打开音频：再收起分辨率", audio: true, params: { ratio: "16:9", duration: "30s", resolution: "720P" } },
  { w: 260, label: "260 宽 · 打开音频：再收起时长，音频留到最后", audio: true, params: { ratio: "16:9", duration: "30s", resolution: "720P" } },
  { w: 375, label: "比例为 Auto：不显示", audio: false, params: { ratio: "auto", duration: "30s", resolution: "720P" } },
];

/** 每一行点胶囊都打开同一个参数抽屉，改的是这一行的参数。 */
function MobileFooterDemo() {
  const [rows, setRows] = useState(() => MOBILE_FOOTER_ROWS.map((r) => r.params));
  const [open, setOpen] = useState(false);
  // 关闭后保留上一次的行：退场动画期间抽屉内容不变
  const [active, setActive] = useState(0);
  const update = (next: MobileParams) => setRows((rs) => rs.map((r, i) => (i === active ? next : r)));
  return (
    <div className="flex flex-col gap-4">
      {MOBILE_FOOTER_ROWS.map((row, i) => (
        <div key={row.label} className="flex flex-col gap-2">
          <span className="typo-body-12-400 text-foreground-tertiary">{row.label}</span>
          <div style={{ width: row.w - 8 }}>
            <CreationFooterMobile
              params={capsuleParams(rows[i]!)}
              audio={row.audio}
              onParamsPress={() => {
                setActive(i);
                setOpen(true);
              }}
              generate={<GenerateButton cost={150} />}
            />
          </div>
        </div>
      ))}
      <CreationParamsDrawer
        isOpen={open}
        onOpenChange={setOpen}
        parameters={<MobileParamsContent value={rows[active]!} onChange={update} />}
        options={<TogglesContent />}
      />
    </div>
  );
}
