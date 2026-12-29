import type { Cell, Fixture } from "../types.ts";

// TextArea：default 外观 6 个（含 near-limit / over-limit），speech 外观 4 个（Figma #664:1274，每格 420×160）
const COL: Record<string, number> = { default: 20, speech: 490 };
const ROW: Record<string, number> = { "default/false": 20, "default/true": 210, "focus/false": 400, "focus/true": 590, "near-limit/true": 780, "over-limit/true": 970 };
const IDS: Record<string, string> = {
  "default/default/false": "664:1275",
  "default/focus/false": "664:1307",
  "default/default/true": "664:1339",
  "default/focus/true": "6022:127564",
  "default/near-limit/true": "16652:4253",
  "default/over-limit/true": "16578:10591",
  "speech/default/false": "1947:5060",
  "speech/focus/false": "1947:5076",
  "speech/default/true": "1947:5108",
  "speech/focus/true": "6022:127578",
};

const cells: Cell[] = [];
for (const [variant, x] of Object.entries(COL)) {
  for (const [key, y] of Object.entries(ROW)) {
    const nodeId = IDS[`${variant}/${key}`];
    if (!nodeId) continue; // speech 没有字数上限
    const [state, hasValue] = key.split("/") as [string, string];
    const length = state === "near-limit" ? 920 : state === "over-limit" ? 1050 : 0;
    cells.push({
      nodeId,
      label: `${variant} / ${state} / hasValue=${hasValue}`,
      x,
      y,
      w: 420,
      h: 160,
      state: state === "focus" ? "focus" : "default",
      props: { variant, hasValue: hasValue === "true", length },
      ...(length ? { knownDifference: "文字超出时 Figma 在第三行末尾显示省略号，代码里是可滚动的输入框；字数、颜色和按钮位置一致" } : {}),
    });
  }
}

export const fixture: Fixture = {
  slug: "textarea",
  title: "TextArea",
  figmaNode: "664:1274",
  baseline: "textarea.png",
  width: 930,
  height: 1150,
  background: "transparent",
  cells,
};
