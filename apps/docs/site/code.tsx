"use client";

import { CheckSmallLineIcon, CopyLineIcon, DownSmallLineIcon, UpSmallLineIcon } from "@domoai/icons";
import { Button } from "@domoai/ui";
import { Fragment, useState, type ReactNode } from "react";

/** 轻量 TSX 语法高亮（只用于文档展示），颜色全部来自语义 Token。 */
const TOKEN = /(\/\/.*$|\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(import|from|export|default|function|return|const|let|await|async|new|true|false|null|undefined)\b|(<\/?)([A-Za-z][\w.]*)|([A-Za-z-]+)(?==)/gm;

function highlight(line: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of line.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    if (i > last) out.push(line.slice(last, i));
    if (m[1]) out.push(<span key={i} className="text-foreground-tertiary">{m[1]}</span>);
    else if (m[2]) out.push(<span key={i} className="text-extended-blue-soft-foreground">{m[2]}</span>);
    else if (m[3]) out.push(<span key={i} className="text-extended-pink-soft-foreground">{m[3]}</span>);
    else if (m[5]) {
      out.push(<span key={`${i}a`} className="text-foreground-tertiary">{m[4]}</span>);
      out.push(<span key={i} className="text-accent-soft-foreground">{m[5]}</span>);
    } else if (m[6]) out.push(<span key={i} className="text-extended-orange-soft-foreground">{m[6]}</span>);
    last = i + m[0].length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

export function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      variant="secondary"
      size="xs"
      isIconOnly
      aria-label={copied ? "已复制" : "复制代码"}
      onPress={async () => {
        await navigator.clipboard?.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? <CheckSmallLineIcon /> : <CopyLineIcon />}
    </Button>
  );
}

/** 浮在代码上的按钮外层：背景模糊 blur/md（Figma 40），按钮自身的半透明底色叠在模糊上。 */
const FLOATING = "inline-flex rounded-full backdrop-blur-md";

/** 代码区：行号 + 高亮 + 复制；collapsible 时默认只露出前几行，底部渐隐并显示「查看代码」。 */
export function CodeView({ code, collapsible = false }: { code: string; collapsible?: boolean }) {
  const [open, setOpen] = useState(!collapsible);
  const lines = code.replace(/\n$/, "").split("\n");
  const canCollapse = collapsible && lines.length > 3;
  const collapsed = canCollapse && !open;
  return (
    <div className="relative">
      <div className={`absolute top-2 right-2 z-10 ${FLOATING}`}>
        <CopyButton text={code} />
      </div>
      {/* 右侧留出 48px 给复制按钮：滚动区本身变窄（me-12），长代码在按钮左边截断、横向滚动，不会滚到按钮下面 */}
      <pre tabIndex={0} aria-label="代码" className={`scrollbar-subtle me-12 overflow-x-auto outline-none focus-visible:focus-ring py-4 ps-4 pe-4 typo-code-12-400 ${collapsed ? "max-h-28 overflow-hidden" : ""}`}>
        <code className="grid grid-cols-[auto_1fr] gap-x-5">
          {lines.map((l, i) => (
            <Fragment key={i}>
              <span className="select-none text-end text-foreground-tertiary">{i + 1}</span>
              <span className="whitespace-pre text-foreground">{highlight(l)}</span>
            </Fragment>
          ))}
        </code>
      </pre>
      {canCollapse ? (
        <div className={`flex justify-center ${collapsed ? "absolute inset-x-0 bottom-0 h-20 items-end bg-linear-to-b from-transparent to-background-secondary pb-3" : "pb-3"}`}>
          <span className={FLOATING}>
            <Button variant="secondary" size="xs" endIcon={collapsed ? <DownSmallLineIcon /> : <UpSmallLineIcon />} onPress={() => setOpen((v) => !v)}>
              {collapsed ? "查看代码" : "收起代码"}
            </Button>
          </span>
        </div>
      ) : null}
    </div>
  );
}
