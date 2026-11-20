"use client";

import { CheckLineIcon, CloseLineIcon, ErrorFillIcon, InfoLineIcon } from "@domoai/icons";
import {
  Toast as HeroToast,
  ToastContent as HeroToastContent,
  ToastDescription as HeroToastDescription,
  ToastIndicator as HeroToastIndicator,
  ToastProvider as HeroToastProvider,
  ToastQueue,
  ToastTitle as HeroToastTitle,
} from "@heroui/react";
import type { ReactNode } from "react";
import { UNSAFE_PortalProvider } from "react-aria/PortalProvider";
import type { QueuedToast } from "react-aria-components";
import { tv } from "../../lib/cn.ts";
import { Button } from "../button/button.tsx";

/**
 * Toast — Figma: Toast 页 #664:4858 / Toast 组件集 #664:4866
 * （type = success / failed / tips；showClose / showDescription / showButton。credits 类型按决策 D4 不做）。
 *
 * - 容器：surface/default 底、1px border/secondary 内描边、radius/xl、shadow/200；左右内边距 20、最小高度 64；宽度随内容。
 * - 左侧 20px 圆角 radius/md 色块 + foreground/inverse 图标（success CheckLine / failed ErrorFill / tips InfoLine），与文字间距 12。
 * - 标题 Body/14-500（success accent/soft-foreground、failed danger/soft-foreground、tips foreground），描述 Body/14-400 foreground/tertiary（Figma 为 muted，对比度不达 WCAG AA，2026-11-20 调整）。
 * - 右侧：outline xs 按钮（showButton）+ ghost xs 纯图标关闭按钮（showClose，50% 透明度），间距 8。
 *
 * 包装 HeroUI `Toast`（队列、堆叠、自动消失、悬停暂停、Alt+T 聚焦等交互全部沿用 HeroUI / React Aria），样式覆盖见 toast.css。
 */
export const toastStyles = tv({
  slots: {
    root: "domo-toast",
    indicator: "domo-toast__indicator",
    title: "domo-toast__title",
    description: "domo-toast__description",
    close: "domo-toast__close",
  },
  variants: {
    type: {
      success: { root: "domo-toast--success" },
      failed: { root: "domo-toast--failed" },
      tips: { root: "domo-toast--tips" },
    },
  },
  defaultVariants: { type: "tips" },
});

/** Toast 类型，对应 Figma `type`（credits 不做）。 */
export type ToastType = "success" | "failed" | "tips";

const HERO_VARIANT = { success: "success", failed: "danger", tips: "default" } as const;

/** Figma 中三个图标的实例尺寸不同（CheckLine 13.33px，ErrorFill / InfoLine 12.5px），按原值还原。 */
const ICONS: Record<ToastType, ReactNode> = {
  success: <CheckLineIcon size={40 / 3} />,
  failed: <ErrorFillIcon size={12.5} />,
  tips: <InfoLineIcon size={12.5} />,
};

export interface ToastAction {
  /** 按钮文字 */
  label: ReactNode;
  /** 点击回调。默认点击后关闭 Toast；回调里返回 `false` 可保持打开。 */
  onPress: () => void | boolean;
}

/** 队列中每条 Toast 的内容。 */
export interface ToastContentValue {
  type: ToastType;
  title: ReactNode;
  description?: ReactNode;
  action?: ToastAction;
  isClosable: boolean;
}

export interface ToastOptions {
  /** 第二行描述文字，对应 Figma `showDescription`。 */
  description?: ReactNode;
  /** 右侧按钮，对应 Figma `showButton`。 */
  action?: ToastAction;
  /** 是否显示关闭按钮，对应 Figma `showClose`。默认 true。 */
  isClosable?: boolean;
  /** 自动消失时间（ms），默认 4000；0 表示不自动消失（必须保留关闭按钮或按钮）。 */
  timeout?: number;
  /** 关闭后回调（自动消失、点关闭、调用 close 都会触发）。 */
  onClose?: () => void;
}

export interface ToasterOptions {
  /** 同时可见的最大条数（其余排队），默认 3。 */
  maxVisibleToasts?: number;
}

/**
 * 创建一个独立的 Toast 队列与触发 API。整个应用一般只用默认导出的 `toast`；
 * 需要隔离的队列（例如文档示例、局部区域）时再自行创建，并传给 `<ToastProvider toaster={…} />`。
 */
export function createToaster({ maxVisibleToasts }: ToasterOptions = {}) {
  const queue = new ToastQueue<ToastContentValue>({ maxVisibleToasts });
  const show = (type: ToastType, title: ReactNode, { description, action, isClosable = true, timeout, onClose }: ToastOptions = {}) =>
    queue.add({ type, title, description, action, isClosable }, { timeout, onClose });

  return Object.assign((title: ReactNode, options?: ToastOptions) => show("tips", title, options), {
    /** 指定类型弹出，返回 key */
    show,
    /** 成功（绿色对勾） */
    success: (title: ReactNode, options?: ToastOptions) => show("success", title, options),
    /** 失败（红色警示） */
    failed: (title: ReactNode, options?: ToastOptions) => show("failed", title, options),
    /** 信息提示（白色 i） */
    tips: (title: ReactNode, options?: ToastOptions) => show("tips", title, options),
    /** 原位更新一条 Toast（如「上传中」→「上传成功」）；传 timeout 会重新计时。 */
    update: (key: string, type: ToastType, title: ReactNode, { description, action, isClosable = true, timeout, onClose }: ToastOptions = {}) =>
      // 只传入明确给出的选项：HeroUI 中省略 timeout 保持当前计时、省略 onClose 保留原回调
      queue.update(key, { type, title, description, action, isClosable }, { ...(timeout !== undefined && { timeout }), ...(onClose && { onClose }) }),
    /** 关闭指定 Toast */
    close: (key: string) => queue.close(key),
    /** 关闭全部 */
    clear: () => queue.clear(),
    /** 底层 HeroUI 队列（ToastProvider 内部使用） */
    queue,
  });
}

export type Toaster = ReturnType<typeof createToaster>;

/**
 * 全局 Toast 触发 API。需要在应用根部渲染一次 `<ToastProvider />`。
 *
 * @example
 * toast.success("Action Succeed", { description: "Your video is ready." });
 * toast.failed("Action Failed", { action: { label: "Retry", onPress: retry } });
 * const id = toast.tips("Uploading…", { timeout: 0 });
 * toast.update(id, "success", "Upload complete");
 */
export const toast = createToaster();

export type ToastPlacement = "top" | "top start" | "top end" | "bottom" | "bottom start" | "bottom end";

export interface ToastProviderProps {
  /** 出现位置，默认 `top`（顶部居中）。 */
  placement?: ToastPlacement;
  /** 同时可见的最大条数，默认 3（超出的排队）。 */
  maxVisibleToasts?: number;
  /** 堆叠展开时的间距（px），默认 12。 */
  gap?: number;
  /** 使用的队列，默认全局 `toast`。 */
  toaster?: Toaster;
  /**
   * 渲染到指定容器内（默认 document.body，固定在视口）。传入后 Toast 区域改为相对该容器绝对定位，
   * 用于文档示例、视觉比对等局部展示；容器需要 `position: relative`。
   */
  container?: HTMLElement | null;
  /** 仅用于布局（如调整与视口边缘的距离）。 */
  className?: string;
}

/** 单条 Toast 的渲染（在 HeroUI Toast 中排版 Figma 结构）。 */
function DomoToast({ item, toaster }: { item: QueuedToast<ToastContentValue>; toaster: Toaster }) {
  const { type, title, description, action, isClosable } = item.content;
  const s = toastStyles({ type });
  return (
    <HeroToast toast={item} variant={HERO_VARIANT[type]} className={s.root()}>
      <HeroToastIndicator className={s.indicator()}>{ICONS[type]}</HeroToastIndicator>
      <HeroToastContent>
        <HeroToastTitle className={s.title()}>{title}</HeroToastTitle>
        {description ? <HeroToastDescription className={s.description()}>{description}</HeroToastDescription> : null}
      </HeroToastContent>
      {action ? (
        <Button
          variant="outline"
          size="xs"
          onPress={() => {
            if (action.onPress() !== false) toaster.close(item.key);
          }}
        >
          {action.label}
        </Button>
      ) : null}
      {isClosable ? (
        <Button slot="close" variant="ghost" size="xs" isIconOnly aria-label="Close" className={s.close()}>
          <CloseLineIcon />
        </Button>
      ) : null}
    </HeroToast>
  );
}

/**
 * Toast 渲染区域。在应用根部（layout）渲染一次即可，之后任意位置调用 `toast.success(...)` 等触发。
 *
 * @example
 * // app/layout.tsx
 * <body>
 *   {children}
 *   <ToastProvider />
 * </body>
 */
export function ToastProvider({ placement = "top", maxVisibleToasts, gap, toaster = toast, container, className }: ToastProviderProps) {
  const region = (
    <HeroToastProvider<ToastContentValue>
      queue={toaster.queue}
      placement={placement}
      maxVisibleToasts={maxVisibleToasts}
      gap={gap}
      className={toastRegionStyles({ contained: container != null, className })}
    >
      {({ toast: item }) => <DomoToast item={item} toaster={toaster} />}
    </HeroToastProvider>
  );
  if (container === undefined) return region;
  if (container === null) return null;
  return <UNSAFE_PortalProvider getContainer={() => container}>{region}</UNSAFE_PortalProvider>;
}

const toastRegionStyles = tv({
  base: "domo-toast-region",
  variants: { contained: { true: "domo-toast-region--contained" } },
});
