"use client";

import { Breadcrumbs, BreadcrumbsItem } from "@domoai/ui";

// 与 Figma 示例一致：Home > Item > Item > Item（最后一项为当前页）
export function Render() {
  return (
    <Breadcrumbs>
      <BreadcrumbsItem href="#">Home</BreadcrumbsItem>
      <BreadcrumbsItem href="#">Item</BreadcrumbsItem>
      <BreadcrumbsItem href="#">Item</BreadcrumbsItem>
      <BreadcrumbsItem>Item</BreadcrumbsItem>
    </Breadcrumbs>
  );
}
