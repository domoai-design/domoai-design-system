import type { Fixture } from "../types.ts";
import { fixture as textarea } from "./textarea.ts";
import { fixture as inputTag } from "./input-tag.ts";
import { fixture as selectionItem } from "./selection-item.ts";
import { fixture as toastFixture } from "./toast.ts";
import { fixture as alertFixture } from "./alert.ts";
import { fixture as announcementBannerFixture } from "./announcement-banner.ts";
import { fixtures as skeletonFixtures } from "./skeleton.ts";
import { fixtures as checkboxFixtures } from "./checkbox.ts";
import { fixtures as radioFixtures } from "./radio.ts";
import { fixtures as selectionGroupFixtures } from "./selection-group.ts";
import { fixture as switchFixture } from "./switch.ts";
import { fixture as tabsFixture } from "./tabs.ts";
import { fixture as tabsElementFixture } from "./tabs-element.ts";
import { fixture as badgeFixture } from "./badge.ts";
import { fixture as badgeTypeFixture } from "./badge-type.ts";
import { fixture as linkFixture } from "./link.ts";
import { fixture as breadcrumbsFixture } from "./breadcrumbs.ts";
import { fixture as separatorFixture } from "./separator.ts";
import { fixture as indicatorFixture } from "./indicator.ts";
import { fixture as modalFixture } from "./modal.ts";
import { fixture as drawerFixture } from "./drawer.ts";
import { fixture as popoverFixture } from "./popover.ts";
import { fixture as tooltipFixture } from "./tooltip.ts";
import { fixture as upload, r2vIconHoverFixture } from "./upload.ts";
import { fixture as uploadMedia } from "./upload-media.ts";
import { fixtures as slider } from "./slider.ts";
import { fixture as audioPlayer } from "./audio-player.ts";
import { fixture as formFixture } from "./form.ts";
import { fixtures as navigationFixtures } from "./navigation.ts";
import { fixtures as creationPanelFixtures } from "./creation-panel.ts";
import { fixture as spinnerFixture } from "./spinner.ts";
import { fixture as generateButtonFixture } from "./generate-button.ts";
import { fixture as waveformPlayerFixture } from "./waveform-player.ts";
import { fixtures as creationFooterFixtures } from "./creation-footer.ts";

/**
 * Phase 2 起的组件视觉用例登记处。每个组件一个文件：fixtures/<slug>.ts，导出 `fixture`（或 `fixtures` 数组），在这里加一行。
 * 基准图放在 baseline/<slug>.png（Figma 组件集的 1x 截图，contentsOnly）。
 */
export const componentFixtures: Fixture[] = [textarea, inputTag, selectionItem, toastFixture, alertFixture, announcementBannerFixture, ...skeletonFixtures, ...checkboxFixtures, ...radioFixtures, ...selectionGroupFixtures, switchFixture, tabsFixture, tabsElementFixture, badgeFixture, badgeTypeFixture, linkFixture, breadcrumbsFixture, separatorFixture, indicatorFixture, modalFixture, drawerFixture, popoverFixture, tooltipFixture, upload, r2vIconHoverFixture, uploadMedia, ...slider, audioPlayer, formFixture, ...navigationFixtures, ...creationPanelFixtures, spinnerFixture, generateButtonFixture, waveformPlayerFixture, ...creationFooterFixtures];
