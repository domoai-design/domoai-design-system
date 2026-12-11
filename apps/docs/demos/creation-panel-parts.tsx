"use client";

/**
 * CreationPanel 配套部件的文档示例：功能切换菜单（Web / 移动端）、参数与开关浮层、移动端底部输入条、移动端抽屉。
 * Figma：BusinessComponents / CreationPanel 区块的 Web（2955:75965）与 Mobile（2955:75966）。
 * 视觉比对页也用这里的静态渲染（FunctionMenuStatic / VideoSettingsPanel / TogglesPanel / ChatBoxStatic）。
 */

import {
  AdjustLineIcon,
  CharacterToVideoLineIcon,
  DurationLineIcon,
  FramesToVideoLineIcon,
  ImageEditingLineIcon,
  ImageToVideoLineIcon,
  RadioAutoLineIcon,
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
import {
  Button,
  ColorSwatchPicker,
  CreationChatBox,
  CreationChatBoxFunctionButton,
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
  Drawer,
  DrawerBody,
  KEYING_COLORS,
  Dropdown,
  Popover,
  SelectionGroup,
} from "@domoai/ui";
import { useState, type ReactNode } from "react";
import type { Example } from "./types";

/* ── 功能列表 ─────────────────────────────────────────────────────────── */

export const VIDEO_FUNCTIONS: { id: string; label: string; icon: ReactNode }[] = [
  { id: "image-to-video", label: "Image to Video", icon: <ImageToVideoLineIcon /> },
  { id: "frames-to-video", label: "Frames to Video", icon: <FramesToVideoLineIcon /> },
  { id: "character-to-video", label: "Character to Video", icon: <CharacterToVideoLineIcon /> },
  { id: "video-to-video", label: "Video to Video", icon: <VideoToVideoLineIcon /> },
  { id: "text-to-video", label: "Text to Video", icon: <TextToVideoFillIcon /> },
  { id: "talking-avatar", label: "Talking Avatar", icon: <TalkingAvatarLineIcon /> },
  { id: "text-to-speech", label: "Text to Speech", icon: <TextToSpeechFillIcon /> },
  { id: "video-upscale", label: "Video Upscaler", icon: <UpscaleLineIcon /> },
];
export const IMAGE_FUNCTIONS: { id: string; label: string; icon: ReactNode }[] = [
  { id: "text-to-image", label: "Text to Image", icon: <TextToImageFillIcon /> },
  { id: "image-editing", label: "Image Editing", icon: <ImageEditingLineIcon /> },
  { id: "image-upscale", label: "Image Upscaler", icon: <UpscaleLineIcon /> },
];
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
                {VIDEO_FUNCTIONS.map((f) => (
                  <CreationFunctionItem key={f.id} id={f.id} icon={f.icon}>
                    {mobileLabel(f.label)}
                  </CreationFunctionItem>
                ))}
              </CreationFunctionSection>
              <CreationFunctionSection title="AI Image">
                {IMAGE_FUNCTIONS.map((f) => (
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

function MobileSettingsDrawerDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        Open settings
      </Button>
      <Drawer isOpen={open} onOpenChange={setOpen} aria-label="Video settings">
        <DrawerBody>
          <div className="flex flex-col gap-4">
            <VideoSettingsContent />
          </div>
        </DrawerBody>
      </Drawer>
    </>
  );
}

/* ── 视觉比对用的静态渲染 ──────────────────────────────────────────────── */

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
            {VIDEO_FUNCTIONS.map((f) => (
              <CreationFunctionItem key={f.id} id={f.id} icon={f.icon}>
                {mobileLabel(f.label)}
              </CreationFunctionItem>
            ))}
          </CreationFunctionSection>
          <CreationFunctionSection title="AI Image">
            {IMAGE_FUNCTIONS.map((f) => (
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
    id: "mobile-settings",
    title: "移动端：参数抽屉",
    description: "移动端把同样的参数内容放进底部 Drawer。",
    center: true,
    code: `<Drawer isOpen={open} onOpenChange={setOpen} aria-label="Video settings">
  <DrawerBody>
    <div className="flex flex-col gap-4">
      <CreationSettingsSection label="Ratio">…</CreationSettingsSection>
      <CreationSettingsSection label="Duration">…</CreationSettingsSection>
    </div>
  </DrawerBody>
</Drawer>`,
    render: () => <MobileSettingsDrawerDemo />,
  },
];
