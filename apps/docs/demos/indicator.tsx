"use client";

import { Indicator, type IndicatorVariant } from "@domoai/ui";
import { useEffect, useState } from "react";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

function Clickable({ variant }: { variant: IndicatorVariant }) {
  const [index, setIndex] = useState(0);
  return <Indicator variant={variant} total={4} selectedIndex={index} onChange={setIndex} />;
}

/** 自动播放：每 3 秒切换，secondary 当前项显示播放进度。 */
function Autoplay() {
  const [index, setIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => {
      const p = (Date.now() - start) / 3000;
      if (p >= 1) {
        setIndex((i) => (i + 1) % 4);
        setProgress(0);
      } else setProgress(p);
    }, 50);
    return () => clearInterval(id);
  }, [index]);
  return <Indicator variant="secondary" total={4} selectedIndex={index} progress={progress} onChange={setIndex} />;
}

const PG_VARIANTS: IndicatorVariant[] = ["primary", "secondary"];
const TOTALS = ["3", "4", "5", "6"] as const;
const PROGRESS = ["0.25", "0.5", "0.75", "1"] as const;

/** 调参面板的指示器：点击切换当前页。 */
function PlaygroundIndicator({ variant, total, progress, isHovered }: { variant: IndicatorVariant; total: number; progress: number; isHovered: boolean }) {
  const [index, setIndex] = useState(0);
  return <Indicator variant={variant} total={total} selectedIndex={index} onChange={setIndex} progress={variant === "secondary" ? progress : undefined} isHovered={isHovered || undefined} />;
}

/**
 * 调参面板：variant / isHovered 对应 Figma variant / hover；total 是页数；progress 只在 secondary 生效（当前项的播放进度）。
 */
function IndicatorPlayground() {
  return (
    <Playground
      defaults={{ variant: "primary" as IndicatorVariant, total: "4" as (typeof TOTALS)[number], progress: "1" as (typeof PROGRESS)[number], isHovered: false }}
      controls={[
        { prop: "variant", type: "segmented", options: PG_VARIANTS },
        { prop: "total", type: "segmented", options: TOTALS },
        { prop: "progress", type: "segmented", options: PROGRESS, hidden: (v) => v.variant !== "secondary" },
        { prop: "isHovered", type: "switch" },
      ]}
      code={(v) => {
        const attrs = [
          v.variant !== "primary" ? `variant="${v.variant}"` : "",
          `total={${v.total}}`,
          "selectedIndex={index}",
          "onChange={setIndex}",
          v.variant === "secondary" && v.progress !== "1" ? `progress={${v.progress}}` : "",
          v.isHovered ? "isHovered" : "",
        ].filter(Boolean);
        return `import { Indicator } from "@domoai/ui";\nimport { useState } from "react";\n\nexport function SlidesIndicator() {\n  const [index, setIndex] = useState(0);\n  return <Indicator ${attrs.join(" ")} />;\n}`;
      }}
    >
      {(v) => <PlaygroundIndicator key={v.total} variant={v.variant} total={Number(v.total)} progress={Number(v.progress)} isHovered={v.isHovered} />}
    </Playground>
  );
}

export const indicatorDocs: ComponentDocs = {
  compare: ["indicator"],
  preview: () => <Indicator total={4} selectedIndex={0} />,
  playground: IndicatorPlayground,
  examples: [
    {
      id: "primary",
      title: "Primary（圆点）",
      description: "6px 圆点，当前项为白色。鼠标移入时外扩为深色胶囊（padding 4 → 8，surface 底色）。点击切换。",
      code: `const [index, setIndex] = useState(0);\n<Indicator total={4} selectedIndex={index} onChange={setIndex} />`,
      render: () => <Clickable variant="primary" />,
    },
    {
      id: "secondary",
      title: "Secondary（自动播放进度）",
      description: "当前项为 32px 底轨，白色部分是播放进度（progress 0–1）。",
      code: `<Indicator variant="secondary" total={4} selectedIndex={index} progress={elapsed / duration} onChange={setIndex} />`,
      render: () => <Autoplay />,
    },
    {
      id: "hover",
      title: "常显 hover 外观",
      description: "isHovered 对应 Figma hover=on，适合触屏设备上需要深色底提高可读性的场景。",
      code: `<Indicator total={4} selectedIndex={1} isHovered />\n<Indicator variant="secondary" total={4} selectedIndex={1} progress={0.5} isHovered />`,
      render: () => (
        <>
          <Indicator total={4} selectedIndex={1} isHovered />
          <Indicator variant="secondary" total={4} selectedIndex={1} progress={0.5} isHovered />
        </>
      ),
    },
    {
      id: "static",
      title: "仅展示",
      description: "不传 onChange 时点位不可交互，读屏读作「Slide N of M」。",
      code: `<Indicator total={5} selectedIndex={2} />`,
      render: () => <Indicator total={5} selectedIndex={2} />,
    },
  ],
};
