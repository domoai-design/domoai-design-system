"use client";

import { CloseLineIcon } from "@domoai/icons";
import { Button, Drawer, DrawerBody, DrawerFooter, DrawerHeader, type DrawerPlacement } from "@domoai/ui";
import { useState, type ReactNode } from "react";
import { Playground } from "../site/playground";
import { withBase } from "../lib/base-path";
import type { ComponentDocs } from "./types";

const BODY = "This is the body text. You can show or hide it depending on your use case.";
const THUMBNAIL = withBase("/visual/thumbnail-placeholder.png");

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

const PG_BODY = "Anyone with the link can watch this video. You can turn off sharing at any time.";

/**
 * 调参面板：placement（Figma 只设计了 bottom，其他方向没有拖拽条）、isDismissable、isKeyboardDismissDisabled；
 * endContent 是 DrawerHeader 右侧的插槽，这里放一个关闭按钮。
 */
function DrawerPlayground() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Playground
      canvas="page"
      defaults={{ placement: "bottom" as DrawerPlacement, endContent: false, isDismissable: true, isKeyboardDismissDisabled: false }}
      controls={[
        { prop: "placement", type: "segmented", options: PLACEMENTS },
        { prop: "endContent", type: "switch" },
        { prop: "isDismissable", type: "switch" },
        { prop: "isKeyboardDismissDisabled", type: "switch" },
      ]}
      code={(v) => {
        const attrs = [
          v.placement !== "bottom" ? `placement="${v.placement}"` : "",
          v.isDismissable ? "" : "isDismissable={false}",
          v.isKeyboardDismissDisabled ? "isKeyboardDismissDisabled" : "",
          "isOpen={isOpen}",
          "onOpenChange={setIsOpen}",
        ].filter(Boolean);
        const header = v.endContent
          ? `<DrawerHeader\n          title="Share video"\n          endContent={\n            <Button variant="ghost" size="sm" isIconOnly slot="close" aria-label="Close">\n              <CloseLineIcon />\n            </Button>\n          }\n        />`
          : `<DrawerHeader title="Share video" />`;
        return `import { Button, Drawer, DrawerBody, DrawerFooter, DrawerHeader } from "@domoai/ui";\n${v.endContent ? `import { CloseLineIcon } from "@domoai/icons";\n` : ""}import { useState } from "react";\n\nexport function DrawerDemo() {\n  const [isOpen, setIsOpen] = useState(false);\n  return (\n    <>\n      <Button variant="secondary" onPress={() => setIsOpen(true)}>Open drawer</Button>\n      <Drawer ${attrs.join(" ")}>\n        ${header}\n        <DrawerBody>\n          <p>${PG_BODY}</p>\n          <img src="${THUMBNAIL}" alt="" className="aspect-video w-full rounded-md object-cover" />\n        </DrawerBody>\n        <DrawerFooter>\n          <Button slot="close">Copy link</Button>\n        </DrawerFooter>\n      </Drawer>\n    </>\n  );\n}`;
      }}
    >
      {(v) => (
        <>
          <Button variant="secondary" onPress={() => setIsOpen(true)}>
            Open drawer
          </Button>
          <Drawer placement={v.placement} isDismissable={v.isDismissable} isKeyboardDismissDisabled={v.isKeyboardDismissDisabled} isOpen={isOpen} onOpenChange={setIsOpen}>
            <DrawerHeader
              title="Share video"
              endContent={
                v.endContent ? (
                  <Button variant="ghost" size="sm" isIconOnly slot="close" aria-label="Close">
                    <CloseLineIcon />
                  </Button>
                ) : undefined
              }
            />
            <DrawerBody>
              <p>{PG_BODY}</p>
              <img src={THUMBNAIL} alt="" className="aspect-video w-full rounded-md object-cover" />
            </DrawerBody>
            <DrawerFooter>
              <Button slot="close">Copy link</Button>
            </DrawerFooter>
          </Drawer>
        </>
      )}
    </Playground>
  );
}

export const drawerDocs: ComponentDocs = {
  canvas: "page",
  compare: ["drawer"],
  preview: () => <Demo label="Open drawer">{(open, setOpen) => <BasicDrawer open={open} setOpen={setOpen} />}</Demo>,
  playground: DrawerPlayground,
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
