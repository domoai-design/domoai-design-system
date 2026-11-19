import { buttonDocs } from "./button";
import { dropdownDocs } from "./dropdown";
import { inputDocs } from "./input";
import { tagDocs } from "./tag";


import { textareaDocs } from "./textarea";
import { inputTagDocs } from "./input-tag";
import { toastDocs } from "./toast";
import { alertDocs } from "./alert";
import { skeletonDocs } from "./skeleton";
import { announcementBannerDocs } from "./announcement-banner";
import { sliderDocs, stepperDocs, pricingButtonDocs } from "./controls";
import { accordionDocs, modalDocs } from "./campaign-kit";
import { checkboxDocs } from "./checkbox";
import { radioDocs } from "./radio";
import { selectionGroupDocs } from "./selection-group";
import { switchDocs } from "./switch";

import type { ComponentDocs } from "./types";

/** 已完成组件的文档内容（slug 与 lib/catalog.ts 一致）。新增组件时在这里登记。 */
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
  "input-tag": inputTagDocs,
  toast: toastDocs,
  alert: alertDocs,
  skeleton: skeletonDocs,
  checkbox: checkboxDocs,
  radio: radioDocs,
};
