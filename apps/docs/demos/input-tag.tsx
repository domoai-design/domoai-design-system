"use client";

import { DownSmallLineIcon } from "@domoai/icons";
import { InputTag } from "@domoai/ui";
import { useState } from "react";
import type { ComponentDocs } from "./types";

function ControlledDemo() {
  const [tags, setTags] = useState(["cyberpunk", "neon"]);
  return (
    <div className="flex w-full flex-col gap-2">
      <InputTag aria-label="Style keywords" value={tags} onChange={setTags} placeholder="Enter your tag" maxTags={5} helpText="Press Enter to add, Backspace to remove the last one" />
      <span className="typo-code-12-400 text-foreground-tertiary">{JSON.stringify(tags)}</span>
    </div>
  );
}

export const inputTagDocs: ComponentDocs = {
  compare: ["input-tag", "selection-item"],
  preview: () => <InputTag aria-label="Preview" defaultValue={["cat", "neon"]} className="w-56" />,
  examples: [
    {
      id: "basic",
      title: "基础",
      description: "回车添加标签；输入框为空时 Backspace 删除最后一个；点击 × 删除。传 maxTags 后右侧显示计数，到达上限后不能再添加。",
      code: `<InputTag aria-label="Tags" placeholder="Enter your tag" maxTags={3} endIcon={<DownSmallLineIcon />} helpText="This is extra text" />`,
      render: () => (
        <div className="w-full max-w-sm">
          <InputTag aria-label="Tags" placeholder="Enter your tag" maxTags={3} endIcon={<DownSmallLineIcon />} helpText="This is extra text" />
        </div>
      ),
    },
    {
      id: "variants",
      title: "外观",
      description: "filled（默认）、subtle（放在图片 / 半透明背景上）。",
      code: `<InputTag aria-label="Filled" variant="filled" defaultValue={["default"]} />\n<InputTag aria-label="Subtle" variant="subtle" defaultValue={["default"]} />`,
      render: () => (
        <div className="flex w-full max-w-sm flex-col gap-4">
          <InputTag aria-label="Filled" variant="filled" defaultValue={["default"]} placeholder="Enter your tag" />
          <InputTag aria-label="Subtle" variant="subtle" defaultValue={["default"]} placeholder="Enter your tag" />
        </div>
      ),
    },
    {
      id: "controlled",
      title: "受控与换行",
      description: "标签超出一行时自动换行，输入框高度随之增长。",
      code: `const [tags, setTags] = useState(["cyberpunk", "neon"]);\n<InputTag aria-label="Style keywords" value={tags} onChange={setTags} maxTags={5} />`,
      render: () => (
        <div className="w-full max-w-sm">
          <ControlledDemo />
        </div>
      ),
    },
    {
      id: "states",
      title: "错误与禁用",
      code: `<InputTag aria-label="Tags" defaultValue={["default"]} maxTags={3} isInvalid errorMessage="Something went wrong, please try again." />\n<InputTag aria-label="Tags" defaultValue={["default"]} maxTags={3} isDisabled helpText="This is extra text" />`,
      render: () => (
        <div className="flex w-full max-w-sm flex-col gap-4">
          <InputTag aria-label="Invalid tags" defaultValue={["default"]} maxTags={3} endIcon={<DownSmallLineIcon />} isInvalid errorMessage="Something went wrong, please try again." />
          <InputTag aria-label="Disabled tags" defaultValue={["default"]} maxTags={3} endIcon={<DownSmallLineIcon />} isDisabled helpText="This is extra text" />
        </div>
      ),
    },
  ],
};
