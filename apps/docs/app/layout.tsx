import type { Metadata } from "next";
import type { ReactNode } from "react";
import { CURRENT_RELEASE, versionLabel } from "../lib/releases";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "DomoAI Design System",
  description: `DomoAI Design System ${versionLabel(CURRENT_RELEASE.version)} — tokens & components`,
  // 网站公开但不对外推广：不让搜索引擎收录（AI 工具直接读取 /llms.txt 不受影响）
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" className={`dark ${fontVariables}`} data-theme="dark">
      <body className="min-h-dvh bg-background text-foreground typo-body-14-400">{children}</body>
    </html>
  );
}
