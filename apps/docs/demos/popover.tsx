"use client";

import { HelpLineIcon } from "@domoai/icons";
import { Button, Popover, PopoverContent, type PopoverPlacement } from "@domoai/ui";
import { useState } from "react";
import type { ComponentDocs } from "./types";

const BODY = "This is the body text. You can show or hide it depending on your use case.";
const THUMBNAIL = "/visual/thumbnail-placeholder.png";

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
