/**
 * Layout — 断点与栅格。
 * Figma 只定义了栅格（列数 / 间距 / 边距），断点宽度按决策 D3：mobile < 768、tablet 768–1279、desktop ≥ 1280。
 * 代码中只使用 `md:`（tablet 及以上）和 `xl:`（desktop）两个断点前缀。
 */
export const breakpoints = { md: 768, xl: 1280 } as const;

export const grids = {
  "platform-mobile": { figma: "platform/mobile", columns: 4, gutter: 12, margin: 12, description: "工作台栅格（mobile）" },
  "platform-tablet": { figma: "platform/tablet", columns: 8, gutter: 16, margin: 16, description: "工作台栅格（tablet）" },
  "platform-desktop": { figma: "platform/desktop", columns: 12, gutter: 16, margin: 24, description: "工作台栅格（desktop）" },
  "portal-desktop": { figma: "portal/desktop", columns: 8, gutter: 24, margin: 64, description: "官网栅格（desktop）" },
} as const;
