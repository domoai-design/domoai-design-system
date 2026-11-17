"use client";

import { Button } from "@domoai/ui";
import { useState, type ReactNode } from "react";

/** 示例块：上方实时预览，下方「查看代码」展开源码，可一键复制。 */
export function DemoBlock({ code, children, center = true }: { code: string; children: ReactNode; center?: boolean }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl border border-border-secondary">
      <div className={`flex min-h-36 flex-wrap gap-4 bg-background-secondary p-8 ${center ? "items-center justify-center" : "items-start"}`}>{children}</div>
      <div className="flex items-center justify-between border-t border-border-secondary bg-background px-3 py-2">
        <Button variant="ghost" size="xs" onPress={() => setOpen((v) => !v)}>
          {open ? "收起代码" : "查看代码"}
        </Button>
        <Button
          variant="ghost"
          size="xs"
          onPress={async () => {
            await navigator.clipboard?.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? "已复制" : "复制代码"}
        </Button>
      </div>
      {open ? <CodeBlock code={code} /> : null}
    </div>
  );
}

export function CodeBlock({ code }: { code: string }) {
  return <pre className="overflow-x-auto border-t border-border-secondary bg-surface p-4 typo-code-12-400 text-foreground-secondary">{code}</pre>;
}
