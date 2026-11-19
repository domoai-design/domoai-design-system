"use client";

import { Tab, TabList, Tabs } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

// 与 Figma 示例一致：5 个 "Option"，primary / modal 带徽标 9，第 1 个选中
export function Render({ cell }: { cell: Cell }) {
  const { variant, density } = cell.props as { variant: "primary" | "secondary" | "modal"; density: "web" | "mobile" };
  return (
    <Tabs variant={variant} density={density} defaultSelectedKey="1">
      <TabList aria-label="Tabs">
        {["1", "2", "3", "4", "5"].map((id) => (
          <Tab key={id} id={id} badge={variant === "secondary" ? undefined : 9}>
            Option
          </Tab>
        ))}
      </TabList>
    </Tabs>
  );
}
