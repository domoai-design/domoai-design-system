import { buttonDocs } from "./button";
import { dropdownDocs } from "./dropdown";
import { inputDocs } from "./input";
import { tagDocs } from "./tag";


import { textareaDocs } from "./textarea";
import { mentionTextAreaDocs } from "./mention-textarea";
import { inputTagDocs } from "./input-tag";
import { toastDocs } from "./toast";
import { alertDocs } from "./alert";
import { skeletonDocs } from "./skeleton";
import { announcementBannerDocs } from "./announcement-banner";
import { creationPanelDocs } from "./creation-panel";
import { spinnerDocs } from "./spinner";
import { generateButtonDocs } from "./generate-button";
import { waveformPlayerDocs } from "./waveform-player";


import { checkboxDocs } from "./checkbox";
import { radioDocs } from "./radio";
import { selectionGroupDocs } from "./selection-group";
import { switchDocs } from "./switch";
import { tabsDocs } from "./tabs";
import { badgeDocs } from "./badge";
import { linkDocs } from "./link";
import { breadcrumbsDocs } from "./breadcrumbs";
import { separatorDocs } from "./separator";
import { indicatorDocs } from "./indicator";
import { accordionDocs } from "./accordion";
import { modalDocs } from "./modal";
import { drawerDocs } from "./drawer";
import { popoverDocs } from "./popover";
import { tooltipDocs } from "./tooltip";
import { stepperDocs, pricingButtonDocs } from "./controls";
import { sliderDocs } from "./slider";
import { uploadDocs } from "./upload";
import { uploadPreviewDocs } from "./upload-preview";
import { audioPlayerDocs } from "./audio-player";
import { formDocs } from "./form";
import { navigationDocs } from "./navigation";

import type { ComponentDocs } from "./types";

/** 组件文档内容（slug 与 lib/catalog.ts 一致）。新增组件时在这里登记，漏登记会让构建失败。 */
export const componentDocs: Record<string, ComponentDocs> = {
  button: buttonDocs,
  input: inputDocs,
  dropdown: dropdownDocs,
  tag: tagDocs,
  switch: switchDocs,
  slider: sliderDocs,
  stepper: stepperDocs,
  "pricing-button": pricingButtonDocs,
  "selection-group": selectionGroupDocs,
  accordion: accordionDocs,
  modal: modalDocs,
  "announcement-banner": announcementBannerDocs,
  textarea: textareaDocs,
  "mention-textarea": mentionTextAreaDocs,
  "input-tag": inputTagDocs,
  toast: toastDocs,
  alert: alertDocs,
  skeleton: skeletonDocs,
  checkbox: checkboxDocs,
  radio: radioDocs,
  tabs: tabsDocs,
  badge: badgeDocs,
  link: linkDocs,
  breadcrumbs: breadcrumbsDocs,
  separator: separatorDocs,
  indicator: indicatorDocs,
  drawer: drawerDocs,
  popover: popoverDocs,
  tooltip: tooltipDocs,
  upload: uploadDocs,
  "upload-preview": uploadPreviewDocs,
  "audio-player": audioPlayerDocs,
  form: formDocs,
  navigation: navigationDocs,
  "creation-panel": creationPanelDocs,
  spinner: spinnerDocs,
  "generate-button": generateButtonDocs,
  "waveform-player": waveformPlayerDocs,
};
