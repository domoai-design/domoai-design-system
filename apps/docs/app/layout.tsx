import type { Metadata } from "next";
import type { ReactNode } from "react";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "DomoAI Design System",
  description: "DomoAI Design System V3.0 — tokens & components",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" className={`dark ${fontVariables}`} data-theme="dark">
      <body className="min-h-dvh bg-background text-foreground typo-body-14-400">{children}</body>
    </html>
  );
}
