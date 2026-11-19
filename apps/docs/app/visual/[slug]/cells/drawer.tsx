"use client";

import { Button, Drawer, DrawerBody, DrawerFooter, DrawerHeader } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";
import { OverlayBox } from "./modal";

// 与 Figma Drawer 里的文字完全一致（含末尾空格）
const BODY = "This is the body text. You can show or hide it depending on your use case. ";

export function Render({ cell }: { cell: Cell }) {
  const { frame, render } = cell.props as { frame: [number, number, number, number]; render: boolean };
  if (!render) return null;
  return (
    <OverlayBox cell={cell} frame={frame}>
      {(el) => (
        <Drawer isOpen portalContainer={el} isDismissable={false} isKeyboardDismissDisabled>
          <DrawerHeader title="Header Title" />
          <DrawerBody>
            <p data-visual-part="text">{BODY}</p>
            {/* 图片 351×197（不比对，只占位） */}
            <div className="h-[197px] shrink-0 rounded-md" aria-hidden />
          </DrawerBody>
          <DrawerFooter>
            <Button>OK</Button>
          </DrawerFooter>
        </Drawer>
      )}
    </OverlayBox>
  );
}
