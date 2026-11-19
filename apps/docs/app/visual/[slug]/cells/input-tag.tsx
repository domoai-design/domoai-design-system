"use client";

import { DownSmallLineIcon, UpSmallLineIcon } from "@domoai/icons";
import { InputTag } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";
import { useEffect, useRef } from "react";

// Figma 中三个标签文字都是「default」，因此开启 allowsDuplicates
const TAGS = ["default", "default", "default"];

export function Render({ cell }: { cell: Cell }) {
  const { variant, state } = cell.props as { variant: "filled" | "subtle"; state: string };
  const ref = useRef<HTMLDivElement>(null);
  // 聚焦态聚焦文字输入，而不是排在前面的标签
  useEffect(() => {
    ref.current?.querySelector("input")?.setAttribute("data-visual-target", "");
  }, []);

  return (
    <div ref={ref} className="w-full">
      <InputTag
        aria-label="Tags"
        variant={variant}
        defaultValue={state === "default" ? [] : TAGS}
        allowsDuplicates
        placeholder="Enter your tag"
        maxTags={3}
        endIcon={state === "focus" ? <UpSmallLineIcon /> : <DownSmallLineIcon />}
        helpText="This is extra text"
        isInvalid={state === "error"}
        errorMessage="Something went wrong, please try again."
        isDisabled={state === "disabled"}
      />
    </div>
  );
}
