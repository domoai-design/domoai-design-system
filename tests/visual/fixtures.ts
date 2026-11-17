/**
 * 视觉比对用例：每个用例对应 Figma 组件集里的一个变体。
 * 坐标 (x, y, w, h) 取自 Figma 组件集内的位置，基准图为整个组件集的 1x 截图（baseline/*.png）。
 * 文档站 /visual/[slug] 按相同坐标渲染，测试脚本逐格截图并与基准图裁剪区域做像素比对。
 */
export type CellState = "default" | "hover" | "focus";

export interface Cell {
  /** Figma 变体节点 ID（用于报告中的跳转链接） */
  nodeId: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** 截图前需要模拟的交互状态 */
  state: CellState;
  props: Record<string, unknown>;
}

export interface Fixture {
  slug: string;
  title: string;
  /** Figma 组件集节点 */
  figmaNode: string;
  baseline: string;
  width: number;
  height: number;
  /** 组件集自身的底色（Figma 截图里会带上），渲染页用同样的底色 */
  background: string;
  cells: Cell[];
}

// ── Button：10 样式 × 3 状态 × 4 尺寸 × 是否纯图标 = 240 ───────────────────────
const BUTTON_VARIANT_X: Record<string, number> = {
  primary: 20,
  secondary: 248,
  outline: 476,
  ghost: 704,
  "primary-white": 954,
  "primary-danger": 1182,
  "secondary-black": 1410,
  "outline-accent": 1630,
  "outline-danger": 1858,
  "ghost-danger": 2086,
};
const BUTTON_ROWS: Record<string, Record<string, number>> = {
  xs: { default: 20, hover: 68, disabled: 116 },
  sm: { default: 242, hover: 298, disabled: 354 },
  md: { default: 496, hover: 552, disabled: 608 },
  lg: { default: 750, hover: 814, disabled: 878 },
};
const BUTTON_SIZE: Record<string, { w: number; h: number }> = {
  xs: { w: 96, h: 28 },
  sm: { w: 106, h: 32 },
  md: { w: 106, h: 36 },
  lg: { w: 128, h: 44 },
};

const buttonCells: Cell[] = [];
for (const [variant, x] of Object.entries(BUTTON_VARIANT_X)) {
  for (const [size, rows] of Object.entries(BUTTON_ROWS)) {
    for (const [state, y] of Object.entries(rows)) {
      for (const iconOnly of [false, true]) {
        const { w, h } = BUTTON_SIZE[size]!;
        buttonCells.push({
          nodeId: "384:13681",
          label: `${variant} / ${state} / ${size}${iconOnly ? " / icon-only" : ""}`,
          x: iconOnly ? x + 156 : x,
          y,
          w: iconOnly ? h : w,
          h,
          state: state === "hover" ? "hover" : "default",
          props: { variant, size, isIconOnly: iconOnly, isDisabled: state === "disabled" },
        });
      }
    }
  }
}

// ── Input：3 外观 × 5 状态 = 15 ─────────────────────────────────────────────
const INPUT_X: Record<string, number> = { outline: 20, filled: 390, subtle: 760 };
const INPUT_Y: Record<string, number> = { default: 20, focus: 134, disabled: 248, error: 362, hasValue: 476 };
const INPUT_IDS: Record<string, string> = {
  "outline/default": "663:13792", "outline/focus": "663:13816", "outline/disabled": "663:13800", "outline/error": "663:13783", "outline/hasValue": "663:13826",
  "filled/default": "663:13863", "filled/focus": "663:13843", "filled/disabled": "663:13873", "filled/error": "663:13774", "filled/hasValue": "663:13854",
  "subtle/default": "1509:1418", "subtle/focus": "1509:1400", "subtle/disabled": "1509:1427", "subtle/error": "1509:1391", "subtle/hasValue": "1509:1410",
};
const inputCells: Cell[] = [];
for (const [variant, x] of Object.entries(INPUT_X)) {
  for (const [state, y] of Object.entries(INPUT_Y)) {
    inputCells.push({
      nodeId: INPUT_IDS[`${variant}/${state}`]!,
      label: `${variant} / ${state}`,
      x,
      y,
      w: 320,
      h: 66,
      state: state === "focus" ? "focus" : "default",
      props: { variant, state },
    });
  }
}

// ── DropdownItem：2 媒体 × 4 状态 = 8 ───────────────────────────────────────
const dropdownItemCells: Cell[] = [
  { nodeId: "1347:3124", label: "icon / default", x: 20, y: 20, w: 360, h: 62, state: "default", props: { media: "icon" } },
  { nodeId: "1347:3198", label: "icon / hover", x: 20, y: 96, w: 360, h: 62, state: "hover", props: { media: "icon" } },
  { nodeId: "1347:3135", label: "icon / disabled", x: 20, y: 172, w: 360, h: 62, state: "default", props: { media: "icon", isDisabled: true } },
  { nodeId: "1347:3098", label: "thumbnail / default", x: 420, y: 20, w: 360, h: 62, state: "default", props: { media: "thumbnail" } },
  { nodeId: "1347:3184", label: "thumbnail / hover", x: 420, y: 96, w: 360, h: 62, state: "hover", props: { media: "thumbnail" } },
  { nodeId: "1347:3111", label: "thumbnail / disabled", x: 420, y: 172, w: 360, h: 62, state: "default", props: { media: "thumbnail", isDisabled: true } },
  { nodeId: "14319:376", label: "icon / selected", x: 20, y: 248, w: 360, h: 62, state: "default", props: { media: "icon", isSelected: true } },
  { nodeId: "14319:398", label: "thumbnail / selected", x: 420, y: 248, w: 360, h: 62, state: "default", props: { media: "thumbnail", isSelected: true } },
];

// ── Dropdown（浮层容器；Figma 截图含 shadow/200 外扩：左右 32、上 16、下 48） ──────
const dropdownCells: Cell[] = [
  { nodeId: "1347:3225", label: "dropdown / 2 items", x: 32, y: 16, w: 280, h: 144, state: "default", props: {} },
];

export const fixtures: Fixture[] = [
  { slug: "button", title: "Button", figmaNode: "384:13681", baseline: "button.png", width: 2306, height: 942, background: "rgb(255 255 255 / 10%)", cells: buttonCells },
  { slug: "input", title: "Input", figmaNode: "663:13773", baseline: "input.png", width: 1100, height: 562, background: "transparent", cells: inputCells },
  { slug: "dropdown-item", title: "DropdownItem", figmaNode: "1347:3075", baseline: "dropdown-item.png", width: 800, height: 330, background: "transparent", cells: dropdownItemCells },
  { slug: "dropdown", title: "Dropdown", figmaNode: "1347:3225", baseline: "dropdown.png", width: 344, height: 208, background: "transparent", cells: dropdownCells },
];

export const getFixture = (slug: string) => fixtures.find((f) => f.slug === slug);
