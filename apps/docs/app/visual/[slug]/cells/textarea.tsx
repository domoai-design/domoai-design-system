"use client";

import { CloseLineIcon, DownSmallLineIcon, HelpFillIcon, OptimizeLineIcon, ProfileLineIcon } from "@domoai/icons";
import { Button, TextArea, TextAreaAction } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";
import { useEffect, useRef } from "react";

// 与 Figma 示例文字保持一致
const PLACEHOLDER = "Describe your video, accurate prompt could make generation result better.";
const VALUE = "A robot dancing in neon lights.";

export function Render({ cell }: { cell: Cell }) {
  const { variant, hasValue } = cell.props as { variant: "default" | "speech"; hasValue: boolean };
  const ref = useRef<HTMLDivElement>(null);
  // 聚焦态要聚焦的是 textarea，而不是排在它前面的头部按钮
  useEffect(() => {
    ref.current?.querySelector("textarea")?.setAttribute("data-visual-target", "");
  }, []);

  return (
    <div ref={ref} className="w-full">
      {variant === "speech" ? (
        <TextArea
          variant="speech"
          aria-label="Speech"
          placeholder={PLACEHOLDER}
          defaultValue={hasValue ? VALUE : undefined}
          headerStart={
            <Button variant="outline" size="xs" startIcon={<ProfileLineIcon />} endIcon={<DownSmallLineIcon />}>
              Speaker A
            </Button>
          }
          headerEnd={
            <Button variant="ghost" size="xs" isIconOnly aria-label="Close">
              <CloseLineIcon className="text-foreground-secondary" />
            </Button>
          }
        />
      ) : (
        <TextArea
          title="Prompt"
          isRequired
          tip="Prompt tips"
          headerEnd={<TextAreaAction icon={<HelpFillIcon />}>Tutorial</TextAreaAction>}
          footer={
            <Button variant="outline" size="xs" isDisabled startIcon={<OptimizeLineIcon className="text-foreground-muted" />}>
              AI optimize
            </Button>
          }
          maxLength={1000}
          counterFormatter={(_, max) => `0/${max}`} // Figma 各变体统一写的 0/1000
          isResizable
          placeholder={PLACEHOLDER}
          defaultValue={hasValue ? VALUE : undefined}
        />
      )}
    </div>
  );
}
