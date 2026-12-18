"use client";

import { AdjustLineIcon, DurationLineIcon, RadioAutoLineIcon, Resolution720pLineIcon } from "@domoai/icons";
import {
  Button,
  CreationFooter,
  CreationFooterMobile,
  CreationPanelParams,
  CreationParamsDrawer,
  GenerateButton,
  type CreationParamsDrawerTab,
} from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";
import { MobileParamsContent, RATIOS, TogglesContent } from "../../../../demos/creation-panel-parts";
import { OverlayBox } from "./modal";

export const CREATION_FOOTER_SLUGS = ["creation-footer-web", "creation-footer-mobile", "creation-params-drawer", "creation-params-drawer-options"];

const noop = () => {};
// Figma 参数抽屉示例的选项与选中值：Auto / 5s / 2K
const FIGMA_DRAWER_OPTIONS = {
  ratio: RATIOS,
  duration: ["5s", "10s", "20s", "30s", "60s"].map((id) => ({ id, label: id })),
  resolution: ["2K", "4K"].map((id) => ({ id, label: id })),
};

export function Render({ cell }: { cell: Cell }) {
  const { part, tab, frame } = cell.props as { part: string; tab?: CreationParamsDrawerTab; frame?: [number, number, number, number] };
  if (part === "web") {
    // Figma 用法示例「英语 · 150：全部显示」16127:10714
    return (
      <CreationFooter className="w-[460px]">
        <Button variant="secondary" size="lg" isIconOnly aria-label="More settings">
          <AdjustLineIcon />
        </Button>
        <CreationPanelParams
          items={[
            { icon: <RadioAutoLineIcon />, label: "Auto" },
            { icon: <DurationLineIcon />, label: "30s" },
            { icon: <Resolution720pLineIcon />, label: "720P" },
          ]}
        />
        <GenerateButton cost={150} className="flex-1" />
      </CreationFooter>
    );
  }
  if (part === "mobile") {
    return (
      <div className="w-[367px]">
        <CreationFooterMobile
          params={[
            { id: "ratio", value: "16:9" },
            { id: "duration", value: "30s" },
            { id: "resolution", value: "720P" },
          ]}
          onParamsPress={noop}
          generate={<GenerateButton cost={150} />}
        />
      </div>
    );
  }
  // 参数抽屉：渲染到 375×700 的画板里，按 .domo-drawer__dialog 截图
  return (
    <OverlayBox cell={cell} frame={frame!}>
      {(el) => (
        <CreationParamsDrawer
          isOpen
          portalContainer={el}
          defaultSelectedTab={tab}
          parameters={<MobileParamsContent value={{ ratio: "auto", duration: "5s", resolution: "2K" }} onChange={noop} options={FIGMA_DRAWER_OPTIONS} />}
          options={<TogglesContent />}
        />
      )}
    </OverlayBox>
  );
}
