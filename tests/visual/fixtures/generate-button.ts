import type { Cell, Fixture } from "../types.ts";

// GenerateButton（Figma #16051:8624）：state=default|hover|disabled × content=with-cost|label-only，每格 240×44。
// Figma 示例价格 150；label-only = 不传 cost。
const STATE_X: Record<string, number> = { default: 40, hover: 320, disabled: 600 };
const CONTENT_Y: Record<string, number> = { "with-cost": 40, "label-only": 124 };
const NODE: Record<string, string> = {
  "default/with-cost": "16051:8593",
  "hover/with-cost": "16051:8599",
  "disabled/with-cost": "16051:8605",
  "default/label-only": "16051:8611",
  "hover/label-only": "16051:8617",
  "disabled/label-only": "16051:8623",
};

const cells: Cell[] = [];
for (const [content, y] of Object.entries(CONTENT_Y)) {
  for (const [state, x] of Object.entries(STATE_X)) {
    cells.push({
      nodeId: NODE[`${state}/${content}`]!,
      label: `${state} / ${content}`,
      x,
      y,
      w: 240,
      h: 44,
      state: state === "hover" ? "hover" : "default",
      props: { cost: content === "with-cost" ? 150 : undefined, isDisabled: state === "disabled" },
    });
  }
}

export const fixture: Fixture = {
  slug: "generate-button",
  title: "GenerateButton",
  figmaNode: "16051:8624",
  baseline: "generate-button.png",
  width: 880,
  height: 208,
  background: "transparent",
  tolerance: {
    threshold: 0.05,
    reason: "Body/16 与 Body/14 文字基线取整，比 Figma 高约 1px（两段文字之间的基线关系一致）；文字与图标的横向位置、按钮尺寸、颜色已核对一致",
  },
  cells,
};
