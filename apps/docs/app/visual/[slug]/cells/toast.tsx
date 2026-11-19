"use client";

import { ToastProvider, createToaster, type ToastType } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";
import { useEffect, useState } from "react";

/** 每格一个独立队列，Toast 渲染在格子内（container 模式），不自动消失。文字与 Figma 变体一致。 */
export function Render({ cell }: { cell: Cell }) {
  const { type, title } = cell.props as { type: ToastType; title: string };
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [toaster] = useState(() => createToaster());
  useEffect(() => {
    const id = toaster.show(type, title, { description: "Description text.", action: { label: "Button", onPress: () => false }, timeout: 0 });
    return () => toaster.close(id);
  }, [toaster, type, title]);
  // 容器比格子宽，避免文字宽度的亚像素误差导致换行；截图仍按格子坐标裁剪
  return (
    <div ref={setEl} className="relative h-full w-[480px] shrink-0">
      <ToastProvider toaster={toaster} container={el} placement="top start" />
    </div>
  );
}
