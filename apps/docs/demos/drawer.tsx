"use client";

import { CloseLineIcon } from "@domoai/icons";
import { Button, Drawer, DrawerBody, DrawerFooter, DrawerHeader, type DrawerPlacement } from "@domoai/ui";
import { useState, type ReactNode } from "react";
import type { ComponentDocs } from "./types";

const BODY = "This is the body text. You can show or hide it depending on your use case.";
const THUMBNAIL = "/visual/thumbnail-placeholder.png";

function Demo({ label, children }: { label: string; children: (open: boolean, setOpen: (v: boolean) => void) => ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        {label}
      </Button>
      {children(open, setOpen)}
    </>
  );
}

function BasicDrawer({ open, setOpen, placement }: { open: boolean; setOpen: (v: boolean) => void; placement?: DrawerPlacement }) {
  return (
    <Drawer isOpen={open} onOpenChange={setOpen} placement={placement}>
      <DrawerHeader title="Header Title" />
      <DrawerBody>
        <p>{BODY}</p>
        <img src={THUMBNAIL} alt="" className="aspect-video w-full rounded-md object-cover" />
      </DrawerBody>
      <DrawerFooter>
        <Button slot="close">OK</Button>
      </DrawerFooter>
    </Drawer>
  );
}

const PLACEMENTS: DrawerPlacement[] = ["bottom", "top", "left", "right"];

export const drawerDocs: ComponentDocs = {
  canvas: "page",
  compare: ["drawer"],
  preview: () => <Demo label="Open drawer">{(open, setOpen) => <BasicDrawer open={open} setOpen={setOpen} />}</Demo>,
  examples: [
    {
      id: "basic",
      title: "底部抽屉",
      description: "Figma 规格：拖拽条 + 标题（Body/16-700）+ 内容（Body/14-400 secondary）+ 撑满宽度的主按钮。可下拉、点遮罩或 Esc 关闭。",
      code: `<Drawer isOpen={open} onOpenChange={setOpen}>
  <DrawerHeader title="Header Title" />
  <DrawerBody>
    <p>This is the body text. You can show or hide it depending on your use case.</p>
    <img src={cover} alt="" className="aspect-video w-full rounded-md object-cover" />
  </DrawerBody>
  <DrawerFooter>
    <Button slot="close">OK</Button>
  </DrawerFooter>
</Drawer>`,
      render: () => <Demo label="Open drawer">{(open, setOpen) => <BasicDrawer open={open} setOpen={setOpen} />}</Demo>,
    },
    {
      id: "actions",
      title: "两个操作 + 头部按钮",
      description: "DrawerFooter 里的按钮自动平分宽度；DrawerHeader 的 endContent 放在标题右侧。",
      code: `<Drawer isOpen={open} onOpenChange={setOpen}>
  <DrawerHeader title="Delete video?" endContent={<Button variant="ghost" size="sm" isIconOnly slot="close" aria-label="Close"><CloseLineIcon /></Button>} />
  <DrawerBody>This video will be removed from your assets.</DrawerBody>
  <DrawerFooter>
    <Button variant="outline" slot="close">Cancel</Button>
    <Button variant="primary-danger">Delete</Button>
  </DrawerFooter>
</Drawer>`,
      render: () => (
        <Demo label="Two actions">
          {(open, setOpen) => (
            <Drawer isOpen={open} onOpenChange={setOpen}>
              <DrawerHeader
                title="Delete video?"
                endContent={
                  <Button variant="ghost" size="sm" isIconOnly slot="close" aria-label="Close">
                    <CloseLineIcon />
                  </Button>
                }
              />
              <DrawerBody>This video will be removed from your assets.</DrawerBody>
              <DrawerFooter>
                <Button variant="outline" slot="close">
                  Cancel
                </Button>
                <Button variant="primary-danger" onPress={() => setOpen(false)}>
                  Delete
                </Button>
              </DrawerFooter>
            </Drawer>
          )}
        </Demo>
      ),
    },
    {
      id: "placement",
      title: "方向",
      description: "Figma 只设计了 bottom。其他方向沿用同样的面板样式，圆角在朝向页面的一侧，左右抽屉宽 375px；没有拖拽条。",
      code: PLACEMENTS.map((p) => `<Drawer placement="${p}" isOpen={open} onOpenChange={setOpen}>…</Drawer>`).join("\n"),
      render: () => (
        <>
          {PLACEMENTS.map((p) => (
            <Demo key={p} label={p}>
              {(open, setOpen) => <BasicDrawer open={open} setOpen={setOpen} placement={p} />}
            </Demo>
          ))}
        </>
      ),
    },
  ],
};
