"use client";

import { Tab } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";
import { TabList, Tabs } from "react-aria-components";

// 单个标签（.TabsElement）。React Aria 的 Tabs 总会选中一项，未选中态用一个隐藏的占位标签承接选中。
export function Render({ cell }: { cell: Cell }) {
  const { variant, size, state } = cell.props as { variant: "primary" | "secondary" | "tertiary"; size: "sm" | "md"; state: string };
  const isSelected = state === "selected";
  const label = variant === "secondary" ? "Tab" : "Option";
  return (
    <Tabs aria-label="Tab" selectedKey={isSelected ? "item" : "placeholder"} disabledKeys={state === "disabled" ? ["item"] : []}>
      <TabList aria-label="Tab" className="flex">
        <Tab id="item" variant={variant} size={size} badge={variant === "secondary" ? undefined : 9}>
          {label}
        </Tab>
        <Tab id="placeholder" variant={variant} size={size} className="hidden">
          {label}
        </Tab>
      </TabList>
    </Tabs>
  );
}
