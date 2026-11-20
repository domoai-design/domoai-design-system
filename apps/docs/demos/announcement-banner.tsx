"use client";

import { ArrowRightSmallLineIcon } from "@domoai/icons";
import { AnnouncementBanner, Button, type AnnouncementBannerProps, type AnnouncementBannerTone } from "@domoai/ui";
import { useState } from "react";
import { Playground } from "../site/playground";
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

const TONES: AnnouncementBannerTone[] = ["accent", "dark"];
const PG_MESSAGE = "Video lip sync is coming soon";

/**
 * 调参面板：tone；actionLabel 对应 Figma showAction，onDismiss 对应 dismissible（传了才显示按钮 / 关闭按钮），
 * actionIcon 是按钮文字后的箭头（Figma 待补）。关闭后显示「Show again」。
 */
function AnnouncementBannerPlayground() {
  return (
    <Playground
      defaults={{ tone: "accent" as AnnouncementBannerTone, actionLabel: true, actionIcon: false, onDismiss: true }}
      controls={[
        { prop: "tone", type: "segmented", options: TONES },
        { prop: "actionLabel", type: "switch" },
        { prop: "actionIcon", type: "switch", hidden: (v) => !v.actionLabel },
        { prop: "onDismiss", type: "switch" },
      ]}
      code={(v) => {
        const attrs = [
          v.tone !== "accent" ? `tone="${v.tone}"` : "",
          v.actionLabel ? `actionLabel="Learn more"` : "",
          v.actionLabel && v.actionIcon ? "actionIcon={<ArrowRightSmallLineIcon size={16} />}" : "",
          v.actionLabel ? `href="/lip-sync"` : "",
          v.onDismiss ? "onDismiss={() => setIsShown(false)}" : "",
        ].filter(Boolean);
        const imports = `import { AnnouncementBanner } from "@domoai/ui";\n${v.actionLabel && v.actionIcon ? `import { ArrowRightSmallLineIcon } from "@domoai/icons";\n` : ""}`;
        const open = attrs.length ? `<AnnouncementBanner ${attrs.join(" ")}>` : "<AnnouncementBanner>";
        if (!v.onDismiss) return `${imports}\n${open}\n  ${PG_MESSAGE}\n</AnnouncementBanner>`;
        return `${imports}import { useState } from "react";\n\nexport function LipSyncBanner() {\n  const [isShown, setIsShown] = useState(true);\n  if (!isShown) return null;\n  return (\n    ${open}\n      ${PG_MESSAGE}\n    </AnnouncementBanner>\n  );\n}`;
      }}
    >
      {(v) => (
        <BannerDemo
          key={String(v.onDismiss)}
          tone={v.tone}
          actionLabel={v.actionLabel ? "Learn more" : undefined}
          actionIcon={v.actionLabel && v.actionIcon ? <ArrowRightSmallLineIcon size={16} /> : undefined}
          href={v.actionLabel ? "#" : undefined}
          dismissible={v.onDismiss}
        >
          {PG_MESSAGE}
        </BannerDemo>
      )}
    </Playground>
  );
}

export const announcementBannerDocs: ComponentDocs = {
  compare: ["announcement-banner"],
  preview: () => (
    <BannerDemo actionLabel="Learn more" href="#">
      Video lip sync is coming soon
    </BannerDemo>
  ),
  playground: AnnouncementBannerPlayground,
  examples: [
    {
      id: "default",
      fullBleed: true,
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
      fullBleed: true,
      title: "活动公告",
      description: "按钮文字后可加箭头图标（hover 右移）；横幅宽度 ≥768px 时 accessory 显示在文案和按钮之间（如倒计时）。",
      code: `<AnnouncementBanner actionLabel="Claim Deal" actionIcon={<ArrowRightSmallLineIcon size={16} />} href="/pricing?promotion_code=BLACKFRIDAY26" onDismiss={hide}>\n  Black Friday Sale: Save up to 37% on DomoAI!\n</AnnouncementBanner>`,
      render: () => (
        <BannerDemo actionLabel="Claim Deal" actionIcon={<ArrowRightSmallLineIcon size={16} />} href="#">
          Black Friday Sale: Save up to 37% on DomoAI!
        </BannerDemo>
      ),
    },
    {
      id: "dark",
      fullBleed: true,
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
      fullBleed: true,
      title: "无按钮 / 不可关闭",
      description: "showAction=false：不传 actionLabel；dismissible=false：不传 onDismiss。",
      code: `<AnnouncementBanner>Scheduled maintenance on Nov 30, 02:00–04:00 UTC.</AnnouncementBanner>`,
      render: () => <BannerDemo dismissible={false}>Scheduled maintenance on Nov 30, 02:00–04:00 UTC.</BannerDemo>,
    },
    {
      id: "narrow",
      title: "窄容器（手机）",
      description:
        "横幅按自身宽度响应（容器查询，断点 768px）：宽度不足 768px 时文案左对齐、Body/14-500，按钮与关闭按钮靠右；accessory 隐藏。放进侧栏旁的主区域等较窄容器时同样生效。",
      code: `<div className="max-w-sm">\n  <AnnouncementBanner actionLabel="Learn more" href="/lip-sync" onDismiss={hide}>\n    Video lip sync is coming soon\n  </AnnouncementBanner>\n</div>`,
      render: () => (
        <div className="w-full max-w-sm">
          <BannerDemo actionLabel="Learn more" href="#">
            Video lip sync is coming soon
          </BannerDemo>
        </div>
      ),
    },
  ],
};
