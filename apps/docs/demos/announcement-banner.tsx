"use client";

import { ArrowRightSmallLineIcon } from "@domoai/icons";
import { AnnouncementBanner, Button, type AnnouncementBannerProps } from "@domoai/ui";
import { useState } from "react";
import type { ComponentDocs } from "./types";

/** 可关闭的示例：关闭后显示「Show again」按钮。 */
function BannerDemo(props: Omit<AnnouncementBannerProps, "onDismiss"> & { dismissible?: boolean }) {
  const { dismissible = true, ...rest } = props;
  const [shown, setShown] = useState(true);
  if (!shown)
    return (
      <Button size="sm" variant="secondary" onPress={() => setShown(true)}>
        Show again
      </Button>
    );
  return (
    <div className="w-full">
      <AnnouncementBanner {...rest} onDismiss={dismissible ? () => setShown(false) : undefined} />
    </div>
  );
}

export const announcementBannerDocs: ComponentDocs = {
  compare: ["announcement-banner"],
  preview: () => (
    <BannerDemo actionLabel="Learn more" href="#">
      Video lip sync is coming soon
    </BannerDemo>
  ),
  examples: [
    {
      id: "default",
      title: "产品公告（Figma 默认）",
      description: "Figma 属性对应：message → children，showAction → actionLabel，dismissible → onDismiss。",
      code: `<AnnouncementBanner actionLabel="Learn more" href="/lip-sync" onDismiss={hide}>\n  Video lip sync is coming soon\n</AnnouncementBanner>`,
      render: () => (
        <BannerDemo actionLabel="Learn more" href="#">
          Video lip sync is coming soon
        </BannerDemo>
      ),
    },
    {
      id: "campaign",
      title: "活动公告",
      description: "按钮文字后可加箭头图标（hover 右移）；≥768px 时 accessory 显示在文案和按钮之间（如倒计时）。",
      code: `<AnnouncementBanner actionLabel="Claim Deal" actionIcon={<ArrowRightSmallLineIcon size={16} />} href="/pricing?promotion_code=BLACKFRIDAY26" onDismiss={hide}>\n  Black Friday Sale: Save up to 37% on DomoAI!\n</AnnouncementBanner>`,
      render: () => (
        <BannerDemo actionLabel="Claim Deal" actionIcon={<ArrowRightSmallLineIcon size={16} />} href="#">
          Black Friday Sale: Save up to 37% on DomoAI!
        </BannerDemo>
      ),
    },
    {
      id: "dark",
      title: "dark（深色底，Figma 待补）",
      description: "深色主视觉的活动页用 tone=\"dark\"：深色底 + 品牌绿按钮。",
      code: `<AnnouncementBanner tone="dark" actionLabel="Claim Deal" actionIcon={<ArrowRightSmallLineIcon size={16} />} href="…" onDismiss={hide}>…</AnnouncementBanner>`,
      render: () => (
        <BannerDemo tone="dark" actionLabel="Claim Deal" actionIcon={<ArrowRightSmallLineIcon size={16} />} href="#">
          Black Friday Sale: Save up to 37% on DomoAI!
        </BannerDemo>
      ),
    },
    {
      id: "minimal",
      title: "无按钮 / 不可关闭",
      description: "showAction=false：不传 actionLabel；dismissible=false：不传 onDismiss。",
      code: `<AnnouncementBanner>Scheduled maintenance on Nov 30, 02:00–04:00 UTC.</AnnouncementBanner>`,
      render: () => <BannerDemo dismissible={false}>Scheduled maintenance on Nov 30, 02:00–04:00 UTC.</BannerDemo>,
    },
  ],
};
