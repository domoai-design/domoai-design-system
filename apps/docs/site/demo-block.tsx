"use client";

import type { ReactNode } from "react";
import { CodeView } from "./code";

/** 示例卡片：外层深灰圆角卡片，上方预览区（preview-canvas），下方可折叠代码。 */
export function DemoBlock({ code, children, center = true, minH = "min-h-56", toolbar }: { code: string; children: ReactNode; center?: boolean; minH?: string; toolbar?: ReactNode }) {
  return (
    <div className="rounded-3xl bg-background-secondary p-2">
      <div className={`relative flex flex-wrap gap-4 rounded-2xl preview-canvas p-8 md:p-10 ${minH} ${center ? "items-center justify-center" : "items-start"}`}>
        {toolbar ? <div className="absolute top-3 right-3 z-10">{toolbar}</div> : null}
        {children}
      </div>
      <CodeView code={code} collapsible />
    </div>
  );
}

/** 不带预览的独立代码卡片（用法 import 片段等）。 */
export function CodeBlock({ code }: { code: string }) {
  return (
    <div className="rounded-3xl bg-background-secondary p-2">
      <div className="rounded-2xl bg-background">
        <CodeView code={code} />
      </div>
    </div>
  );
}
