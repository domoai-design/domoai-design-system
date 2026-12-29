"use client";

import { CloseLineIcon, DownSmallLineIcon, HelpFillIcon, OptimizeLineIcon, ProfileLineIcon } from "@domoai/icons";
import { Button, CreationPanelExpandButton, TextArea, TextAreaAction } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";
import { useEffect, useRef } from "react";

// 与 Figma 示例文字保持一致
const PLACEHOLDER = "Describe your video, accurate prompt could make generation result better.";
const VALUE = "A robot dancing in neon lights.";

export function Render({ cell }: { cell: Cell }) {
  const { variant, hasValue, length } = cell.props as { variant: "default" | "speech"; hasValue: boolean; length: number };
  const value = length ? `${VALUE} `.repeat(40).slice(0, length) : hasValue ? VALUE : undefined;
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
          defaultValue={value}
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
          footerEnd={hasValue ? <CreationPanelExpandButton onPress={() => undefined} /> : undefined}
          maxLength={1000}
          placeholder={PLACEHOLDER}
          defaultValue={value}
        />
      )}
    </div>
  );
}
