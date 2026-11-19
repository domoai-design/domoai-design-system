import type { Cell } from "@domoai/visual-tests/fixtures";
import type { ReactNode } from "react";
import { Render as TextareaCell } from "./textarea";
import { Render as InputTagCell } from "./input-tag";
import { Render as SelectionItemCell } from "./selection-item";
import { Render as ToastCell } from "./toast";
import { Render as AlertCell } from "./alert";
import { Render as AnnouncementBannerCell } from "./announcement-banner";
import { Render as SkeletonCell } from "./skeleton";
import { Render as CheckboxItemCell } from "./checkbox-item";
import { Render as CheckboxCell } from "./checkbox";
import { Render as RadioItemCell } from "./radio-item";
import { Render as RadioCell } from "./radio";
import { Render as SegmentedOptionCell } from "./segmented-option";
import { Render as SelectableCardCell } from "./selectable-card";
import { Render as SelectionGroupCell } from "./selection-group";
import { Render as SwitchCell } from "./switch";

/**
 * Phase 2 起的组件视觉比对渲染器登记处。每个组件一个文件 cells/<slug>.tsx，
 * 导出 `function Render({ cell }: { cell: Cell }): ReactNode`，在这里按 slug 登记。
 */
export const cellRenderers: Record<string, (props: { cell: Cell }) => ReactNode> = {
  textarea: TextareaCell,
  "input-tag": InputTagCell,
  "selection-item": SelectionItemCell,
  toast: ToastCell,
  alert: AlertCell,
  "announcement-banner": AnnouncementBannerCell,
  "skeleton-card": SkeletonCell,
  "skeleton-text-content": SkeletonCell,
  "skeleton-user-profile": SkeletonCell,
  "skeleton-list-items": SkeletonCell,
  "checkbox-item": CheckboxItemCell,
  checkbox: CheckboxCell,
  "radio-item": RadioItemCell,
  radio: RadioCell,
  "segmented-option": SegmentedOptionCell,
  "selectable-card": SelectableCardCell,
  "selection-group": SelectionGroupCell,
  switch: SwitchCell,
};
