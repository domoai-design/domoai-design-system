"use client";

import { useEffect, useState } from "react";
import { BASE_PATH } from "../lib/base-path";
import { CodeBlock } from "./demo-block";

/** 给其他项目里的 AI 工具用的提示词：网址取当前网站域名（线上 / 本地预览都正确）。 */
export function AiPrompt() {
  const [origin, setOrigin] = useState("https://<组件库网站域名>");
  useEffect(() => setOrigin(window.location.origin + BASE_PATH), []);
  return (
    <CodeBlock
      code={`写页面前，先阅读 DomoAI Design System 的说明：${origin}/llms-full.txt
项目里还没有安装 @domoai/ui 的话，先按其中「安装与接入」一节安装和配置；
只使用其中的组件（@domoai/ui）、Token 类名和图标（@domoai/icons），遵守「规则」一节；
设计系统里没有的东西，先用现有组件组合，不要自己写颜色、字号和圆角。`}
    />
  );
}
