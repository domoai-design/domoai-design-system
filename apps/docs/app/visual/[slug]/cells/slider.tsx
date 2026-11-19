"use client";

import { SliderHandle, TickSlider } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

/** slug "slider"（TickSlider）与 "slider-thumb"（SliderHandle）共用。 */
export function Render({ cell }: { cell: Cell }) {
  const { kind, arrow } = cell.props as {
    kind: "tick" | "handle";
    arrow?: "horizontal" | "vertical";
  };
  if (kind === "handle") return <SliderHandle arrow={arrow} data-visual-target="" />;
  // 与 Figma 示例一致：Speed，0.5–2.0，当前 1.0x
  return <TickSlider label="Speed" defaultValue={1} className="w-full" />;
}
