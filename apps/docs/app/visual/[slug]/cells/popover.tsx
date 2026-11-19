"use client";

import { Popover, PopoverContent, type PopoverPlacement } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";
import { useRef, type CSSProperties } from "react";

// 与 Figma 变体里的文字完全一致（含正文末尾空格）
const BODY = "This is the body text. You can show or hide it depending on your use case. ";
const IMAGE = "/visual/thumbnail-placeholder.png";
const OFFSET = 8; // 气泡与锚点的距离
const ANCHOR = 46; // 锚点在对齐方向上的长度：中心距起始端 23px，箭头（14px）正好落在 Figma 的 16px 处

/** 锚点相对变体的位置：让气泡落在 Figma 变体处，箭头指向锚点中心。 */
function anchorStyle(placement: string, w: number, h: number): CSSProperties {
  const [side, align] = placement.split(" ");
  const along = (len: number) => (align === "top" || align === "start" ? 0 : align === "bottom" || align === "end" ? len - ANCHOR : (len - ANCHOR) / 2);
  switch (side) {
    case "right":
      return { left: -OFFSET - 20, top: along(h), width: 20, height: ANCHOR };
    case "left":
      return { left: w + OFFSET, top: along(h), width: 20, height: ANCHOR };
    case "bottom":
      return { left: along(w), top: -OFFSET - 20, width: ANCHOR, height: 20 };
    default:
      return { left: along(w), top: h + OFFSET, width: ANCHOR, height: 20 };
  }
}

export function Render({ cell }: { cell: Cell }) {
  const { placement, frame, id, render } = cell.props as { placement: PopoverPlacement; frame: [number, number, number, number]; id: string; render: boolean };
  const anchor = useRef<HTMLDivElement>(null);
  if (!render) return null;
  const [fx, fy, w, h] = frame;
  const style = anchorStyle(placement, w, h);
  return (
    <>
      <div
        ref={anchor}
        aria-hidden
        style={{ ...style, position: "absolute", left: (style.left as number) + fx - cell.x, top: (style.top as number) + fy - cell.y, visibility: "hidden" }}
      />
      <Popover isOpen>
        <PopoverContent
          data-visual-popover={id}
          triggerRef={anchor}
          isNonModal
          placement={placement}
          offset={OFFSET}
          title="Header Title"
          image={IMAGE}
          progress="1 of 5"
          onPrev={() => {}}
          onNext={() => {}}
        >
          {BODY}
        </PopoverContent>
      </Popover>
    </>
  );
}
