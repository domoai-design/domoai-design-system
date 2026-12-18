import type { Fixture } from "../types.ts";

/**
 * 底部操作区与手机端参数抽屉（Figma CreationPanel 页 › CreationFooter 区块 16051:8587、Mobile 区块的参数抽屉）。
 * - creation-footer-web：电脑端操作栏，用法示例「英语 · 150：全部显示」的 ButtonArea（16127:10737，460×60）
 * - creation-footer-mobile：CreationFooterMobile（16054:8747，367×60）
 * - creation-params-drawer(-options)：参数抽屉 Parameters / Options（Drawer 实例 375×700，抽屉本体按 .domo-drawer__dialog 截图）。
 *   代码两页同高（取较高的 Options 428，注释「两页高度一致，切换时不跳」）；Figma 的 Parameters 稿是 376 高，
 *   所以 Parameters 只比对抽屉顶部 376（拖拽条、页签、三组参数），下面多出的空白不比。
 */
const FRAME: [number, number, number, number] = [0, 0, 375, 700];
const DIALOG = '[data-cell="0"] .domo-drawer__dialog';

export const fixtures: Fixture[] = [
  {
    slug: "creation-footer-web",
    title: "CreationFooter（电脑端操作栏）",
    figmaNode: "16127:10737",
    baseline: "creation-footer-web.png",
    width: 460,
    height: 60,
    background: "transparent",
    tolerance: { threshold: 0.05, reason: "Body/16 与 Body/14 文字基线取整（同 GenerateButton）；按钮尺寸、间距、图标位置已核对一致" },
    cells: [{ nodeId: "16127:10737", label: "英语 · 150：全部显示", x: 0, y: 0, w: 460, h: 60, state: "default", props: { part: "web" } }],
  },
  {
    slug: "creation-footer-mobile",
    title: "CreationFooterMobile",
    figmaNode: "16054:8747",
    baseline: "creation-footer-mobile.png",
    width: 367,
    height: 60,
    background: "transparent",
    tolerance: { threshold: 0.05, reason: "Body/16 与 Body/14 文字基线取整（同 GenerateButton）；胶囊与按钮尺寸、间距已核对一致" },
    cells: [{ nodeId: "16054:8747", label: "16:9 | 30s | 720P + Generate 150", x: 0, y: 0, w: 367, h: 60, state: "default", props: { part: "mobile" } }],
  },
  {
    slug: "creation-params-drawer",
    title: "CreationParamsDrawer / Parameters",
    figmaNode: "16028:9092",
    baseline: "creation-params-drawer.png",
    width: 375,
    height: 700,
    background: "transparent",
    cells: [
      { nodeId: "16028:9092", label: "Parameters（顶部 384）", x: 0, y: 316, w: 375, h: 384, state: "default", props: { part: "drawer", tab: "parameters", frame: FRAME }, selector: DIALOG },
    ],
  },
  {
    slug: "creation-params-drawer-options",
    title: "CreationParamsDrawer / Options",
    figmaNode: "16028:9235",
    baseline: "creation-params-drawer-options.png",
    width: 375,
    height: 700,
    background: "transparent",
    cells: [
      { nodeId: "16028:9235", label: "Options", x: 0, y: 264, w: 375, h: 436, state: "default", props: { part: "drawer", tab: "options", frame: FRAME }, selector: DIALOG },
    ],
  },
];
