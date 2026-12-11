"use client";

import {
  AllCategoriesLineIcon,
  CharacterToVideoLineIcon,
  CubeLineIcon,
  DownSmallLineIcon,
  FramesToVideoLineIcon,
  ImageToVideoLineIcon,
  RightSmallLineIcon,
  TextToVideoFillIcon,
  VideoToVideoLineIcon,
} from "@domoai/icons";
import { BytedanceIcon, DomoAILogo } from "@domoai/icons/brand";
import { Button, Dropdown, DropdownItem, DropdownMenu, Tag, type DropdownMenuProps } from "@domoai/ui";
import { useState, type ReactNode } from "react";
import { Playground } from "../site/playground";
import { withBase } from "../lib/base-path";
import type { ComponentDocs } from "./types";

/** 模型选择（Figma 产品用例 4507:69435）：模型 Logo 缩略图 + 标题 + NEW 标签 + 描述，单选。 */
const MODELS: { id: string; desc: string; logo: "seedance" | "domoai"; isNew?: boolean }[] = [
  { id: "Seedance 2.0 Fast", desc: "Quicker generation with audio & cinematic shots", logo: "seedance", isNew: true },
  { id: "Seedance 2.0", desc: "1080p cinematic video with audio & multi-shot support", logo: "seedance", isNew: true },
  { id: "DomoAI 2.5", desc: "Audio, cinematic shots & lifelike physics", logo: "domoai", isNew: true },
  { id: "DomoAI 2.4.1 Fast", desc: "Blazing fast. Fluid results with zero fuss", logo: "domoai" },
  { id: "DomoAI 2.4.1 Advanced", desc: "Lifelike motion and flawless visual consistency", logo: "domoai" },
  { id: "DomoAI 2.4 Fast", desc: "Faster speed with better results", logo: "domoai" },
  { id: "DomoAI 2.4 Advanced", desc: "Enhanced precision and consistency", logo: "domoai" },
];
const modelLogo = (logo: "seedance" | "domoai") => (logo === "seedance" ? <BytedanceIcon size={22} /> : <DomoAILogo variant="icon" height={28} alt="" />);

function ModelSelect() {
  const [selected, setSelected] = useState<Set<string>>(new Set(["DomoAI 2.5"]));
  return (
    <Dropdown>
      <Button variant="secondary" endIcon={<DownSmallLineIcon />}>
        {[...selected][0]}
      </Button>
      <DropdownMenu
        aria-label="Model"
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={selected}
        onSelectionChange={(k) => setSelected(new Set(k as Set<string>))}
        maxHeight={355}
        className="w-[444px]"
      >
        {MODELS.map((m) => (
          <DropdownItem
            key={m.id}
            id={m.id}
            title={m.id}
            description={m.desc}
            thumbnail={modelLogo(m.logo)}
            tag={m.isNew ? <Tag size="xs" color="accent">NEW</Tag> : undefined}
          />
        ))}
      </DropdownMenu>
    </Dropdown>
  );
}

/** 生成方式筛选（Figma 产品用例 6129:73459）：单行图标项（20px 图标、高 44），多选，选中项显示对勾。 */
const MODES: { id: string; icon: ReactNode }[] = [
  { id: "All", icon: <AllCategoriesLineIcon /> },
  { id: "Image to Video", icon: <ImageToVideoLineIcon /> },
  { id: "Frames To Video", icon: <FramesToVideoLineIcon /> },
  { id: "Character To Video", icon: <CharacterToVideoLineIcon /> },
  { id: "Video To Video", icon: <VideoToVideoLineIcon /> },
  { id: "Text To Video", icon: <TextToVideoFillIcon /> },
];

function ModeFilter() {
  const [selected, setSelected] = useState<Set<string>>(new Set(["Image to Video", "Frames To Video"]));
  return (
    <Dropdown>
      <Button variant="secondary" startIcon={<AllCategoriesLineIcon />} endIcon={<DownSmallLineIcon />}>
        {selected.size ? `${selected.size} selected` : "All"}
      </Button>
      <DropdownMenu aria-label="Generation type" selectionMode="multiple" selectedKeys={selected} onSelectionChange={(k) => setSelected(new Set(k as Set<string>))} className="w-[268px] min-w-0">
        {MODES.map((m) => (
          <DropdownItem key={m.id} id={m.id} title={m.id} startContent={m.icon} />
        ))}
      </DropdownMenu>
    </Dropdown>
  );
}

type SelectionMode = "none" | "single" | "multiple";
type MenuPlacement = NonNullable<DropdownMenuProps<object>["placement"]>;
const SELECTION_MODES: SelectionMode[] = ["none", "single", "multiple"];
const MENU_PLACEMENTS: MenuPlacement[] = ["bottom start", "bottom", "bottom end", "top start", "top", "top end", "left top", "right top"];
const PG_THUMBNAIL = withBase("/visual/thumbnail-placeholder.png");

/** 调参面板的菜单项：第一项带 NEW 标签，最后一项在 isDisabled 打开时禁用。 */
const PG_ITEMS: { id: string; title: string; description: string; icon: ReactNode; iconName: string }[] = [
  { id: "image-to-video", title: "Image to Video", description: "Bring a still image to life", icon: <ImageToVideoLineIcon />, iconName: "ImageToVideoLineIcon" },
  { id: "frames-to-video", title: "Frames to Video", description: "Animate between start and end frames", icon: <FramesToVideoLineIcon />, iconName: "FramesToVideoLineIcon" },
  { id: "video-to-video", title: "Video to Video", description: "Restyle an existing clip", icon: <VideoToVideoLineIcon />, iconName: "VideoToVideoLineIcon" },
];

/**
 * 调参面板：selectionMode / placement 是 DropdownMenu 的 prop；其余开关是 DropdownItem 的 prop，对应 Figma
 * media=icon（startContent）/ media=thumbnail（thumbnail，优先于 startContent）/ showDescription / showTag / endSlot / state=disabled。
 */
function DropdownPlayground() {
  return (
    <Playground
      canvas="page"
      defaults={{
        selectionMode: "none" as SelectionMode,
        placement: "bottom start" as MenuPlacement,
        startContent: true,
        thumbnail: false,
        description: true,
        tag: false,
        endContent: false,
        isDisabled: false,
      }}
      controls={[
        { prop: "selectionMode", type: "segmented", options: SELECTION_MODES },
        { prop: "placement", type: "select", options: MENU_PLACEMENTS },
        { prop: "startContent", type: "switch", hidden: (v) => v.thumbnail },
        { prop: "thumbnail", type: "switch" },
        { prop: "description", type: "switch" },
        { prop: "tag", type: "switch" },
        { prop: "endContent", type: "switch" },
        { prop: "isDisabled", type: "switch" },
      ]}
      code={(v) => {
        const menu = [
          `aria-label="Generation type"`,
          v.selectionMode === "none" ? "onAction={(key) => console.log(key)}" : `selectionMode="${v.selectionMode}" defaultSelectedKeys={["image-to-video"]}`,
          v.placement !== "bottom start" ? `placement="${v.placement}"` : "",
        ].filter(Boolean);
        const items = PG_ITEMS.map((it, i) => {
          const attrs = [
            `id="${it.id}"`,
            `title="${it.title}"`,
            v.description ? `description="${it.description}"` : "",
            v.thumbnail ? `thumbnail="${PG_THUMBNAIL}"` : v.startContent ? `startContent={<${it.iconName} />}` : "",
            v.tag && i === 0 ? `tag={<Tag size="xs" color="accent">NEW</Tag>}` : "",
            v.endContent ? "endContent={<RightSmallLineIcon />}" : "",
            v.isDisabled && i === PG_ITEMS.length - 1 ? "isDisabled" : "",
          ].filter(Boolean);
          return `    <DropdownItem ${attrs.join(" ")} />`;
        });
        const icons = ["DownSmallLineIcon", ...(!v.thumbnail && v.startContent ? PG_ITEMS.map((it) => it.iconName) : []), ...(v.endContent ? ["RightSmallLineIcon"] : [])].sort();
        const ui = ["Button", "Dropdown", "DropdownItem", "DropdownMenu", ...(v.tag ? ["Tag"] : [])];
        return `import { ${ui.join(", ")} } from "@domoai/ui";\nimport { ${icons.join(", ")} } from "@domoai/icons";\n\n<Dropdown>\n  <Button variant="secondary" endIcon={<DownSmallLineIcon />}>Generate</Button>\n  <DropdownMenu ${menu.join(" ")}>\n${items.join("\n")}\n  </DropdownMenu>\n</Dropdown>`;
      }}
    >
      {(v) => (
        <Dropdown key={v.selectionMode}>
          <Button variant="secondary" endIcon={<DownSmallLineIcon />}>
            Generate
          </Button>
          <DropdownMenu
            aria-label="Generation type"
            placement={v.placement}
            selectionMode={v.selectionMode}
            defaultSelectedKeys={v.selectionMode === "none" ? undefined : ["image-to-video"]}
            onAction={v.selectionMode === "none" ? () => {} : undefined}
          >
            {PG_ITEMS.map((it, i) => (
              <DropdownItem
                key={it.id}
                id={it.id}
                title={it.title}
                description={v.description ? it.description : undefined}
                thumbnail={v.thumbnail ? PG_THUMBNAIL : undefined}
                startContent={!v.thumbnail && v.startContent ? it.icon : undefined}
                tag={v.tag && i === 0 ? <Tag size="xs" color="accent">NEW</Tag> : undefined}
                endContent={v.endContent ? <RightSmallLineIcon /> : undefined}
                isDisabled={v.isDisabled && i === PG_ITEMS.length - 1}
              />
            ))}
          </DropdownMenu>
        </Dropdown>
      )}
    </Playground>
  );
}

export const dropdownDocs: ComponentDocs = {
  compare: ["dropdown", "dropdown-item"],
  // 浮层面板是 surface，预览区用页面背景（黑）才分得清，与产品一致
  canvas: "page",
  preview: () => (
    <Button size="sm" variant="secondary" endIcon={<DownSmallLineIcon />}>
      DomoAI 2.5
    </Button>
  ),
  playground: DropdownPlayground,
  examples: [
    {
      id: "single-select",
      title: "单选（模型选择）",
      description:
        "对应 Figma 模型选择（4507:69435）：thumbnail 传模型 Logo 时，放在 38px 的 surface/tertiary 方块里；选中项显示浅底与对勾；标题后可加 NEW 标签。面板宽度按场景用 className 设置（这里 444px）；最大高度 355，超出后在浮层内滚动（maxHeight={355}）。生成面板里用 CreationModelMenu（在模型行下方弹出、与行同宽）。",
      code: `import { BytedanceIcon, DomoAILogo } from "@domoai/icons/brand";

<Dropdown>
  <Button variant="secondary" endIcon={<DownSmallLineIcon />}>DomoAI 2.5</Button>
  <DropdownMenu aria-label="Model" selectionMode="single" selectedKeys={selected} onSelectionChange={setSelected} maxHeight={355} className="w-[444px]">
    <DropdownItem id="seedance-2-fast" title="Seedance 2.0 Fast" description="Quicker generation with audio & cinematic shots"
      thumbnail={<BytedanceIcon size={22} />} tag={<Tag size="xs" color="accent">NEW</Tag>} />
    <DropdownItem id="domoai-2.5" title="DomoAI 2.5" description="Audio, cinematic shots & lifelike physics"
      thumbnail={<DomoAILogo variant="icon" height={28} alt="" />} tag={<Tag size="xs" color="accent">NEW</Tag>} />
    …
  </DropdownMenu>
</Dropdown>`,
      render: () => <ModelSelect />,
    },
    {
      id: "multi-select",
      title: "多选（筛选）",
      description: "对应 Figma 生成方式筛选（6129:73459）：只有标题时为单行紧凑项（图标 20px、高 44）；selectionMode=\"multiple\"，选中项右侧显示对勾。",
      code: `<Dropdown>
  <Button variant="secondary" startIcon={<AllCategoriesLineIcon />} endIcon={<DownSmallLineIcon />}>2 selected</Button>
  <DropdownMenu aria-label="Generation type" selectionMode="multiple" selectedKeys={selected} onSelectionChange={setSelected} className="w-[268px] min-w-0">
    <DropdownItem id="all" title="All" startContent={<AllCategoriesLineIcon />} />
    <DropdownItem id="i2v" title="Image to Video" startContent={<ImageToVideoLineIcon />} />
    <DropdownItem id="f2v" title="Frames To Video" startContent={<FramesToVideoLineIcon />} />
    …
  </DropdownMenu>
</Dropdown>`,
      render: () => <ModeFilter />,
    },
    {
      id: "actions",
      title: "操作菜单",
      description: "不需要选中状态时，用 onAction 处理点击；右侧可放箭头等提示。有描述的项图标 28px，只有标题的项图标 20px。",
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
      title: "缩略图（图片）",
      description: "thumbnail 传图片地址时，图片铺满 38px 圆角方块。",
      code: `<DropdownItem id="anime" title="Anime" description="Japanese animation style" thumbnail="/styles/anime.jpg" />`,
      render: () => (
        <Dropdown>
          <Button variant="secondary" endIcon={<DownSmallLineIcon />}>
            Choose style
          </Button>
          <DropdownMenu aria-label="Styles" selectionMode="single" defaultSelectedKeys={["anime"]}>
            <DropdownItem id="anime" title="Anime" description="Japanese animation style" thumbnail={withBase("/visual/upload-sample-image.jpg")} />
            <DropdownItem id="pixel" title="Pixel" description="Retro pixel art" thumbnail={withBase("/visual/upload-sample-video-poster.jpg")} />
          </DropdownMenu>
        </Dropdown>
      ),
    },
  ],
};
