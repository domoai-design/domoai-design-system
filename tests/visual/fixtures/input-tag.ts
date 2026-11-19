import type { Cell, Fixture } from "../types.ts";

// InputTag：2 外观 × 4 状态 = 8（Figma #1509:1654，每格 400×66）
const COL: Record<string, number> = { filled: 20, subtle: 470 };
const ROW: Record<string, number> = { default: 20, focus: 134, disabled: 248, error: 362 };
const IDS: Record<string, string> = {
  "filled/default": "1509:2369",
  "filled/focus": "1509:2339",
  "filled/disabled": "1509:2359",
  "filled/error": "1509:2349",
  "subtle/default": "1509:1756",
  "subtle/focus": "1509:1721",
  "subtle/disabled": "1509:1943",
  "subtle/error": "1509:2069",
};

const cells: Cell[] = [];
for (const [variant, x] of Object.entries(COL)) {
  for (const [state, y] of Object.entries(ROW)) {
    cells.push({
      nodeId: IDS[`${variant}/${state}`]!,
      label: `${variant} / ${state}`,
      x,
      y,
      w: 400,
      h: 66,
      state: state === "focus" ? "focus" : "default",
      props: { variant, state },
    });
  }
}

export const fixture: Fixture = {
  slug: "input-tag",
  title: "InputTag",
  figmaNode: "1509:1654",
  baseline: "input-tag.png",
  width: 890,
  height: 448,
  background: "transparent",
  cells,
};
