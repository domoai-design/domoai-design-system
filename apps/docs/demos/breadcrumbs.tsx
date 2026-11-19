"use client";

import { Breadcrumbs, BreadcrumbsItem } from "@domoai/ui";
import type { ComponentDocs } from "./types";

export const breadcrumbsDocs: ComponentDocs = {
  compare: ["breadcrumbs"],
  preview: () => (
    <Breadcrumbs>
      <BreadcrumbsItem href="#">Home</BreadcrumbsItem>
      <BreadcrumbsItem>Projects</BreadcrumbsItem>
    </Breadcrumbs>
  ),
  examples: [
    {
      id: "basic",
      title: "基础",
      description: "链接为 Body/14-400、60% 白，hover 变白并加粗到 500；最后一项是当前页（白色、不可点击），指向它的箭头也为白色。",
      code: `<Breadcrumbs>
  <BreadcrumbsItem href="/">Home</BreadcrumbsItem>
  <BreadcrumbsItem href="/projects">Projects</BreadcrumbsItem>
  <BreadcrumbsItem href="/projects/42">Summer campaign</BreadcrumbsItem>
  <BreadcrumbsItem>Untitled video</BreadcrumbsItem>
</Breadcrumbs>`,
      render: () => (
        <Breadcrumbs>
          <BreadcrumbsItem href="#">Home</BreadcrumbsItem>
          <BreadcrumbsItem href="#">Projects</BreadcrumbsItem>
          <BreadcrumbsItem href="#">Summer campaign</BreadcrumbsItem>
          <BreadcrumbsItem>Untitled video</BreadcrumbsItem>
        </Breadcrumbs>
      ),
    },
    {
      id: "two-levels",
      title: "两级",
      code: `<Breadcrumbs>
  <BreadcrumbsItem href="/assets">Assets</BreadcrumbsItem>
  <BreadcrumbsItem>Images</BreadcrumbsItem>
</Breadcrumbs>`,
      render: () => (
        <Breadcrumbs>
          <BreadcrumbsItem href="#">Assets</BreadcrumbsItem>
          <BreadcrumbsItem>Images</BreadcrumbsItem>
        </Breadcrumbs>
      ),
    },
    {
      id: "on-action",
      title: "不跳转，只回调",
      description: "不传 href 时用 Breadcrumbs 的 onAction 处理点击（如在同一页面内切换文件夹）。",
      code: `<Breadcrumbs onAction={(key) => openFolder(key)}>
  <BreadcrumbsItem id="root">My files</BreadcrumbsItem>
  <BreadcrumbsItem id="2025">2025</BreadcrumbsItem>
  <BreadcrumbsItem id="nov">November</BreadcrumbsItem>
</Breadcrumbs>`,
      render: () => (
        <Breadcrumbs onAction={() => {}}>
          <BreadcrumbsItem id="root">My files</BreadcrumbsItem>
          <BreadcrumbsItem id="2025">2025</BreadcrumbsItem>
          <BreadcrumbsItem id="nov">November</BreadcrumbsItem>
        </Breadcrumbs>
      ),
    },
  ],
};
