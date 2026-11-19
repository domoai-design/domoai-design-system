/** 视觉比对用例的类型定义（fixtures.ts 与各组件的 fixtures/*.ts 共用）。 */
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
  /** 可选：截取页面中匹配该选择器的元素（用于浮层等不在格子内渲染的组件），而不是按坐标裁剪 */
  selector?: string;
  /** 单个变体的已知差异（例如 Figma 该变体本身画错），含义同 Fixture.knownDifference */
  knownDifference?: string;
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
  /**
   * 已知差异：代码有意与当前 Figma 不同（例如设计评审后以代码为准、Figma 尚未同步）。
   * 设置后该用例不计入失败，报告中单独列出并显示原因；Figma 同步后删除此字段。
   */
  knownDifference?: string;
  /**
   * 渲染级容差：几何尺寸已核对一致、差异来自渲染（如 1x 屏下 1.5px 描边被取整、16px 文字基线亚像素偏移）时，
   * 可放宽该用例阈值。报告中单独标记为「放宽通过」并显示原因。
   */
  tolerance?: { threshold: number; reason: string };
  cells: Cell[];
}

