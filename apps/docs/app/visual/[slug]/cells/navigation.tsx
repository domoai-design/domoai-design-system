"use client";

import {
  ApiLineIcon,
  CubeLineIcon,
  EducationPlanLineIcon,
  HelpLineIcon,
  InboxLineIcon,
  LanguageLineIcon,
  ModelContextProtocolLineIcon,
  PlusLineIcon,
  UpgradeFillIcon,
} from "@domoai/icons";
import {
  Avatar,
  Button,
  NavigationItem,
  SidebarAvatar,
  SidebarLogo,
  SidebarNavigation,
  SidebarNavigationIcon,
  Tabber,
  TabberItem,
  TopBarMobile,
  TopBarMobileAction,
  type NavigationItemSize,
  type SidebarNavigationIconVariant,
} from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

// 与 Figma 组件用的是同一素材：.Avatar 头像（image fill 177af12b）、TopBarMobile 头像（image fill fc22ef03）
const AVATAR = "/visual/avatar-yiiona.jpg";
const TOP_BAR_AVATAR = "/visual/top-bar-mobile-avatar.jpg";

const PRIMARY: { id: SidebarNavigationIconVariant; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "agent", label: "InkoAI Agent" },
  { id: "video", label: "AI Video" },
  { id: "image", label: "AI Image" },
  { id: "quickapps", label: "Quick Apps" },
  { id: "assets", label: "Assets" },
];
const SECONDARY = [
  { label: "MCP", icon: <ModelContextProtocolLineIcon /> },
  { label: "API", icon: <ApiLineIcon /> },
  { label: "Education", icon: <EducationPlanLineIcon /> },
  { label: "Help", icon: <HelpLineIcon /> },
  { label: "Inbox", icon: <InboxLineIcon /> },
];

/*
 * 侧栏 / 顶栏插槽里的积分入口是业务组件（.CreditExpand / .CreditFold，不在设计系统范围内），
 * 这里按 Figma 实例的几何与 Token 摆出同样的外观，只用于比对容器布局。
 */
const RING = "shadow-[inset_0_0_0_1px_var(--border-secondary)]";

function CreditExpand({ size }: { size: "sidebar" | "top-bar" }) {
  return size === "sidebar" ? (
    <div className={`flex h-12 w-full items-center rounded-full p-1 ${RING}`}>
      <Button size="lg" fullWidth startIcon={<UpgradeFillIcon />} className="h-10">
        Upgrade
      </Button>
    </div>
  ) : (
    <div className={`flex h-9 items-center rounded-full p-0.5 ${RING}`}>
      <Button size="xs" startIcon={<UpgradeFillIcon />} className="h-8">
        Upgrade
      </Button>
    </div>
  );
}

function CreditFold() {
  return (
    <div className={`flex w-12 flex-col items-center gap-1 rounded-full p-1 ${RING}`}>
      <span className="flex size-10 items-center justify-center rounded-full bg-surface-tertiary text-extended-yellow shadow-[inset_0_0_0_1px_var(--border-tertiary)]">
        <PlusLineIcon size={18} />
      </span>
      <span className="flex size-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <UpgradeFillIcon size={20} />
      </span>
    </div>
  );
}

function Sidebar({ expanded }: { expanded: boolean }) {
  return (
    <SidebarNavigation
      isExpanded={expanded}
      primaryArea={PRIMARY.map((it) => (
        <NavigationItem key={it.id} isSelected={it.id === "home"} icon={<SidebarNavigationIcon variant={it.id} />}>
          {it.label}
        </NavigationItem>
      ))}
      secondaryArea={SECONDARY.map((it) => (
        <NavigationItem key={it.label} icon={it.icon}>
          {it.label}
        </NavigationItem>
      ))}
      footer={
        <>
          {expanded ? <CreditExpand size="sidebar" /> : <CreditFold />}
          <SidebarAvatar src={AVATAR} name="Yiiona" />
        </>
      }
    />
  );
}

type Props =
  | { kind: "sidebar"; expanded: boolean }
  | { kind: "item"; size: NavigationItemSize; isSelected: boolean }
  | { kind: "icon"; variant: SidebarNavigationIconVariant; isFull: boolean }
  | { kind: "logo"; isExpanded: boolean }
  | { kind: "avatar"; isExpanded: boolean; isSignedIn: boolean }
  | { kind: "top-bar"; isLoggedIn: boolean }
  | { kind: "tabber" }
  | { kind: "tabber-item"; isActive: boolean; isIconOnly: boolean; showBadge: boolean; dx: number };

export function Render({ cell }: { cell: Cell }) {
  const p = cell.props as Props;
  switch (p.kind) {
    case "sidebar":
      return <Sidebar expanded={p.expanded} />;
    case "item":
      return (
        <NavigationItem size={p.size} isSelected={p.isSelected} icon={<SidebarNavigationIcon variant="home" />}>
          Item
        </NavigationItem>
      );
    case "icon":
      return <SidebarNavigationIcon variant={p.variant} isFull={p.isFull} />;
    case "logo":
      return (
        <div className="w-full">
          <SidebarLogo isExpanded={p.isExpanded} onToggle={() => {}} />
        </div>
      );
    case "avatar":
      return (
        <div className="w-full">
          <SidebarAvatar isExpanded={p.isExpanded} isSignedIn={p.isSignedIn} src={AVATAR} name="Yiiona" onSignIn={() => {}} />
        </div>
      );
    case "top-bar":
      return (
        <TopBarMobile
          actions={
            p.isLoggedIn ? (
              <>
                <CreditExpand size="top-bar" />
                <TopBarMobileAction aria-label="Inbox">
                  <InboxLineIcon />
                </TopBarMobileAction>
                <Avatar src={TOP_BAR_AVATAR} name="User" alt="" size="sm" />
              </>
            ) : (
              <>
                <TopBarMobileAction aria-label="Language">
                  <LanguageLineIcon />
                </TopBarMobileAction>
                {/* Figma 实例把 xs 按钮覆盖为 32px 高、右内边距 8px */}
                <Button size="xs" endIcon={<CubeLineIcon />} className="h-8 pe-2">
                  Get Started
                </Button>
              </>
            )
          }
        />
      );
    case "tabber":
      return (
        <Tabber>
          <TabberItem isActive icon={<CubeLineIcon />}>
            Item
          </TabberItem>
          <TabberItem showBadge icon={<CubeLineIcon />}>
            Item
          </TabberItem>
          <TabberItem isActive isIconOnly icon={<CubeLineIcon />}>
            Item
          </TabberItem>
          <TabberItem showBadge icon={<CubeLineIcon />}>
            Item
          </TabberItem>
          <TabberItem showBadge icon={<CubeLineIcon />}>
            Item
          </TabberItem>
        </Tabber>
      );
    case "tabber-item":
      // Figma 子组件宽 65.4px、x 为小数（109.4 / 198.8），格子取整后用 dx 补齐亚像素偏移
      return (
        <div className="flex" style={{ width: 65.4, transform: `translateX(${p.dx}px)` }}>
          <TabberItem isActive={p.isActive} isIconOnly={p.isIconOnly} showBadge={p.showBadge} icon={<CubeLineIcon />}>
            Item
          </TabberItem>
        </div>
      );
  }
}
