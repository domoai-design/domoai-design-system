"use client";

import { HelpLineIcon } from "@domoai/icons";
import { Button, Popover, PopoverContent, type PopoverPlacement } from "@domoai/ui";
import { useState } from "react";
import { Playground } from "../site/playground";
import { withBase } from "../lib/base-path";
import type { ComponentDocs } from "./types";

const BODY = "This is the body text. You can show or hide it depending on your use case.";
const THUMBNAIL = withBase("/visual/thumbnail-placeholder.png");

/** Figma 12 个 placement（左）与代码写法（右）。 */
const PLACEMENTS: [string, PopoverPlacement][] = [
  ["right-start", "right top"],
  ["right", "right"],
  ["right-end", "right bottom"],
  ["bottom -start", "bottom start"],
  ["buttom", "bottom"],
  ["buttom-end", "bottom end"],
  ["top-start", "top start"],
  ["top", "top"],
  ["top-end", "top end"],
  ["left start", "left top"],
  ["left", "left"],
  ["left end", "left bottom"],
];

/** 5 步引导：Prev / Next 切换步骤，最后一步按钮变成 Done。 */
function Tour() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  return (
    <Popover
      isOpen={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (v) setStep(1);
      }}
    >
      <Button variant="secondary">Start tour</Button>
      <PopoverContent
        placement="bottom start"
        title="Header Title"
        image={THUMBNAIL}
        progress={`${step} of 5`}
        onPrev={step > 1 ? () => setStep(step - 1) : undefined}
        onNext={() => (step < 5 ? setStep(step + 1) : setOpen(false))}
        nextLabel={step < 5 ? "Next" : "Done"}
      >
        {BODY}
      </PopoverContent>
    </Popover>
  );
}

const PG_TITLE = "Upload your image";
const PG_BODY = "Start with a clear photo of your subject. DomoAI turns it into a video in seconds.";

/** 调参面板的气泡：Prev / Next 在 1–5 步之间切换进度。 */
function PlaygroundPopover({ v }: { v: { placement: PopoverPlacement; title: boolean; children: boolean; image: boolean; progress: boolean; onPrev: boolean; onNext: boolean; isClosable: boolean } }) {
  const [step, setStep] = useState(1);
  return (
    <Popover>
      <Button variant="secondary">Show tip</Button>
      <PopoverContent
        placement={v.placement}
        title={v.title ? PG_TITLE : undefined}
        aria-label={v.title ? undefined : "Tip"}
        image={v.image ? THUMBNAIL : undefined}
        progress={v.progress ? `${step} of 5` : undefined}
        onPrev={v.onPrev ? () => setStep((s) => Math.max(1, s - 1)) : undefined}
        onNext={v.onNext ? () => setStep((s) => Math.min(5, s + 1)) : undefined}
        isClosable={v.isClosable}
      >
        {v.children ? PG_BODY : undefined}
      </PopoverContent>
    </Popover>
  );
}

/**
 * 调参面板：placement（12 个，HeroUI 写法）；开关对应 Figma showHeader（title）/ contentSlot（children）/ showImage（image）/
 * showProgress（progress）/ showPrevButton（onPrev）/ showNextButton（onNext）；isClosable 是右上角关闭按钮。
 */
function PopoverPlayground() {
  return (
    <Playground
      canvas="page"
      minHeight="min-h-[440px]"
      defaults={{
        placement: "right top" as PopoverPlacement,
        title: true,
        children: true,
        image: true,
        progress: true,
        onPrev: true,
        onNext: true,
        isClosable: true,
      }}
      controls={[
        { prop: "placement", type: "select", options: PLACEMENTS.map(([, p]) => p) },
        { prop: "title", type: "switch" },
        { prop: "children", type: "switch" },
        { prop: "image", type: "switch" },
        { prop: "progress", type: "switch" },
        { prop: "onPrev", type: "switch" },
        { prop: "onNext", type: "switch" },
        { prop: "isClosable", type: "switch" },
      ]}
      code={(v) => {
        const stateful = v.progress || v.onPrev || v.onNext;
        const attrs = [
          v.placement !== "right top" ? `placement="${v.placement}"` : "",
          v.title ? `title="${PG_TITLE}"` : `aria-label="Tip"`,
          v.image ? `image="${THUMBNAIL}"` : "",
          v.progress ? "progress={`${step} of 5`}" : "",
          v.onPrev ? "onPrev={() => setStep((s) => Math.max(1, s - 1))}" : "",
          v.onNext ? "onNext={() => setStep((s) => Math.min(5, s + 1))}" : "",
          v.isClosable ? "" : "isClosable={false}",
        ].filter(Boolean);
        const pad = stateful ? "    " : "";
        const content = v.children
          ? `${pad}  <PopoverContent\n${attrs.map((a) => `${pad}    ${a}`).join("\n")}\n${pad}  >\n${pad}    ${PG_BODY}\n${pad}  </PopoverContent>`
          : `${pad}  <PopoverContent\n${attrs.map((a) => `${pad}    ${a}`).join("\n")}\n${pad}  />`;
        const jsx = `${pad}<Popover>\n${pad}  <Button variant="secondary">Show tip</Button>\n${content}\n${pad}</Popover>`;
        const imports = `import { Button, Popover, PopoverContent } from "@domoai/ui";${stateful ? `\nimport { useState } from "react";` : ""}`;
        return stateful
          ? `${imports}\n\nexport function UploadTip() {\n  const [step, setStep] = useState(1);\n  return (\n${jsx}\n  );\n}`
          : `${imports}\n\n${jsx}`;
      }}
    >
      {(v) => <PlaygroundPopover v={v} />}
    </Playground>
  );
}

export const popoverDocs: ComponentDocs = {
  canvas: "page",
  compare: ["popover"],
  preview: () => (
    <Popover>
      <Button size="sm" variant="secondary">
        Show tip
      </Button>
      <PopoverContent placement="bottom" title="Header Title" progress="1 of 5" onNext={() => {}}>
        {BODY}
      </PopoverContent>
    </Popover>
  ),
  playground: PopoverPlayground,
  examples: [
    {
      id: "tour",
      title: "分步引导",
      description: "标题、正文、配图、进度、Prev / Next 对应 Figma 的 showHeader / contentSlot / showImage / showProgress / showPrevButton / showNextButton。没有 onPrev 时不显示上一步按钮。",
      code: `<Popover isOpen={open} onOpenChange={setOpen}>
  <Button variant="secondary">Start tour</Button>
  <PopoverContent
    placement="bottom start"
    title="Header Title"
    image={cover}
    progress={\`\${step} of 5\`}
    onPrev={step > 1 ? prev : undefined}
    onNext={next}
    nextLabel={step < 5 ? "Next" : "Done"}
  >
    This is the body text. You can show or hide it depending on your use case.
  </PopoverContent>
</Popover>`,
      render: () => <Tour />,
    },
    {
      id: "placement",
      title: "方向",
      description: "12 个 placement，写法与 HeroUI 一致（Figma 的 buttom、left start 等已统一）。箭头始终指向触发元素中心；空间不够时自动翻转。",
      code: PLACEMENTS.map(([figma, p]) => `<PopoverContent placement="${p}" … /> {/* Figma ${figma} */}`).join("\n"),
      render: () => (
        <div className="grid grid-cols-3 gap-2">
          {PLACEMENTS.map(([figma, p]) => (
            <Popover key={p}>
              <Button size="sm" variant="outline">
                {p}
              </Button>
              <PopoverContent placement={p} title="Header Title" progress="1 of 5" onPrev={() => {}} onNext={() => {}}>
                {`Figma placement=${figma}`}
              </PopoverContent>
            </Popover>
          ))}
        </div>
      ),
    },
    {
      id: "minimal",
      title: "只有文字",
      description: "不传 image / progress / onPrev / onNext 时只剩标题和正文；isClosable={false} 去掉关闭按钮（点外部或 Esc 关闭）。",
      code: `<Popover>
  <Button variant="ghost" isIconOnly aria-label="Help"><HelpLineIcon /></Button>
  <PopoverContent placement="right" title="Tips" isClosable={false}>
    You can drag to reorder the shots.
  </PopoverContent>
</Popover>`,
      render: () => (
        <Popover>
          <Button variant="ghost" isIconOnly aria-label="Help">
            <HelpLineIcon />
          </Button>
          <PopoverContent placement="right" title="Tips" isClosable={false}>
            You can drag to reorder the shots.
          </PopoverContent>
        </Popover>
      ),
    },
  ],
};
