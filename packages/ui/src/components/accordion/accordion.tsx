"use client";

import { MinusLineIcon, PlusLineIcon } from "@domoai/icons";
import { Children, Fragment, type ReactNode } from "react";
import { Button, Disclosure, DisclosureGroup, DisclosurePanel, Heading } from "react-aria-components";
import { tv } from "../../lib/cn.ts";

/**
 * Accordion — Figma: FAQ 组件集（DomoAI Design System V3.0，实例 Web UI #13570:37090）。
 * 卡片式问答列表：surface/tertiary 底、24px 圆角；每项标题 Body/16-700 + 右侧 18px 加号，项之间 1px 分割线。
 * 展开态 Figma 未画：答案用 Body/14-400 foreground/secondary，加号换成减号。基于 react-aria DisclosureGroup。
 */
export const accordionStyles = tv({
  slots: {
    base: "flex w-full flex-col rounded-2xl bg-surface-tertiary px-6 py-2",
    divider: "h-px w-full shrink-0 bg-border-secondary",
    item: "group flex w-full flex-col",
    trigger:
      "flex w-full cursor-pointer items-center gap-2 rounded-md py-4 text-left text-foreground typo-body-16-700 outline-none data-[focus-visible]:focus-ring",
    title: "min-w-0 flex-1",
    icon: "shrink-0 text-foreground",
    // 展开 / 收起：高度过渡用 smooth 弹簧（React Aria 写入 --disclosure-panel-height，过渡结束后再隐藏面板）
    panel:
      "h-(--disclosure-panel-height) overflow-clip transition-[height] duration-spring-smooth ease-spring-smooth motion-reduce:transition-none typo-body-14-400 text-foreground-secondary",
    panelInner: "pb-4",
  },
});

export interface AccordionProps {
  children: ReactNode;
  /** 允许同时展开多项。默认 false（展开一项时收起其他项）。 */
  allowsMultipleExpanded?: boolean;
  /** 默认展开的项（AccordionItem 的 id） */
  defaultExpandedKeys?: string[];
  /** 仅用于布局 */
  className?: string;
}

/**
 * @example
 * <Accordion>
 *   <AccordionItem id="relax" title="What are Fast Mode and Relax Mode?">…</AccordionItem>
 * </Accordion>
 */
export function Accordion({ children, allowsMultipleExpanded, defaultExpandedKeys, className }: AccordionProps) {
  const s = accordionStyles();
  const items = Children.toArray(children);
  return (
    <DisclosureGroup allowsMultipleExpanded={allowsMultipleExpanded} defaultExpandedKeys={defaultExpandedKeys} className={s.base({ className })}>
      {items.map((child, i) => (
        <Fragment key={i}>
          {i > 0 && <div className={s.divider()} aria-hidden />}
          {child}
        </Fragment>
      ))}
    </DisclosureGroup>
  );
}

export interface AccordionItemProps {
  id: string;
  /** 问题 */
  title: ReactNode;
  /** 答案 */
  children: ReactNode;
}

export function AccordionItem({ id, title, children }: AccordionItemProps) {
  const s = accordionStyles();
  return (
    <Disclosure id={id} className={s.item()}>
      {({ isExpanded }) => (
        <>
          <Heading level={3}>
            <Button slot="trigger" className={s.trigger()}>
              <span className={s.title()}>{title}</span>
              {isExpanded ? <MinusLineIcon size={18} className={s.icon()} /> : <PlusLineIcon size={18} className={s.icon()} />}
            </Button>
          </Heading>
          <DisclosurePanel className={s.panel()}>
            <div className={s.panelInner()}>{children}</div>
          </DisclosurePanel>
        </>
      )}
    </Disclosure>
  );
}
