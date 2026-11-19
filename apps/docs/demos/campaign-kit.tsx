"use client";

import { ArrowRightSmallLineIcon } from "@domoai/icons";
import { Accordion, AccordionItem, AnnouncementBanner, Button, Modal, SelectionGroup } from "@domoai/ui";
import { useState } from "react";
import type { ComponentDocs } from "./types";

function Billing({ size = "md" as "sm" | "md" | "lg" }) {
  const [v, setV] = useState<"monthly" | "yearly">("yearly");
  return (
    <SelectionGroup
      aria-label="Billing"
      size={size}
      value={v}
      onChange={setV}
      options={[
        { id: "monthly", label: "Monthly" },
        { id: "yearly", label: "Yearly" },
      ]}
    />
  );
}

function Plans({ variant = "filled" as "filled" | "plain" }) {
  const [v, setV] = useState("pro");
  const opts = ["Basic", "Standard", "Pro", "Team"].map((n) => ({ id: n.toLowerCase(), label: variant === "plain" ? n : `${n} plan` }));
  return (
    <div className={variant === "plain" ? "w-[351px]" : undefined}>
      <SelectionGroup aria-label="Plan" variant={variant} size="lg" value={v} onChange={setV} options={opts} />
    </div>
  );
}

export const selectionGroupDocs: ComponentDocs = {
  compare: [],
  preview: () => <Billing />,
  examples: [
    {
      id: "sizes",
      title: "尺寸",
      description: "sm 28px（移动端 Monthly / Yearly）/ md 32px / lg 36px（Pricing 套餐对比切换）。",
      code: `<SelectionGroup size="sm" … />\n<SelectionGroup size="md" … />\n<SelectionGroup size="lg" … />`,
      render: () => (
        <div className="flex flex-col items-start gap-4">
          <Billing size="sm" />
          <Billing size="md" />
          <Billing size="lg" />
        </div>
      ),
    },
    {
      id: "plans",
      title: "套餐切换",
      code: `<SelectionGroup aria-label="Plan" size="lg" value={plan} onChange={setPlan}\n  options={[{ id: "basic", label: "Basic plan" }, …]} />`,
      render: () => <Plans />,
    },
    {
      id: "plain",
      title: "plain：无底色、平分宽度",
      description: "移动端 Pricing 底部吸底栏的套餐切换。",
      code: `<SelectionGroup aria-label="Plan" variant="plain" value={plan} onChange={setPlan} options={…} />`,
      render: () => <Plans variant="plain" />,
    },
  ],
};

const FAQ = [
  { id: "modes", q: "What are Fast Mode and Relax Mode?", a: "Fast Mode uses credits and runs first. Relax Mode doesn't use credits — it just takes longer." },
  { id: "relax", q: "What’s unlimited relax generation?", a: "On Standard, Pro and Team plans you can generate in Relax Mode on supported models without spending credits." },
  { id: "promo", q: "How to use your promo code?", a: "Enter the code in the promotion code field at checkout before you pay." },
];

export const accordionDocs: ComponentDocs = {
  compare: [],
  preview: () => (
    <div className="w-80">
      <Accordion>
        <AccordionItem id="a" title="Is DomoAI free to use?">
          Yes — new accounts get free credits to try every feature.
        </AccordionItem>
      </Accordion>
    </div>
  ),
  examples: [
    {
      id: "faq",
      title: "FAQ",
      description: "默认一次只展开一项；allowsMultipleExpanded 允许同时展开多项。",
      code: `<Accordion>\n  <AccordionItem id="modes" title="What are Fast Mode and Relax Mode?">…</AccordionItem>\n  …\n</Accordion>`,
      render: () => (
        <div className="w-full max-w-[720px]">
          <Accordion defaultExpandedKeys={["modes"]}>
            {FAQ.map((f) => (
              <AccordionItem key={f.id} id={f.id} title={f.q}>
                {f.a}
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      ),
    },
  ],
};

function ModalDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onPress={() => setOpen(true)}>Open modal</Button>
      <Modal isOpen={open} onOpenChange={setOpen} aria-labelledby="demo-modal-title">
        <div className="flex flex-col items-center gap-2 px-6 pt-6 text-center">
          <h2 id="demo-modal-title" className="typo-heading-24-700 text-foreground">
            New: GPT Image 2.5
          </h2>
          <p className="typo-body-14-400 text-foreground-secondary">Sharper text, cleaner edits and faster generations.</p>
        </div>
        <div className="flex gap-2 px-6 pb-6 pt-4">
          <Button variant="secondary" size="lg" fullWidth onPress={() => setOpen(false)}>
            Later
          </Button>
          <Button size="lg" fullWidth onPress={() => setOpen(false)}>
            Try it now
          </Button>
        </div>
      </Modal>
    </>
  );
}

export const modalDocs: ComponentDocs = {
  compare: [],
  preview: () => <ModalDemo />,
  examples: [
    {
      id: "basic",
      title: "基础",
      description: "Esc / 点遮罩关闭；面板内容自行排版。站内通知弹窗（轮播）见 apps/campaign 的 SitePopup。",
      code: `<Modal isOpen={open} onOpenChange={setOpen} aria-labelledby="title">\n  …\n</Modal>`,
      render: () => <ModalDemo />,
    },
  ],
};

function BannerDemo({ tone }: { tone: "accent" | "dark" }) {
  const [shown, setShown] = useState(true);
  if (!shown)
    return (
      <Button size="sm" variant="secondary" onPress={() => setShown(true)}>
        Show again
      </Button>
    );
  return (
    <div className="w-full">
      <AnnouncementBanner tone={tone} actionLabel="Claim Deal" actionIcon={<ArrowRightSmallLineIcon size={16} />} href="#" onDismiss={() => setShown(false)}>
        Black Friday Sale: Save up to 37% on DomoAI!
      </AnnouncementBanner>
    </div>
  );
}

export const announcementBannerDocs: ComponentDocs = {
  compare: [],
  preview: () => <BannerDemo tone="accent" />,
  examples: [
    {
      id: "accent",
      title: "accent（Figma 原稿）",
      code: `<AnnouncementBanner actionLabel="Claim Deal" actionIcon={<ArrowRightSmallLineIcon size={16} />} href="/pricing?promotion_code=BLACKFRIDAY26" onDismiss={hide}>\n  Black Friday Sale: Save up to 37% on DomoAI!\n</AnnouncementBanner>`,
      render: () => <BannerDemo tone="accent" />,
    },
    {
      id: "dark",
      title: "dark（深色底，Figma 待补）",
      code: `<AnnouncementBanner tone="dark" actionLabel="Claim Deal" href="…" onDismiss={hide}>…</AnnouncementBanner>`,
      render: () => <BannerDemo tone="dark" />,
    },
  ],
};
