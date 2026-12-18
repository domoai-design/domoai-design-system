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
import { Render as TabsCell } from "./tabs";
import { Render as TabsElementCell } from "./tabs-element";
import { Render as BadgeCell } from "./badge";
import { Render as BadgeTypeCell } from "./badge-type";
import { Render as LinkCell } from "./link";
import { Render as BreadcrumbsCell } from "./breadcrumbs";
import { Render as SeparatorCell } from "./separator";
import { Render as IndicatorCell } from "./indicator";
import { Render as ModalCell } from "./modal";
import { Render as DrawerCell } from "./drawer";
import { Render as PopoverCell } from "./popover";
import { Render as TooltipCell } from "./tooltip";
import { Render as UploadCell } from "./upload";
import { Render as UploadMediaCell } from "./upload-media";
import { Render as SliderCell } from "./slider";
import { Render as AudioPlayerCell } from "./audio-player";
import { Render as FormCell } from "./form";
import { Render as NavigationCell } from "./navigation";

/**
 * Phase 2 起的组件视觉比对渲染器登记处。每个组件一个文件 cells/<slug>.tsx，
 * 导出 `function Render({ cell }: { cell: Cell }): ReactNode`，在这里按 slug 登记。
 */
import { Render as CreationPanelCell, CREATION_PANEL_SLUGS } from "./creation-panel";
import { Render as SpinnerCell } from "./spinner";
import { Render as GenerateButtonCell } from "./generate-button";
import { Render as WaveformPlayerCell } from "./waveform-player";
import { Render as CreationFooterCell, CREATION_FOOTER_SLUGS } from "./creation-footer";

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
  tabs: TabsCell,
  "tabs-element": TabsElementCell,
  badge: BadgeCell,
  "badge-type": BadgeTypeCell,
  link: LinkCell,
  breadcrumbs: BreadcrumbsCell,
  separator: SeparatorCell,
  indicator: IndicatorCell,
  modal: ModalCell,
  drawer: DrawerCell,
  popover: PopoverCell,
  tooltip: TooltipCell,
  upload: UploadCell,
  "upload-r2v-icon-hover": UploadCell,
  "upload-media": UploadMediaCell,
  slider: SliderCell,
  "slider-thumb": SliderCell,
  "audio-player": AudioPlayerCell,
  form: FormCell,
  "sidebar-navigation": NavigationCell,
  "navigation-item": NavigationCell,
  "sidebar-navigation-icon": NavigationCell,
  "nav-logo": NavigationCell,
  avatar: NavigationCell,
  "avatar-fold": NavigationCell,
  "top-bar-mobile": NavigationCell,
  tabber: NavigationCell,
  "tabber-item": NavigationCell,
  ...Object.fromEntries(CREATION_PANEL_SLUGS.map((s) => [s, CreationPanelCell])),
  spinner: SpinnerCell,
  "generate-button": GenerateButtonCell,
  "waveform-player": WaveformPlayerCell,
  ...Object.fromEntries(CREATION_FOOTER_SLUGS.map((s) => [s, CreationFooterCell])),
};
