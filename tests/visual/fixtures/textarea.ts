import type { Cell, Fixture } from "../types.ts";

// TextArea：2 外观 × 2 状态 × hasValue = 8（Figma #664:1274，每格 420×160）
const COL: Record<string, number> = { default: 20, speech: 490 };
const ROW: Record<string, number> = { "default/false": 20, "focus/false": 210, "default/true": 400, "focus/true": 590 };
const IDS: Record<string, string> = {
  "default/default/false": "664:1275",
  "default/focus/false": "664:1307",
  "default/default/true": "664:1339",
  "default/focus/true": "6022:127564",
  "speech/default/false": "1947:5060",
  "speech/focus/false": "1947:5076",
  "speech/default/true": "1947:5108",
  "speech/focus/true": "6022:127578",
};

const cells: Cell[] = [];
for (const [variant, x] of Object.entries(COL)) {
  for (const [key, y] of Object.entries(ROW)) {
    const [state, hasValue] = key.split("/") as [string, string];
    cells.push({
      nodeId: IDS[`${variant}/${key}`]!,
      label: `${variant} / ${state} / hasValue=${hasValue}`,
      x,
      y,
      w: 420,
      h: 160,
      state: state === "focus" ? "focus" : "default",
      props: { variant, hasValue: hasValue === "true" },
    });
  }
}

export const fixture: Fixture = {
  slug: "textarea",
  title: "TextArea",
  figmaNode: "664:1274",
  baseline: "textarea.png",
  width: 930,
  height: 770,
  background: "rgb(18 18 18)", // Figma 组件集画框底色（2026-12 起组件集加了底色）
  cells,
};
