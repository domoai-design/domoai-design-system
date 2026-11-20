"use client";

import { Button, ToastProvider, createToaster, type ToastPlacement, type ToastType } from "@domoai/ui";
import { useEffect, useState, type ReactNode } from "react";
import { Playground } from "../site/playground";
import type { ComponentDocs } from "./types";

const TITLES: Record<ToastType, string> = { success: "Action Succeed", failed: "Action Failed", tips: "This is an information" };

/** 文档专用的独立队列：「触发」示例里的按钮只往这里推，避免和站点其他地方的 Toast 混在一起。 */
const demoToaster = createToaster();

interface StaticToastProps {
  type: ToastType;
  title?: ReactNode;
  description?: ReactNode;
  showButton?: boolean;
  showClose?: boolean;
}

/** 在示例区域内静态展示一条 Toast（container 模式 + timeout 0，不自动消失）。 */
function StaticToast({ type, title = TITLES[type], description = "Description text.", showButton = true, showClose = true }: StaticToastProps) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [toaster] = useState(() => createToaster());
  useEffect(() => {
    const id = toaster.show(type, title, {
      description: description || undefined,
      isClosable: showClose,
      timeout: 0,
      action: showButton ? { label: "Button", onPress: () => false } : undefined,
    });
    return () => toaster.close(id);
  }, [toaster, type, title, description, showButton, showClose]);
  return (
    <div ref={setEl} className="relative h-16 w-[420px] max-w-full">
      <ToastProvider toaster={toaster} container={el} placement="top start" />
    </div>
  );
}

function Trigger() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" size="sm" onPress={() => demoToaster.success("Action Succeed", { description: "Your video is ready." })}>
        success
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onPress={() => demoToaster.failed("Action Failed", { description: "Network error.", action: { label: "Retry", onPress: () => void demoToaster.tips("Retrying…") } })}
      >
        failed + action
      </Button>
      <Button variant="secondary" size="sm" onPress={() => demoToaster.tips("This is an information")}>
        tips
      </Button>
      <Button
        variant="secondary"
        size="sm"
        onPress={() => {
          const id = demoToaster.tips("Uploading…", { timeout: 0, isClosable: false });
          setTimeout(() => demoToaster.update(id, "success", "Upload complete", { description: "3 files uploaded.", timeout: 4000 }), 1500);
        }}
      >
        update
      </Button>
      <Button variant="ghost" size="sm" onPress={() => demoToaster.clear()}>
        clear
      </Button>
      <ToastProvider toaster={demoToaster} />
    </div>
  );
}

const PG_TYPES: ToastType[] = ["success", "failed", "tips"];
const PG_PLACEMENTS: ToastPlacement[] = ["top", "top start", "top end", "bottom", "bottom start", "bottom end"];
const PG_TIMEOUTS = ["4000", "8000", "0"] as const;
type ToastTimeout = (typeof PG_TIMEOUTS)[number];
const PG_COPY: Record<ToastType, { title: string; description: string; action: string }> = {
  success: { title: "Video generated", description: "Your video is ready in Assets.", action: "View" },
  failed: { title: "Generation failed", description: "Network error. Your credits have been refunded.", action: "Retry" },
  tips: { title: "Relax Mode is on", description: "Generations won't use credits but may take longer.", action: "Learn more" },
};

/** 调参面板专用队列：只在这里触发，避免和上方「触发」示例的队列混在一起。 */
const playgroundToaster = createToaster();

/**
 * 调参面板：type 对应 Figma type（toast.success / failed / tips）；description / action / isClosable 对应
 * showDescription / showButton / showClose；placement 是 ToastProvider 的 prop；timeout 0 = 不自动消失。
 */
function ToastPlayground() {
  return (
    <Playground
      canvas="page"
      defaults={{ type: "success" as ToastType, placement: "top" as ToastPlacement, description: true, action: true, isClosable: true, timeout: "4000" as ToastTimeout }}
      controls={[
        { prop: "type", type: "segmented", options: PG_TYPES },
        { prop: "placement", type: "select", options: PG_PLACEMENTS },
        { prop: "timeout", type: "segmented", options: PG_TIMEOUTS },
        { prop: "description", type: "switch" },
        { prop: "action", type: "switch" },
        { prop: "isClosable", type: "switch" },
      ]}
      code={(v) => {
        const copy = PG_COPY[v.type];
        const options = [
          v.description ? `description: "${copy.description}",` : "",
          v.action ? `action: { label: "${copy.action}", onPress: () => console.log("${copy.action}") },` : "",
          v.isClosable ? "" : "isClosable: false,",
          v.timeout !== "4000" ? `timeout: ${v.timeout},` : "",
        ].filter(Boolean);
        const call = options.length
          ? `toast.${v.type}("${copy.title}", {\n${options.map((o) => `      ${o}`).join("\n")}\n    })`
          : `toast.${v.type}("${copy.title}")`;
        const provider = v.placement !== "top" ? `<ToastProvider placement="${v.placement}" />` : "<ToastProvider />";
        return `// app/layout.tsx：在 <body> 末尾渲染一次\nimport { ToastProvider } from "@domoai/ui";\n\n${provider}\n\n// 任意 client 组件\nimport { Button, toast } from "@domoai/ui";\n\n<Button\n  variant="secondary"\n  onPress={() =>\n    ${call}\n  }\n>\n  Show toast\n</Button>`;
      }}
    >
      {(v) => {
        const copy = PG_COPY[v.type];
        return (
          <>
            <Button
              variant="secondary"
              onPress={() =>
                playgroundToaster.show(v.type, copy.title, {
                  description: v.description ? copy.description : undefined,
                  action: v.action ? { label: copy.action, onPress: () => {} } : undefined,
                  isClosable: v.isClosable,
                  timeout: Number(v.timeout),
                })
              }
            >
              Show toast
            </Button>
            <ToastProvider toaster={playgroundToaster} placement={v.placement} />
          </>
        );
      }}
    </Playground>
  );
}

export const toastDocs: ComponentDocs = {
  canvas: "page",
  compare: ["toast"],
  preview: () => <StaticToast type="success" />,
  playground: ToastPlayground,
  examples: [
    {
      id: "trigger",
      title: "放置 Provider 并触发",
      description:
        "在根 layout 的 <body> 末尾渲染一次 <ToastProvider />（默认顶部居中，最多同时 3 条，悬停暂停计时，Alt+T 聚焦），之后在任何 client 组件里调用 toast.success / failed / tips。toast.update 可原位更新，timeout: 0 不自动消失。",
      code: `// app/layout.tsx\nimport { ToastProvider } from "@domoai/ui";\n\n<body>\n  {children}\n  <ToastProvider />\n</body>\n\n// 任意 client 组件\nimport { toast } from "@domoai/ui";\n\ntoast.success("Action Succeed", { description: "Your video is ready." });\ntoast.failed("Action Failed", { description: "Network error.", action: { label: "Retry", onPress: retry } });\ntoast.tips("This is an information");\n\nconst id = toast.tips("Uploading…", { timeout: 0, isClosable: false });\ntoast.update(id, "success", "Upload complete", { timeout: 4000 });`,
      render: () => <Trigger />,
    },
    {
      id: "types",
      title: "类型",
      description: "对应 Figma type：success（绿色对勾）/ failed（红色警示）/ tips（白色 i）。Figma 的 credits 类型属于业务，不提供（决策 D4）。",
      code: `toast.success("Action Succeed", { description: "Description text.", action: { label: "Button", onPress } });\ntoast.failed("Action Failed", { description: "Description text.", action: { label: "Button", onPress } });\ntoast.tips("This is an information", { description: "Description text.", action: { label: "Button", onPress } });`,
      center: false,
      render: () => (
        <div className="flex flex-col gap-4">
          <StaticToast type="success" />
          <StaticToast type="failed" />
          <StaticToast type="tips" />
        </div>
      ),
    },
    {
      id: "content",
      title: "内容组合",
      description: "description ↔ showDescription，action ↔ showButton，isClosable ↔ showClose。宽度随内容，最小高度 64px。",
      code: `toast.success("Action Succeed");\ntoast.success("Action Succeed", { description: "Description text." });\ntoast.failed("Action Failed", { action: { label: "Retry", onPress: retry } });\ntoast.tips("This is an information", { isClosable: false });`,
      center: false,
      render: () => (
        <div className="flex flex-col gap-4">
          <StaticToast type="success" description="" showButton={false} />
          <StaticToast type="success" showButton={false} />
          <StaticToast type="failed" description="" />
          <StaticToast type="tips" description="" showButton={false} showClose={false} />
        </div>
      ),
    },
  ],
};
