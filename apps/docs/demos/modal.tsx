"use client";

import { CubeLineIcon, GiftLineIcon, InfoCircleLineIcon } from "@domoai/icons";
import { Button, Modal, ModalBody, ModalChecklist, ModalFooter, ModalHeader, ModalImage, type ModalType } from "@domoai/ui";
import { useState, type ReactNode } from "react";
import type { ComponentDocs } from "./types";

const THUMBNAIL = "/visual/thumbnail-placeholder.png";

/** 按钮 + 弹窗：点击按钮打开，示例代码中的内容与 Figma 变体一致。 */
function Demo({ label, render }: { label: string; render: (open: boolean, setOpen: (v: boolean) => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        {label}
      </Button>
      {render(open, setOpen)}
    </>
  );
}

function DefaultModal({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  return (
    <Modal type="default" isOpen={open} onOpenChange={setOpen}>
      <ModalHeader title="Stop Generation" />
      <ModalBody>This task is already in progress. Canceling now will NOT refund the credits you’ve already spent. Are you sure you want to stop?</ModalBody>
      <ModalFooter>
        <Button variant="outline" size="lg" slot="close">
          Cancel
        </Button>
        <Button variant="primary-danger" size="lg" onPress={() => setOpen(false)}>
          Stop Generation
        </Button>
      </ModalFooter>
    </Modal>
  );
}

function SecondaryModal({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  return (
    <Modal type="secondary" isOpen={open} onOpenChange={setOpen}>
      <ModalBody>
        <GiftLineIcon size={100} className="text-extended-purple" />
        <div className="flex flex-col gap-2">
          <h2 className="typo-heading-24-700">Welcome to DomoAI!</h2>
          <p>
            We’ve gifted you <span className="text-accent-soft-foreground">15 free credits</span> to get your creative journey started. Dive in and explore now!
          </p>
        </div>
      </ModalBody>
      <ModalFooter>
        <Button variant="outline" size="lg">
          View Plans
        </Button>
        <Button variant="primary" size="lg" slot="close">
          Start Creating
        </Button>
      </ModalFooter>
    </Modal>
  );
}

function TertiaryModal({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  return (
    <Modal type="tertiary" isOpen={open} onOpenChange={setOpen}>
      <ModalHeader
        title="Buy Credits"
        startContent={
          <Button variant="ghost" size="md" isIconOnly aria-label="About credits">
            <InfoCircleLineIcon className="text-foreground-secondary" />
          </Button>
        }
        endContent={
          <Button variant="secondary" size="md" endIcon={<CubeLineIcon />}>
            Upgrade Plan
          </Button>
        }
      />
      <ModalBody>
        <p>Your balance is below 100 credits. Grab some more to keep your creativity flowing!</p>
      </ModalBody>
      <ModalFooter>
        <Button variant="primary" size="lg" slot="close">
          Next
        </Button>
      </ModalFooter>
    </Modal>
  );
}

const CHECKLIST = ["Your video should have a clear subject.", "Your video should have a clear subject.", "Your video should have a clear subject."];

function TutorialModal({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  return (
    <Modal type="tutorial" isOpen={open} onOpenChange={setOpen}>
      <ModalHeader title="Video Upload Guide" />
      <ModalBody>
        <ModalImage src={THUMBNAIL} alt="" />
        <ModalChecklist items={CHECKLIST} />
      </ModalBody>
    </Modal>
  );
}

function CustomModal({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  return (
    <Modal appearance="glass" isOpen={open} onOpenChange={setOpen} aria-labelledby="demo-custom-title">
      <div className="flex flex-col items-center gap-2 px-6 pt-6 text-center">
        <h2 id="demo-custom-title" className="typo-heading-24-700 text-foreground">
          New: GPT Image 2.5
        </h2>
        <p className="typo-body-14-400 text-foreground-secondary">Sharper text rendering and better prompt following.</p>
      </div>
      <div className="flex px-6 pt-4 pb-6">
        <Button variant="primary" size="lg" fullWidth onPress={() => setOpen(false)}>
          Try it now
        </Button>
      </div>
    </Modal>
  );
}

const TYPES: { type: ModalType; label: string; Component: typeof DefaultModal }[] = [
  { type: "default", label: "default", Component: DefaultModal },
  { type: "secondary", label: "secondary", Component: SecondaryModal },
  { type: "tertiary", label: "tertiary", Component: TertiaryModal },
  { type: "tutorial", label: "tutorial", Component: TutorialModal },
];

export const modalDocs: ComponentDocs = {
  canvas: "page",
  compare: ["modal"],
  preview: () => <Demo label="Open modal" render={(open, setOpen) => <DefaultModal open={open} setOpen={setOpen} />} />,
  examples: [
    {
      id: "types",
      title: "类型",
      description: "type 对应 Figma 的 type：default / secondary 宽 480，tertiary 620，tutorial 420。tutorial 没有关闭按钮。",
      code: TYPES.map((t) => `<Modal type="${t.type}" isOpen={open} onOpenChange={setOpen}>…</Modal>`).join("\n"),
      render: () => (
        <>
          {TYPES.map(({ type, label, Component }) => (
            <Demo key={type} label={label} render={(open, setOpen) => <Component open={open} setOpen={setOpen} />} />
          ))}
        </>
      ),
    },
    {
      id: "confirm",
      title: "二次确认（default）",
      description: "header 标题 Heading/20-700，content Body/16-400，footer 两个 lg 按钮平分宽度。用 slot=\"close\" 的按钮直接关闭弹窗。",
      code: `<Modal type="default" isOpen={open} onOpenChange={setOpen}>
  <ModalHeader title="Stop Generation" />
  <ModalBody>This task is already in progress. Canceling now will NOT refund the credits you’ve already spent. Are you sure you want to stop?</ModalBody>
  <ModalFooter>
    <Button variant="outline" size="lg" slot="close">Cancel</Button>
    <Button variant="primary-danger" size="lg" onPress={stop}>Stop Generation</Button>
  </ModalFooter>
</Modal>`,
      render: () => <Demo label="Stop Generation" render={(open, setOpen) => <DefaultModal open={open} setOpen={setOpen} />} />,
    },
    {
      id: "welcome",
      title: "欢迎 / 奖励（secondary）",
      description: "没有 header，内容居中：插画 + Heading/24-700 标题 + 正文（重点文字用 accent-soft-foreground）。",
      code: `<Modal type="secondary" isOpen={open} onOpenChange={setOpen}>
  <ModalBody>
    <GiftLineIcon size={100} className="text-extended-purple" />
    <div className="flex flex-col gap-2">
      <h2 className="typo-heading-24-700">Welcome to DomoAI!</h2>
      <p>We’ve gifted you <span className="text-accent-soft-foreground">15 free credits</span> to get your creative journey started. Dive in and explore now!</p>
    </div>
  </ModalBody>
  <ModalFooter>
    <Button variant="outline" size="lg">View Plans</Button>
    <Button variant="primary" size="lg" slot="close">Start Creating</Button>
  </ModalFooter>
</Modal>`,
      render: () => <Demo label="Welcome" render={(open, setOpen) => <SecondaryModal open={open} setOpen={setOpen} />} />,
    },
    {
      id: "panel",
      title: "业务面板（tertiary）",
      description: "header 带底部分割线；startContent 放在标题后（信息按钮），endContent 放在关闭按钮左侧。",
      code: `<Modal type="tertiary" isOpen={open} onOpenChange={setOpen}>
  <ModalHeader
    title="Buy Credits"
    startContent={<Button variant="ghost" isIconOnly aria-label="About credits"><InfoCircleLineIcon className="text-foreground-secondary" /></Button>}
    endContent={<Button variant="secondary" endIcon={<CubeLineIcon />}>Upgrade Plan</Button>}
  />
  <ModalBody>…</ModalBody>
  <ModalFooter>
    <Button variant="primary" size="lg">Next</Button>
  </ModalFooter>
</Modal>`,
      render: () => <Demo label="Buy Credits" render={(open, setOpen) => <TertiaryModal open={open} setOpen={setOpen} />} />,
    },
    {
      id: "tutorial",
      title: "教程（tutorial）",
      description: "居中标题 + 分割线，内容为 16:9 配图（ModalImage）与要点列表（ModalChecklist）。没有关闭按钮，点遮罩或 Esc 关闭。",
      code: `<Modal type="tutorial" isOpen={open} onOpenChange={setOpen}>
  <ModalHeader title="Video Upload Guide" />
  <ModalBody>
    <ModalImage src={cover} alt="" />
    <ModalChecklist items={["Your video should have a clear subject.", …]} />
  </ModalBody>
</Modal>`,
      render: () => <Demo label="Video Upload Guide" render={(open, setOpen) => <TutorialModal open={open} setOpen={setOpen} />} />,
    },
    {
      id: "custom",
      title: "自定义内容 + 毛玻璃面板",
      description: "不传 type 时内容完全自定义，宽度由 size 决定（sm 400 / md 480 / lg 640）。appearance=\"glass\" 是毛玻璃面板，用于活动 / 公告类弹窗；默认是实色面板。",
      code: `<Modal appearance="glass" isOpen={open} onOpenChange={setOpen} aria-labelledby="title">
  <div className="px-6 pt-6">…</div>
</Modal>`,
      render: () => <Demo label="Custom" render={(open, setOpen) => <CustomModal open={open} setOpen={setOpen} />} />,
    },
  ],
};
