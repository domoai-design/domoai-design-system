import type { Cell, Fixture } from "../types.ts";

/**
 * Navigation 页（Figma #954:8526）的基础件比对，共用 cells/navigation.tsx 的 Render（按 props.kind 区分）：
 * sidebar-navigation、navigation-item、sidebar-navigation-icon、nav-logo（.Logo）、avatar / avatar-fold（两个同名 .Avatar）、
 * top-bar-mobile、tabber、tabber-item。坐标为子组件相对组件集的 absoluteBoundingBox。
 */

const sidebarNavigation: Fixture = {
  slug: "sidebar-navigation",
  title: "SidebarNavigation",
  figmaNode: "956:8802",
  baseline: "sidebar-navigation.png",
  width: 396,
  height: 940,
  background: "transparent",
  cells: [
    { nodeId: "1083:3537", label: "expand=on", x: 20, y: 20, w: 240, h: 900, state: "default", props: { kind: "sidebar", expanded: true } },
    { nodeId: "1035:3832", label: "expand=off", x: 300, y: 20, w: 68, h: 900, state: "default", props: { kind: "sidebar", expanded: false } },
  ],
};

const navigationItem: Fixture = {
  slug: "navigation-item",
  title: ".NavigationItem",
  figmaNode: "1043:514",
  baseline: "navigation-item.png",
  width: 337,
  height: 188,
  background: "transparent",
  cells: (
    [
      ["1043:511", "default", "rounded", 20, 20],
      ["1043:516", "hover", "rounded", 20, 76],
      ["1043:512", "selected", "rounded", 20, 132],
      ["1043:559", "default", "circle", 281, 20],
      ["1043:553", "hover", "circle", 281, 76],
      ["1043:536", "selected", "circle", 281, 132],
    ] as const
  ).map(([nodeId, state, size, x, y]): Cell => ({
    nodeId,
    label: `state=${state}, size=${size}`,
    x,
    y,
    w: size === "rounded" ? 216 : 36,
    h: 36,
    state: state === "hover" ? "hover" : "default",
    props: { kind: "item", size, isSelected: state === "selected" },
  })),
};

const ICON_IDS: Record<string, [off: string, on: string]> = {
  home: ["13216:80252", "13216:80248"],
  agent: ["13216:80250", "13216:80246"],
  video: ["13216:80251", "13216:80243"],
  image: ["13216:80249", "13216:80244"],
  quickapps: ["13216:80245", "13216:80242"],
  assets: ["13216:80247", "13216:80241"],
};
const sidebarNavigationIcon: Fixture = {
  slug: "sidebar-navigation-icon",
  title: "SidebarNavigationIcon",
  figmaNode: "13216:80253",
  baseline: "sidebar-navigation-icon.png",
  width: 284,
  height: 108,
  background: "transparent",
  cells: [false, true].flatMap((isFull) =>
    Object.entries(ICON_IDS).map(
      ([variant, ids], i): Cell => ({
        nodeId: ids[isFull ? 1 : 0],
        label: `variant=${variant}, isFull=${isFull ? "on" : "off"}`,
        x: 20 + i * 44,
        y: isFull ? 64 : 20,
        w: 24,
        h: 24,
        state: "default",
        props: { kind: "icon", variant, isFull },
      }),
    ),
  ),
};

const navLogo: Fixture = {
  slug: "nav-logo",
  title: ".Logo（侧栏 Logo 区）",
  figmaNode: "1083:6194",
  baseline: "nav-logo.png",
  width: 256,
  height: 200,
  background: "transparent",
  cells: [
    {
      nodeId: "1083:6192",
      label: "state=expand",
      x: 20,
      y: 20,
      w: 216,
      h: 40,
      state: "default",
      props: { kind: "logo", isExpanded: true },
      knownDifference:
        "Figma .Logo 里的品牌 Logo 实例把头像与 DomoAI 字样的间距从 6px 改成了 4px（宽 104.3 → 102.3），代码复用 DomoAILogo（Brand 页 Logo #434:2425 原样，间距 6px），字样整体右移 2px；TopBarMobile 中用的是未改动的 6px",
    },
    { nodeId: "1083:6193", label: "state=fold", x: 20, y: 80, w: 36, h: 40, state: "default", props: { kind: "logo", isExpanded: false }, knownDifference: "头像是 320px 位图缩放到 36px，Figma 与 Chromium 的重采样算法不同；位置误差 <0.1px，同一张原图" },
    { nodeId: "1083:6198", label: "state=fold-hover", x: 20, y: 140, w: 36, h: 40, state: "hover", props: { kind: "logo", isExpanded: false } },
  ],
};

// 注意：Figma 两个 .Avatar 组件集的 state 名称与画面相反（"not signed in" 画的是已登录头像，"signed in" 画的是 Sign In 按钮），label 保留 Figma 原名
const avatar: Fixture = {
  slug: "avatar",
  title: ".Avatar（侧栏展开）",
  figmaNode: "1666:2874",
  baseline: "avatar.png",
  width: 276,
  height: 218,
  background: "var(--background)",
  cells: [
    { nodeId: "1666:2872", label: "state=not signed in（画面：已登录）", x: 20, y: 20, w: 236, h: 52, state: "default", props: { kind: "avatar", isExpanded: true, isSignedIn: true } },
    { nodeId: "1699:4874", label: "state=hover", x: 20, y: 89, w: 236, h: 52, state: "hover", props: { kind: "avatar", isExpanded: true, isSignedIn: true } },
    { nodeId: "1666:2976", label: "state=signed in（画面：未登录）", x: 20, y: 158, w: 236, h: 40, state: "default", props: { kind: "avatar", isExpanded: true, isSignedIn: false } },
  ],
};

const avatarFold: Fixture = {
  slug: "avatar-fold",
  title: ".Avatar（侧栏收起）",
  figmaNode: "1666:3104",
  baseline: "avatar-fold.png",
  width: 80,
  height: 137,
  background: "transparent",
  cells: [
    { nodeId: "1666:3105", label: "state=not signed in（画面：已登录）", x: 20, y: 20, w: 40, h: 40, state: "default", props: { kind: "avatar", isExpanded: false, isSignedIn: true } },
    { nodeId: "1666:3110", label: "state=signed in（画面：未登录）", x: 20, y: 77, w: 40, h: 40, state: "default", props: { kind: "avatar", isExpanded: false, isSignedIn: false } },
  ],
};

const topBarMobile: Fixture = {
  slug: "top-bar-mobile",
  title: "TopBarMobile",
  figmaNode: "6764:108028",
  baseline: "top-bar-mobile.png",
  width: 415,
  height: 164,
  background: "transparent",
  cells: [
    { nodeId: "1414:2670", label: "variant=LoggedIn", x: 20, y: 20, w: 375, h: 52, state: "default", props: { kind: "top-bar", isLoggedIn: true } },
    { nodeId: "6764:108027", label: "variant=NotLoggedIn", x: 20, y: 92, w: 375, h: 52, state: "default", props: { kind: "top-bar", isLoggedIn: false } },
  ],
};

const tabber: Fixture = {
  slug: "tabber",
  title: "Tabber",
  figmaNode: "1413:258",
  baseline: "tabber.png",
  width: 375,
  height: 54,
  background: "transparent",
  cells: [{ nodeId: "1413:258", label: "Tabber", x: 0, y: 0, w: 375, h: 54, state: "default", props: { kind: "tabber" } }],
};

const tabberItem: Fixture = {
  slug: "tabber-item",
  title: ".TabberItem",
  figmaNode: "1412:4207",
  baseline: "tabber-item.png",
  width: 285,
  height: 78,
  background: "transparent",
  tolerance: { threshold: 0.03, reason: "Body/10 文字基线取整，比 Figma 高约 1px；图标位置误差 <0.25px，颜色与尺寸一致" },
  cells: [
    { nodeId: "1412:4206", label: "default=off, active=on, only icon=off", x: 20, y: 20, w: 66, h: 38, state: "default", props: { kind: "tabber-item", isActive: true, isIconOnly: false, showBadge: false, dx: 0 } },
    { nodeId: "1412:4205", label: "default=on, active=off, only icon=off（showBadge）", x: 109, y: 20, w: 66, h: 38, state: "default", props: { kind: "tabber-item", isActive: false, isIconOnly: false, showBadge: true, dx: 0.4 } },
    { nodeId: "1412:4225", label: "default=off, active=on, only icon=on", x: 198, y: 20, w: 67, h: 38, state: "default", props: { kind: "tabber-item", isActive: true, isIconOnly: true, showBadge: false, dx: 0.8 } },
  ],
};

export const fixtures: Fixture[] = [sidebarNavigation, navigationItem, sidebarNavigationIcon, navLogo, avatar, avatarFold, topBarMobile, tabber, tabberItem];
