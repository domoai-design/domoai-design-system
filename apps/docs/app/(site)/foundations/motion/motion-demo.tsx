"use client";

import { Button } from "@domoai/ui";
import { useState } from "react";

export interface MotionDemoRow {
  id: string;
  label: string;
  /** CSS 变量名，如 --ease-enter */
  ease: string;
  /** CSS 变量名，如 --duration-normal */
  duration: string;
}

/** 点「播放」让每一行的圆点按对应预设走一趟（用的就是 tokens.css 里的同名变量）。 */
export function MotionDemo({ rows, hint }: { rows: MotionDemoRow[]; hint: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className="my-4 flex flex-col gap-3 rounded-xl bg-surface p-4">
      <div className="flex items-center justify-between gap-4">
        <span className="typo-body-12-400 text-foreground-tertiary">{hint}</span>
        <Button size="sm" variant="secondary" onPress={() => setOn((v) => !v)}>
          {on ? "回放" : "播放"}
        </Button>
      </div>
      {rows.map((r) => (
        <div key={r.id} className="flex items-center gap-4">
          <span className="w-36 shrink-0 typo-code-12-400 text-foreground-secondary">{r.label}</span>
          <div className="relative h-8 min-w-0 flex-1 rounded-full bg-default">
            <span
              className="absolute top-1 size-6 rounded-full bg-accent"
              style={{
                left: on ? "calc(100% - 28px)" : "4px",
                transitionProperty: "left",
                transitionDuration: `var(${r.duration})`,
                transitionTimingFunction: `var(${r.ease})`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
