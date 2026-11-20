"use client";

import { CubeLineIcon, GiftLineIcon, InfoCircleLineIcon } from "@domoai/icons";
import { Button, Modal, ModalBody, ModalChecklist, ModalFooter, ModalHeader, ModalImage, type ModalType } from "@domoai/ui";
import { useState, type ReactNode } from "react";
import { Playground } from "../site/playground";
import { withBase } from "../lib/base-path";
import type { ComponentDocs } from "./types";

const THUMBNAIL = withBase("/visual/thumbnail-placeholder.png");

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

const MODAL_TYPES: ModalType[] = ["default", "secondary", "tertiary", "tutorial"];
const APPEARANCES = ["solid", "glass"] as const;
type ModalAppearance = (typeof APPEARANCES)[number];
const GUIDE = ["Use a video with one clear subject.", "Keep the subject in frame the whole time.", "Upload clips between 3 and 60 seconds."];

/** 调参面板里各 type 的内容（与上方示例、Figma 变体一致）；close 用于不带 slot="close" 的按钮。 */
function PlaygroundModalContent({ type, close }: { type: ModalType; close: () => void }) {
  switch (type) {
    case "default":
      return (
        <>
          <ModalHeader title="Stop Generation" />
          <ModalBody>This task is already in progress. Canceling now will NOT refund the credits you’ve already spent. Are you sure you want to stop?</ModalBody>
          <ModalFooter>
            <Button variant="outline" size="lg" slot="close">
              Cancel
            </Button>
            <Button variant="primary-danger" size="lg" onPress={close}>
              Stop Generation
            </Button>
          </ModalFooter>
        </>
      );
    case "secondary":
      return (
        <>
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
            <Button variant="outline" size="lg" onPress={close}>
              View Plans
            </Button>
            <Button variant="primary" size="lg" slot="close">
              Start Creating
            </Button>
          </ModalFooter>
        </>
      );
    case "tertiary":
      return (
        <>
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
        </>
      );
    case "tutorial":
      return (
        <>
          <ModalHeader title="Video Upload Guide" />
          <ModalBody>
            <ModalImage src={THUMBNAIL} alt="" />
            <ModalChecklist items={GUIDE} />
          </ModalBody>
        </>
      );
  }
}

/** 与 PlaygroundModalContent 对应的代码（缩进到 <Modal> 内部）。 */
const MODAL_CONTENT_CODE: Record<ModalType, { ui: string[]; icons: string[]; body: string }> = {
  default: {
    ui: ["ModalBody", "ModalFooter", "ModalHeader"],
    icons: [],
    body: `<ModalHeader title="Stop Generation" />
<ModalBody>This task is already in progress. Canceling now will NOT refund the credits you’ve already spent. Are you sure you want to stop?</ModalBody>
<ModalFooter>
  <Button variant="outline" size="lg" slot="close">Cancel</Button>
  <Button variant="primary-danger" size="lg" onPress={() => setIsOpen(false)}>Stop Generation</Button>
</ModalFooter>`,
  },
  secondary: {
    ui: ["ModalBody", "ModalFooter"],
    icons: ["GiftLineIcon"],
    body: `<ModalBody>
  <GiftLineIcon size={100} className="text-extended-purple" />
  <div className="flex flex-col gap-2">
    <h2 className="typo-heading-24-700">Welcome to DomoAI!</h2>
    <p>We’ve gifted you <span className="text-accent-soft-foreground">15 free credits</span> to get your creative journey started. Dive in and explore now!</p>
  </div>
</ModalBody>
<ModalFooter>
  <Button variant="outline" size="lg" onPress={() => setIsOpen(false)}>View Plans</Button>
  <Button variant="primary" size="lg" slot="close">Start Creating</Button>
</ModalFooter>`,
  },
  tertiary: {
    ui: ["ModalBody", "ModalFooter", "ModalHeader"],
    icons: ["CubeLineIcon", "InfoCircleLineIcon"],
    body: `<ModalHeader
  title="Buy Credits"
  startContent={
    <Button variant="ghost" size="md" isIconOnly aria-label="About credits">
      <InfoCircleLineIcon className="text-foreground-secondary" />
    </Button>
  }
  endContent={<Button variant="secondary" size="md" endIcon={<CubeLineIcon />}>Upgrade Plan</Button>}
/>
<ModalBody>
  <p>Your balance is below 100 credits. Grab some more to keep your creativity flowing!</p>
</ModalBody>
<ModalFooter>
  <Button variant="primary" size="lg" slot="close">Next</Button>
</ModalFooter>`,
  },
  tutorial: {
    ui: ["ModalBody", "ModalChecklist", "ModalHeader", "ModalImage"],
    icons: [],
    body: `<ModalHeader title="Video Upload Guide" />
<ModalBody>
  <ModalImage src="${THUMBNAIL}" alt="" />
  <ModalChecklist
    items={[
${GUIDE.map((g) => `      "${g}",`).join("\n")}
    ]}
  />
</ModalBody>`,
  },
};

const indent = (code: string, spaces: number) =>
  code
    .split("\n")
    .map((line) => (line ? " ".repeat(spaces) + line : line))
    .join("\n");

/** tutorial 没有底部按钮：关闭按钮和点遮罩都关掉时，只剩 Esc 能关闭弹窗。 */
const noExitButEsc = (v: { type: ModalType; isClosable: boolean; isDismissable: boolean }) => v.type === "tutorial" && !v.isClosable && !v.isDismissable;

/**
 * 调参面板：type / appearance 对应 Figma type 与毛玻璃面板；isClosable 的组件默认值随 type 变化
 * （tutorial 为 false，其余为 true），代码只在与该 type 的默认值不同时写出。
 * tutorial 没有底部按钮：关闭按钮、点遮罩都关掉时不允许再禁用 Esc（否则弹窗无法关闭），该开关隐藏且不生效。
 */
function ModalPlayground() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Playground
      canvas="page"
      defaults={{ type: "default" as ModalType, appearance: "solid" as ModalAppearance, isClosable: true, isDismissable: true, isKeyboardDismissDisabled: false }}
      controls={[
        { prop: "type", type: "segmented", options: MODAL_TYPES },
        { prop: "appearance", type: "segmented", options: APPEARANCES },
        { prop: "isClosable", type: "switch" },
        { prop: "isDismissable", type: "switch" },
        { prop: "isKeyboardDismissDisabled", type: "switch", hidden: noExitButEsc },
      ]}
      code={(v) => {
        const content = MODAL_CONTENT_CODE[v.type];
        const attrs = [
          `type="${v.type}"`,
          v.appearance !== "solid" ? `appearance="${v.appearance}"` : "",
          v.isClosable !== (v.type !== "tutorial") ? (v.isClosable ? "isClosable" : "isClosable={false}") : "",
          v.isDismissable ? "" : "isDismissable={false}",
          v.isKeyboardDismissDisabled && !noExitButEsc(v) ? "isKeyboardDismissDisabled" : "",
          v.type === "secondary" ? `aria-label="Welcome to DomoAI"` : "",
          "isOpen={isOpen}",
          "onOpenChange={setIsOpen}",
        ].filter(Boolean);
        const ui = ["Button", "Modal", ...content.ui].sort();
        const imports = `import { ${ui.join(", ")} } from "@domoai/ui";\n${content.icons.length ? `import { ${content.icons.join(", ")} } from "@domoai/icons";\n` : ""}import { useState } from "react";`;
        return `${imports}\n\nexport function ModalDemo() {\n  const [isOpen, setIsOpen] = useState(false);\n  return (\n    <>\n      <Button variant="secondary" onPress={() => setIsOpen(true)}>Open modal</Button>\n      <Modal ${attrs.join(" ")}>\n${indent(content.body, 8)}\n      </Modal>\n    </>\n  );\n}`;
      }}
    >
      {(v) => (
        <>
          <Button variant="secondary" onPress={() => setIsOpen(true)}>
            Open modal
          </Button>
          <Modal
            type={v.type}
            appearance={v.appearance}
            isClosable={v.isClosable}
            isDismissable={v.isDismissable}
            isKeyboardDismissDisabled={v.isKeyboardDismissDisabled && !noExitButEsc(v)}
            aria-label={v.type === "secondary" ? "Welcome to DomoAI" : undefined}
            isOpen={isOpen}
            onOpenChange={setIsOpen}
          >
            <PlaygroundModalContent type={v.type} close={() => setIsOpen(false)} />
          </Modal>
        </>
      )}
    </Playground>
  );
}

export const modalDocs: ComponentDocs = {
  canvas: "page",
  compare: ["modal"],
  preview: () => <Demo label="Open modal" render={(open, setOpen) => <DefaultModal open={open} setOpen={setOpen} />} />,
  playground: ModalPlayground,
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
