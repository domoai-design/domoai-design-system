import { buttonMeta } from "./components/button/button.meta.ts";
import { dropdownMeta } from "./components/dropdown/dropdown.meta.ts";
import { inputMeta } from "./components/input/input.meta.ts";
import { tagMeta } from "./components/tag/tag.meta.ts";
import { switchMeta } from "./components/switch/switch.meta.ts";
import { sliderMeta } from "./components/slider/slider.meta.ts";
import { stepperMeta } from "./components/stepper/stepper.meta.ts";
import { pricingButtonMeta } from "./components/pricing-button/pricing-button.meta.ts";
import { selectionGroupMeta } from "./components/selection-group/selection-group.meta.ts";
import { accordionMeta } from "./components/accordion/accordion.meta.ts";
import { modalMeta } from "./components/modal/modal.meta.ts";
import { announcementBannerMeta } from "./components/announcement-banner/announcement-banner.meta.ts";
import { textAreaMeta } from "./components/textarea/textarea.meta.ts";
import { inputTagMeta } from "./components/input-tag/input-tag.meta.ts";
import { toastMeta } from "./components/toast/toast.meta.ts";
import { alertMeta } from "./components/alert/alert.meta.ts";
import { skeletonMeta } from "./components/skeleton/skeleton.meta.ts";
import { checkboxMeta } from "./components/checkbox/checkbox.meta.ts";
import { radioMeta } from "./components/radio/radio.meta.ts";
import type { ComponentMeta } from "./meta.ts";

export { FIGMA_FILE, figmaUrl, type ComponentMeta } from "./meta.ts";

/** 全部组件元数据（文档站与 COMPONENTS.md 的数据源）。新增组件时在这里登记。 */
export const componentMetas: ComponentMeta[] = [buttonMeta, inputMeta, dropdownMeta, tagMeta, switchMeta, sliderMeta, stepperMeta, pricingButtonMeta, selectionGroupMeta, accordionMeta, modalMeta, announcementBannerMeta, textAreaMeta, inputTagMeta, toastMeta, alertMeta, skeletonMeta, checkboxMeta, radioMeta];
