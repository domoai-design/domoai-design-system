"use client";

import { DownSmallLineIcon, CubeLineIcon } from "@domoai/icons";
import { Tab, TabList, TabPanel, Tabs, type TabsDensity, type TabsVariant } from "@domoai/ui";
import { useState } from "react";
import type { ComponentDocs } from "./types";

const ITEMS = [
  { id: "images", label: "Images", count: 9 },
  { id: "videos", label: "Videos", count: 12 },
  { id: "audio", label: "Audio" },
  { id: "drafts", label: "Drafts" },
];

function Demo({ variant, density, withPanels = false }: { variant: TabsVariant; density: TabsDensity; withPanels?: boolean }) {
  const [tab, setTab] = useState<string>("images");
  return (
    <div className="w-full">
      <Tabs variant={variant} density={density} selectedKey={tab} onSelectionChange={(k: string | number) => setTab(String(k))} disabledKeys={["drafts"]}>
        <TabList aria-label="Assets">
          {ITEMS.map((it) => (
            <Tab key={it.id} id={it.id} badge={variant === "secondary" ? undefined : it.count}>
              {it.label}
            </Tab>
          ))}
        </TabList>
        {withPanels
          ? ITEMS.map((it) => (
              <TabPanel key={it.id} id={it.id}>
                <p className="typo-body-14-400 text-foreground-secondary">{it.label} panel</p>
              </TabPanel>
            ))
          : null}
      </Tabs>
    </div>
  );
}

const code = (variant: TabsVariant, density: TabsDensity, badge = true) =>
  `<Tabs variant="${variant}" density="${density}" selectedKey={tab} onSelectionChange={setTab} disabledKeys={["drafts"]}>
  <TabList aria-label="Assets">
    <Tab id="images"${badge ? " badge={9}" : ""}>Images</Tab>
    <Tab id="videos"${badge ? " badge={12}" : ""}>Videos</Tab>
    <Tab id="audio">Audio</Tab>
    <Tab id="drafts">Drafts</Tab>
  </TabList>
</Tabs>`;

export const tabsDocs: ComponentDocs = {
  compare: ["tabs", "tabs-element"],
  preview: () => <Demo variant="primary" density="mobile" />,
  examples: [
    {
      id: "primary",
      title: "Primary（品牌色下划线）",
      description: "density=\"web\"：20px 字号、20px 徽标、2px 下划线；density=\"mobile\"：16px 字号、16px 徽标、1.5px 下划线。hover 文字变为 80% 白，disabled 不可点击。",
      code: `${code("primary", "web")}\n\n${code("primary", "mobile")}`,
      render: () => (
        <div className="flex w-full flex-col gap-8">
          <Demo variant="primary" density="web" />
          <Demo variant="primary" density="mobile" />
        </div>
      ),
    },
    {
      id: "modal",
      title: "Modal（弹窗内）",
      description: "弹窗 / 抽屉中使用，白色 2px 下划线、16px 字号。",
      code: code("modal", "web"),
      render: () => <Demo variant="modal" density="web" />,
    },
    {
      id: "secondary",
      title: "Secondary（胶囊）",
      description: "选中项为 default-hover 胶囊底；web 32px / mobile 28px 高。胶囊样式不显示徽标，可用 startIcon / endIcon。",
      code: `${code("secondary", "web", false)}\n\n${code("secondary", "mobile", false)}`,
      render: () => (
        <div className="flex w-full flex-col gap-6">
          <Demo variant="secondary" density="web" />
          <Demo variant="secondary" density="mobile" />
        </div>
      ),
    },
    {
      id: "icons",
      title: "胶囊带图标",
      description: "startIcon / endIcon 对应 Figma .TabsElement 中默认隐藏的 CubeLine / DownSmallLine 图标位，尺寸 14 / 16px。",
      code: `<Tabs variant="secondary" defaultSelectedKey="all">
  <TabList aria-label="Filter">
    <Tab id="all" startIcon={<CubeLineIcon />}>All</Tab>
    <Tab id="model" endIcon={<DownSmallLineIcon />}>Model</Tab>
  </TabList>
</Tabs>`,
      render: () => (
        <Tabs variant="secondary" defaultSelectedKey="all">
          <TabList aria-label="Filter">
            <Tab id="all" startIcon={<CubeLineIcon />}>
              All
            </Tab>
            <Tab id="model" endIcon={<DownSmallLineIcon />}>
              Model
            </Tab>
          </TabList>
        </Tabs>
      ),
    },
    {
      id: "panels",
      title: "带内容面板",
      description: "TabPanel 的 id 与 Tab 的 id 对应；标签栏与面板间距 16px。",
      code: `<Tabs defaultSelectedKey="images">
  <TabList aria-label="Assets">
    <Tab id="images" badge={9}>Images</Tab>
    <Tab id="videos">Videos</Tab>
  </TabList>
  <TabPanel id="images">…</TabPanel>
  <TabPanel id="videos">…</TabPanel>
</Tabs>`,
      render: () => <Demo variant="primary" density="mobile" withPanels />,
    },
  ],
};
