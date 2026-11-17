"use client";

import { CubeLineIcon, RightSmallLineIcon } from "@domoai/icons";
import { Button, Dropdown, DropdownItem, DropdownMenu, Tag } from "@domoai/ui";
import { useState } from "react";
import type { ComponentDocs } from "./types";

function ModelSelect() {
  const [selected, setSelected] = useState<Set<string>>(new Set(["auto"]));
  const current = [...selected][0];
  return (
    <Dropdown>
      <Button variant="secondary" endIcon={<RightSmallLineIcon />}>
        {current === "auto" ? "Auto" : current}
      </Button>
      <DropdownMenu
        aria-label="Model"
        selectionMode="single"
        selectedKeys={selected}
        onSelectionChange={(k) => setSelected(new Set(k as Set<string>))}
        className="w-[460px]"
      >
        <DropdownItem id="auto" title="Auto" description="Agent chooses the model that best fits your task." startContent={<CubeLineIcon />} />
        <DropdownItem id="Video Model 2.5" title="Video Model 2.5" description="Audio, cinematic shots & lifelike physics" startContent={<CubeLineIcon />} tag={<Tag size="xs" color="accent">NEW</Tag>} />
        <DropdownItem id="Video Model H3" title="Video Model H3" description="Powerful multimodal video generation" startContent={<CubeLineIcon />} />
        <DropdownItem id="Legacy" title="Legacy" description="No longer available" startContent={<CubeLineIcon />} isDisabled />
      </DropdownMenu>
    </Dropdown>
  );
}

export const dropdownDocs: ComponentDocs = {
  compare: ["dropdown", "dropdown-item"],
  preview: () => (
    <Button size="sm" variant="secondary" endIcon={<RightSmallLineIcon />}>
      Choose model
    </Button>
  ),
  examples: [
    {
      id: "single-select",
      title: "单选（模型选择）",
      description: "选中项显示浅底与对勾；标题后可加 NEW 标签。",
      code: `<Dropdown>
  <Button variant="secondary" endIcon={<RightSmallLineIcon />}>Auto</Button>
  <DropdownMenu aria-label="Model" selectionMode="single" selectedKeys={selected} onSelectionChange={setSelected} className="w-[460px]">
    <DropdownItem id="auto" title="Auto" description="Agent chooses the model that best fits your task." startContent={<CubeLineIcon />} />
    <DropdownItem id="v25" title="Video Model 2.5" description="Audio, cinematic shots & lifelike physics" startContent={<CubeLineIcon />} tag={<Tag size="xs" color="accent">NEW</Tag>} />
    <DropdownItem id="legacy" title="Legacy" description="No longer available" startContent={<CubeLineIcon />} isDisabled />
  </DropdownMenu>
</Dropdown>`,
      render: () => <ModelSelect />,
    },
    {
      id: "actions",
      title: "操作菜单",
      description: "不需要选中状态时，用 onAction 处理点击；右侧可放箭头等提示。",
      code: `<Dropdown>
  <Button variant="outline">Actions</Button>
  <DropdownMenu aria-label="Actions" onAction={(key) => run(key)}>
    <DropdownItem id="edit" title="Edit" startContent={<CubeLineIcon />} endContent={<RightSmallLineIcon />} />
    <DropdownItem id="share" title="Share" description="Copy a public link" startContent={<CubeLineIcon />} />
  </DropdownMenu>
</Dropdown>`,
      render: () => (
        <Dropdown>
          <Button variant="outline">Actions</Button>
          <DropdownMenu aria-label="Actions" onAction={() => {}}>
            <DropdownItem id="edit" title="Edit" startContent={<CubeLineIcon />} endContent={<RightSmallLineIcon />} />
            <DropdownItem id="share" title="Share" description="Copy a public link" startContent={<CubeLineIcon />} />
          </DropdownMenu>
        </Dropdown>
      ),
    },
    {
      id: "thumbnail",
      title: "缩略图",
      description: "media=thumbnail：左侧 38px 圆角图片。",
      code: `<DropdownItem id="style" title="Anime" description="Japanese animation style" thumbnail="/visual/thumbnail-placeholder.png" />`,
      render: () => (
        <Dropdown>
          <Button variant="secondary">Choose style</Button>
          <DropdownMenu aria-label="Styles" selectionMode="single" defaultSelectedKeys={["anime"]}>
            <DropdownItem id="anime" title="Anime" description="Japanese animation style" thumbnail="/visual/thumbnail-placeholder.png" />
            <DropdownItem id="pixel" title="Pixel" description="Retro pixel art" thumbnail="/visual/thumbnail-placeholder.png" />
          </DropdownMenu>
        </Dropdown>
      ),
    },
  ],
};
