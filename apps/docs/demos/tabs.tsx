"use client";

import { DownSmallLineIcon, CubeLineIcon } from "@domoai/icons";
import { Tab, TabList, TabPanel, Tabs, type TabsDensity, type TabsVariant } from "@domoai/ui";
import { useState } from "react";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

const ITEMS = [
  { id: "images", label: "Images", count: 9 },
  { id: "videos", label: "Videos", count: 12 },
  { id: "audio", label: "Audio" },
  { id: "drafts", label: "Drafts" },
];

function Demo({ variant, density, withPanels = true }: { variant: TabsVariant; density: TabsDensity; withPanels?: boolean }) {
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
  <TabPanel id="images">…</TabPanel>
  <TabPanel id="videos">…</TabPanel>
  <TabPanel id="audio">…</TabPanel>
  <TabPanel id="drafts">…</TabPanel>
</Tabs>`;

const VARIANTS: TabsVariant[] = ["primary", "secondary", "modal"];
const DENSITIES: TabsDensity[] = ["web", "mobile"];

/**
 * 调参面板：variant / density 对应 Figma Tabs 组件集；badge（showBadge）只在 primary / modal 显示，
 * startIcon / endIcon（.TabsElement 隐藏的 CubeLine / DownSmallLine 图标位）只在 secondary 显示；modal 只有一种尺寸，忽略 density。
 * 不生效的控件按 variant 隐藏，代码里也不写出。
 */
function TabsPlayground() {
  return (
    <Playground
      defaults={{ variant: "primary" as TabsVariant, density: "web" as TabsDensity, badge: true, startIcon: false, endIcon: false, isDisabled: false }}
      controls={[
        { prop: "variant", type: "segmented", options: VARIANTS },
        { prop: "density", type: "segmented", options: DENSITIES, hidden: (v) => v.variant === "modal" },
        { prop: "badge", type: "switch", hidden: (v) => v.variant === "secondary" },
        { prop: "startIcon", type: "switch", hidden: (v) => v.variant !== "secondary" },
        { prop: "endIcon", type: "switch", hidden: (v) => v.variant !== "secondary" },
        { prop: "isDisabled", type: "switch" },
      ]}
      code={(v) => {
        const pill = v.variant === "secondary";
        const badge = v.badge && !pill;
        const start = v.startIcon && pill;
        const end = v.endIcon && pill;
        const root = [
          v.variant !== "primary" ? `variant="${v.variant}"` : "",
          v.density !== "web" && v.variant !== "modal" ? `density="${v.density}"` : "",
          v.isDisabled ? "isDisabled" : "",
          `defaultSelectedKey="images"`,
        ].filter(Boolean);
        const icons = [start ? "CubeLineIcon" : "", end ? "DownSmallLineIcon" : ""].filter(Boolean);
        const tabs = ITEMS.map((it) => {
          const attrs = [`id="${it.id}"`, badge && it.count ? `badge={${it.count}}` : "", start ? "startIcon={<CubeLineIcon />}" : "", end ? "endIcon={<DownSmallLineIcon />}" : ""].filter(Boolean);
          return `    <Tab ${attrs.join(" ")}>${it.label}</Tab>`;
        });
        return `import { Tab, TabList, TabPanel, Tabs } from "@domoai/ui";\n${icons.length ? `import { ${icons.join(", ")} } from "@domoai/icons";\n` : ""}\n<Tabs ${root.join(" ")}>\n  <TabList aria-label="Assets">\n${tabs.join("\n")}\n  </TabList>\n${ITEMS.map((it) => `  <TabPanel id="${it.id}">…</TabPanel>`).join("\n")}\n</Tabs>`;
      }}
    >
      {(v) => {
        const pill = v.variant === "secondary";
        return (
          <div className="w-full">
            <Tabs key={`${v.variant}-${v.density}`} variant={v.variant} density={v.density} isDisabled={v.isDisabled} defaultSelectedKey="images">
              <TabList aria-label="Assets">
                {ITEMS.map((it) => (
                  <Tab
                    key={it.id}
                    id={it.id}
                    badge={v.badge && !pill ? it.count : undefined}
                    startIcon={v.startIcon && pill ? <CubeLineIcon /> : undefined}
                    endIcon={v.endIcon && pill ? <DownSmallLineIcon /> : undefined}
                  >
                    {it.label}
                  </Tab>
                ))}
              </TabList>
              {ITEMS.map((it) => (
                <TabPanel key={it.id} id={it.id}>
                  <p className="typo-body-14-400 text-foreground-secondary">{it.label} panel</p>
                </TabPanel>
              ))}
            </Tabs>
          </div>
        );
      }}
    </Playground>
  );
}

export const tabsDocs: ComponentDocs = {
  compare: ["tabs", "tabs-element"],
  preview: () => <Demo variant="primary" density="mobile" />,
  playground: TabsPlayground,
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
  <TabPanel id="all">…</TabPanel>
  <TabPanel id="model">…</TabPanel>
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
          <TabPanel id="all">
            <p className="typo-body-14-400 text-foreground-secondary">All assets</p>
          </TabPanel>
          <TabPanel id="model">
            <p className="typo-body-14-400 text-foreground-secondary">Filtered by model</p>
          </TabPanel>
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
