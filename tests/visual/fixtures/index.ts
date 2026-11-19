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

/**
 * Phase 2 起的组件视觉用例登记处。每个组件一个文件：fixtures/<slug>.ts，导出 `fixture`（或 `fixtures` 数组），在这里加一行。
 * 基准图放在 baseline/<slug>.png（Figma 组件集的 1x 截图，contentsOnly）。
 */
export const componentFixtures: Fixture[] = [textarea, inputTag, selectionItem, toastFixture, alertFixture, announcementBannerFixture, ...skeletonFixtures, ...checkboxFixtures, ...radioFixtures, ...selectionGroupFixtures, switchFixture];
