/** Effects — 与 Figma 效果样式 1:1（shadow ×2、background blur ×8）。 */
export const shadows = {
  "100": { figma: "shadow/100", value: "0 2px 16px 0 rgb(0 0 0 / 20%)", description: "小组件微阴影" },
  "200": { figma: "shadow/200", value: "0 16px 32px 0 rgb(0 0 0 / 25%), 0 4px 8px 0 rgb(0 0 0 / 35%)", description: "弹窗 / 抽屉 / 浮层阴影" },
} as const;

/** 高光（Figma 效果样式 highlight/*）：GenerateButton 可点状态的顶部 1px 内高光，不可点时去掉。普通 Button 不用。 */
export const highlights = {
  top: { figma: "highlight/top", value: "inset 0 1px 0 0 rgb(255 255 255 / 30%)", description: "GenerateButton 顶部 1px 高光（普通 Button 不用）" },
} as const;

/**
 * 背景模糊。Figma 的 blur 半径与 CSS `blur()` 的标准差定义不同，经验换算为 CSS = Figma / 2。
 * Phase 1 视觉比对后如有偏差，只需调整 BLUR_RATIO。
 */
export const BLUR_RATIO = 0.5;
export const blurs = {
  xs: { figma: "blur/xs", radius: 10 },
  sm: { figma: "blur/sm", radius: 20 },
  md: { figma: "blur/md", radius: 40 },
  lg: { figma: "blur/lg", radius: 60 },
  xl: { figma: "blur/xl", radius: 80 },
  "2xl": { figma: "blur/2xl", radius: 100 },
  "3xl": { figma: "blur/3xl", radius: 150 },
  "4xl": { figma: "blur/4xl", radius: 200 },
} as const;
