"use client";

import {
  AdjustLineIcon,
  ApiLineIcon,
  AssetsFillIcon,
  AssetsLineIcon,
  CubeLineIcon,
  DownSmallLineIcon,
  EducationPlanLineIcon,
  HelpLineIcon,
  HomeFillIcon,
  HomeLineIcon,
  InboxLineIcon,
  LanguageLineIcon,
  ModelContextProtocolLineIcon,
  PlusLineIcon,
  ProfileFillIcon,
  ProfileLineIcon,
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
  type SidebarNavigationIconVariant,
} from "@domoai/ui";
import { useState, type ReactNode } from "react";
import { CodeView } from "../site/code";
import type { ComponentDocs } from "./types";

const AVATAR = "/visual/avatar-yiiona.jpg";

const PRIMARY: { id: SidebarNavigationIconVariant; label: string }[] = [
  { id: "home", label: "Home" },
  { id: "agent", label: "InkoAI Agent" },
  { id: "video", label: "AI Video" },
  { id: "image", label: "AI Image" },
  { id: "quickapps", label: "Quick Apps" },
  { id: "assets", label: "Assets" },
];

const SECONDARY = [
  { id: "mcp", label: "MCP", icon: <ModelContextProtocolLineIcon /> },
  { id: "api", label: "API", icon: <ApiLineIcon /> },
  { id: "education", label: "Education", icon: <EducationPlanLineIcon /> },
  { id: "help", label: "Help", icon: <HelpLineIcon /> },
  { id: "inbox", label: "Inbox", icon: <InboxLineIcon /> },
];

/** 侧栏底部的升级入口（业务组件 CreditExpand / CreditFold 不在设计系统范围内，这里用 Button 示意）。 */
function UpgradeEntry({ isExpanded }: { isExpanded: boolean }) {
  return isExpanded ? (
    <Button size="lg" fullWidth startIcon={<UpgradeFillIcon />}>
      Upgrade
    </Button>
  ) : (
    <Button size="lg" isIconOnly aria-label="Upgrade">
      <UpgradeFillIcon />
    </Button>
  );
}

/** 组合出的完整侧栏：点 Logo 区的按钮收起 / 展开，点导航项切换选中。 */
function SidebarDemo({ defaultExpanded = true, isSignedIn = true, height = "h-[720px]" }: { defaultExpanded?: boolean; isSignedIn?: boolean; height?: string }) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [current, setCurrent] = useState("home");
  return (
    <div className={`flex overflow-hidden rounded-2xl border border-border-secondary ${height}`}>
      <SidebarNavigation
        isExpanded={expanded}
        onExpandedChange={setExpanded}
        primaryArea={PRIMARY.map((it) => (
          <NavigationItem key={it.id} isSelected={current === it.id} onPress={() => setCurrent(it.id)} icon={<SidebarNavigationIcon variant={it.id} />}>
            {it.label}
          </NavigationItem>
        ))}
        secondaryArea={SECONDARY.map((it) => (
          <NavigationItem key={it.id} isSelected={current === it.id} onPress={() => setCurrent(it.id)} icon={it.icon}>
            {it.label}
          </NavigationItem>
        ))}
        footer={
          <>
            <UpgradeEntry isExpanded={expanded} />
            <SidebarAvatar isSignedIn={isSignedIn} src={AVATAR} name="Yiiona" onSignIn={() => {}} />
          </>
        }
      />
    </div>
  );
}

const SIDEBAR_CODE = `import { HelpLineIcon, InboxLineIcon, UpgradeFillIcon } from "@domoai/icons";
import { Button, NavigationItem, SidebarAvatar, SidebarNavigation, SidebarNavigationIcon } from "@domoai/ui";

const [expanded, setExpanded] = useState(true);
const pathname = usePathname();

<SidebarNavigation
  isExpanded={expanded}
  onExpandedChange={setExpanded}
  logoHref="/"
  primaryArea={
    <>
      <NavigationItem href="/" isSelected={pathname === "/"} icon={<SidebarNavigationIcon variant="home" />}>Home</NavigationItem>
      <NavigationItem href="/agent" isSelected={pathname === "/agent"} icon={<SidebarNavigationIcon variant="agent" />}>InkoAI Agent</NavigationItem>
      <NavigationItem href="/video" isSelected={pathname === "/video"} icon={<SidebarNavigationIcon variant="video" />}>AI Video</NavigationItem>
      <NavigationItem href="/image" isSelected={pathname === "/image"} icon={<SidebarNavigationIcon variant="image" />}>AI Image</NavigationItem>
      <NavigationItem href="/apps" isSelected={pathname === "/apps"} icon={<SidebarNavigationIcon variant="quickapps" />}>Quick Apps</NavigationItem>
      <NavigationItem href="/assets" isSelected={pathname === "/assets"} icon={<SidebarNavigationIcon variant="assets" />}>Assets</NavigationItem>
    </>
  }
  secondaryArea={
    <>
      <NavigationItem href="/help" icon={<HelpLineIcon />}>Help</NavigationItem>
      <NavigationItem onPress={openInbox} icon={<InboxLineIcon />}>Inbox</NavigationItem>
    </>
  }
  footer={
    <>
      <Button size="lg" fullWidth startIcon={<UpgradeFillIcon />}>Upgrade</Button>
      <SidebarAvatar src={user.avatar} name={user.name} onPress={openAccountMenu} />
    </>
  }
/>`;

function Chooser<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="typo-body-12-400 text-foreground-tertiary">{label}</span>
      <div className="flex flex-wrap gap-1">
        {options.map((o) => (
          <Button key={o} size="xs" variant={o === value ? "primary-white" : "secondary"} onPress={() => onChange(o)}>
            {o}
          </Button>
        ))}
      </div>
    </div>
  );
}

/** 调参面板：切换侧栏展开 / 收起与登录状态。 */
function Playground() {
  const [expand, setExpand] = useState<"on" | "off">("on");
  const [signed, setSigned] = useState<"已登录" | "未登录">("已登录");
  const [panel, setPanel] = useState(true);
  const isExpanded = expand === "on";
  const isSignedIn = signed === "已登录";
  const code = `<SidebarNavigation\n  isExpanded={${isExpanded}}\n  onExpandedChange={setExpanded}\n  primaryArea={…}\n  secondaryArea={…}\n  footer={<SidebarAvatar${isSignedIn ? ' src={user.avatar} name="Yiiona" onPress={openAccountMenu}' : " isSignedIn={false} onSignIn={signIn}"} />}\n/>`;
  return (
    <div className="rounded-3xl bg-background-secondary p-2">
      <div className="relative flex min-h-96 flex-col overflow-hidden rounded-2xl preview-canvas xl:flex-row">
        <div className="flex flex-1 justify-center p-6">
          <SidebarDemo key={`${expand}-${signed}`} defaultExpanded={isExpanded} isSignedIn={isSignedIn} height="h-[640px]" />
        </div>
        <div className="absolute top-3 right-3 z-10">
          <Button variant="ghost" size="sm" isIconOnly aria-label="属性面板" onPress={() => setPanel((v) => !v)}>
            <AdjustLineIcon />
          </Button>
        </div>
        {panel ? (
          <div className="m-3 flex w-auto flex-col gap-4 rounded-2xl bg-surface p-4 xl:mt-14 xl:w-72">
            <Chooser label="expand 展开" options={["on", "off"] as const} value={expand} onChange={setExpand} />
            <Chooser label="账户（SidebarAvatar）" options={["已登录", "未登录"] as const} value={signed} onChange={setSigned} />
          </div>
        ) : null}
      </div>
      <CodeView code={code} collapsible />
    </div>
  );
}

/** 移动端：顶栏 + 底部标签栏，点击标签切换选中。 */
function MobileDemo() {
  const [tab, setTab] = useState("home");
  const items: { id: string; label: string; icon: ReactNode; activeIcon?: ReactNode; badge?: boolean; iconOnly?: boolean }[] = [
    { id: "home", label: "Home", icon: <HomeLineIcon />, activeIcon: <HomeFillIcon /> },
    { id: "assets", label: "Assets", icon: <AssetsLineIcon />, activeIcon: <AssetsFillIcon /> },
    { id: "create", label: "Create", icon: <PlusLineIcon />, iconOnly: true },
    { id: "inbox", label: "Inbox", icon: <InboxLineIcon />, badge: true },
    { id: "me", label: "Me", icon: <ProfileLineIcon />, activeIcon: <ProfileFillIcon /> },
  ];
  return (
    <div className="flex h-[560px] w-[375px] flex-col overflow-hidden rounded-2xl border border-border-secondary bg-background">
      <TopBarMobile
        actions={
          <>
            <Button size="xs" startIcon={<UpgradeFillIcon />}>
              Upgrade
            </Button>
            <TopBarMobileAction aria-label="Inbox">
              <InboxLineIcon />
            </TopBarMobileAction>
            <Avatar src={AVATAR} name="Yiiona" size="sm" />
          </>
        }
      />
      <div className="flex flex-1 items-center justify-center typo-body-14-400 text-foreground-tertiary">{items.find((i) => i.id === tab)?.label}</div>
      <Tabber>
        {items.map((it) => (
          <TabberItem
            key={it.id}
            isActive={tab === it.id}
            isIconOnly={it.iconOnly}
            showBadge={it.badge}
            badgeLabel={it.badge ? "New messages" : undefined}
            icon={it.icon}
            activeIcon={it.activeIcon}
            onPress={() => (it.iconOnly ? undefined : setTab(it.id))}
          >
            {it.label}
          </TabberItem>
        ))}
      </Tabber>
    </div>
  );
}

const MOBILE_CODE = `<TopBarMobile
  logoHref="/"
  actions={
    <>
      <Button size="xs" startIcon={<UpgradeFillIcon />}>Upgrade</Button>
      <TopBarMobileAction aria-label="Inbox" onPress={openInbox}><InboxLineIcon /></TopBarMobileAction>
      <Avatar src={user.avatar} name={user.name} size="sm" />
    </>
  }
/>
<main>…</main>
<Tabber>
  <TabberItem href="/" isActive={pathname === "/"} icon={<HomeLineIcon />} activeIcon={<HomeFillIcon />}>Home</TabberItem>
  <TabberItem href="/assets" isActive={pathname === "/assets"} icon={<AssetsLineIcon />} activeIcon={<AssetsFillIcon />}>Assets</TabberItem>
  <TabberItem isIconOnly icon={<PlusLineIcon />} onPress={create}>Create</TabberItem>
  <TabberItem href="/inbox" showBadge badgeLabel="New messages" icon={<InboxLineIcon />}>Inbox</TabberItem>
  <TabberItem href="/me" icon={<ProfileLineIcon />} activeIcon={<ProfileFillIcon />}>Me</TabberItem>
</Tabber>`;

const Label = ({ children }: { children: ReactNode }) => <span className="typo-body-12-400 text-foreground-tertiary">{children}</span>;

export const navigationDocs: ComponentDocs = {
  compare: ["sidebar-navigation", "navigation-item", "sidebar-navigation-icon", "nav-logo", "avatar", "avatar-fold", "top-bar-mobile", "tabber", "tabber-item"],
  preview: () => (
    <div className="flex w-[216px] flex-col gap-0.5">
      <NavigationItem isSelected icon={<SidebarNavigationIcon variant="home" />}>
        Home
      </NavigationItem>
      <NavigationItem icon={<SidebarNavigationIcon variant="assets" />}>Assets</NavigationItem>
    </div>
  ),
  playground: Playground,
  examples: [
    {
      id: "sidebar",
      title: "完整侧栏（组合）",
      description:
        "SidebarNavigation + NavigationItem + SidebarNavigationIcon + SidebarAvatar。点 Logo 右侧按钮收起，收起后悬停 Logo 显示展开按钮；导航项、账户入口、Logo 区随展开状态自动切换形态。选中态由页面按路由传 isSelected，组件不写死路由。",
      code: SIDEBAR_CODE,
      render: () => (
        <div className="flex flex-wrap items-start gap-6">
          <SidebarDemo />
          <SidebarDemo defaultExpanded={false} />
        </div>
      ),
    },
    {
      id: "mobile",
      title: "移动端：顶栏 + 底部标签栏（组合）",
      description: "TopBarMobile 的 actions 放积分入口、通知（TopBarMobileAction）和头像；Tabber 的标签项等分宽度，中间的纯图标项用于创作入口，Inbox 带品牌色圆点。",
      code: MOBILE_CODE,
      render: () => <MobileDemo />,
    },
    {
      id: "navigation-item",
      title: "NavigationItem 导航项",
      description:
        "size：rounded（216×36，图标 + 文字）/ circle（36×36，仅图标，文字作为读屏名称）。state：default / hover（悬停时 10% 白底）/ selected（isSelected，品牌色 soft 底，输出 aria-current=\"page\"）。传 href 渲染为链接，否则为按钮。endContent 放展开箭头。",
      code: `<NavigationItem href="/" icon={<SidebarNavigationIcon variant="home" />}>Item</NavigationItem>
<NavigationItem href="/" isSelected icon={<SidebarNavigationIcon variant="home" />}>Item</NavigationItem>
<NavigationItem size="circle" href="/" icon={<SidebarNavigationIcon variant="home" />}>Item</NavigationItem>
<NavigationItem size="circle" href="/" isSelected icon={<SidebarNavigationIcon variant="home" />}>Item</NavigationItem>
<NavigationItem icon={<CubeLineIcon />} endContent={<DownSmallLineIcon />}>Group</NavigationItem>`,
      render: () => (
        <div className="flex items-start gap-10">
          <div className="flex w-[216px] flex-col gap-2">
            <Label>rounded</Label>
            <NavigationItem href="#" icon={<SidebarNavigationIcon variant="home" />}>
              Item
            </NavigationItem>
            <NavigationItem href="#" isSelected icon={<SidebarNavigationIcon variant="home" />}>
              Item
            </NavigationItem>
            <NavigationItem icon={<CubeLineIcon />} endContent={<DownSmallLineIcon />}>
              Group
            </NavigationItem>
          </div>
          <div className="flex flex-col gap-2">
            <Label>circle</Label>
            <NavigationItem size="circle" href="#" icon={<SidebarNavigationIcon variant="home" />}>
              Item
            </NavigationItem>
            <NavigationItem size="circle" href="#" isSelected icon={<SidebarNavigationIcon variant="home" />}>
              Item
            </NavigationItem>
          </div>
        </div>
      ),
    },
    {
      id: "sidebar-navigation-icon",
      title: "SidebarNavigationIcon 一级入口图标",
      description: "就是 Icons 库里的 Line / Fill 对：isFull=off 为 Line + 80% 白，on 为 Fill + 品牌色。放进 NavigationItem 时尺寸自动为 18px，并随选中自动切换 Fill。",
      code: `<SidebarNavigationIcon variant="home" />
<SidebarNavigationIcon variant="home" isFull />
// variant：home / agent / video / image / quickapps / assets`,
      render: () => (
        <div className="flex flex-col gap-4">
          {[false, true].map((full) => (
            <div key={String(full)} className="flex items-center gap-5">
              <span className="w-20 typo-body-12-400 text-foreground-tertiary">isFull={String(full)}</span>
              {PRIMARY.map((it) => (
                <SidebarNavigationIcon key={it.id} variant={it.id} isFull={full} title={it.id} />
              ))}
            </div>
          ))}
        </div>
      ),
    },
    {
      id: "sidebar-logo",
      title: "SidebarLogo Logo 区",
      description: "侧栏自动渲染，一般不用单独使用。expand：完整 Logo + 收起按钮；fold：圆形 Logo，悬停或键盘聚焦时显示展开按钮（fold-hover）。",
      code: `<SidebarLogo isExpanded href="/" onToggle={toggle} />
<SidebarLogo isExpanded={false} onToggle={toggle} />`,
      render: () => (
        <div className="flex items-center gap-10">
          <div className="w-[216px]">
            <SidebarLogo isExpanded href="#" onToggle={() => {}} />
          </div>
          <SidebarLogo isExpanded={false} onToggle={() => {}} />
        </div>
      ),
    },
    {
      id: "sidebar-avatar",
      title: "SidebarAvatar 账户入口",
      description: "展开：已登录为头像 + 用户名整行（悬停 10% 白底），未登录为 Sign In 宽按钮；收起：40px 头像 / 40px 图标按钮。放在侧栏里时展开状态自动跟随。",
      code: `<SidebarAvatar src={user.avatar} name="Yiiona" onPress={openAccountMenu} />
<SidebarAvatar isSignedIn={false} onSignIn={signIn} />
<SidebarAvatar isExpanded={false} src={user.avatar} name="Yiiona" onPress={openAccountMenu} />
<SidebarAvatar isExpanded={false} isSignedIn={false} onSignIn={signIn} />`,
      render: () => (
        <div className="flex items-start gap-10">
          <div className="flex w-[236px] flex-col gap-4">
            <SidebarAvatar src={AVATAR} name="Yiiona" onPress={() => {}} />
            <SidebarAvatar isSignedIn={false} onSignIn={() => {}} />
          </div>
          <div className="flex flex-col gap-4">
            <SidebarAvatar isExpanded={false} src={AVATAR} name="Yiiona" onPress={() => {}} />
            <SidebarAvatar isExpanded={false} isSignedIn={false} onSignIn={() => {}} />
          </div>
        </div>
      ),
    },
    {
      id: "avatar",
      title: "Avatar 头像",
      description: "sm 32 / md 36 / lg 40px，图片按 cover 裁切；无图或加载失败时显示姓名首字母。",
      code: `<Avatar src={user.avatar} name="Yiiona" size="sm" />
<Avatar src={user.avatar} name="Yiiona" size="md" />
<Avatar src={user.avatar} name="Yiiona" size="lg" />
<Avatar name="Domo AI" />`,
      render: () => (
        <>
          <Avatar src={AVATAR} name="Yiiona" size="sm" />
          <Avatar src={AVATAR} name="Yiiona" size="md" />
          <Avatar src={AVATAR} name="Yiiona" size="lg" />
          <Avatar name="Domo AI" size="lg" />
        </>
      ),
    },
    {
      id: "top-bar-mobile",
      title: "TopBarMobile 移动端顶栏",
      description: "Figma 的 variant LoggedIn / NotLoggedIn 只是 Content 插槽内容不同：已登录放积分入口、通知与头像，未登录放语言切换与 Get Started。",
      code: `// LoggedIn
<TopBarMobile logoHref="/" actions={<>
  <Button size="xs" startIcon={<UpgradeFillIcon />}>Upgrade</Button>
  <TopBarMobileAction aria-label="Inbox"><InboxLineIcon /></TopBarMobileAction>
  <Avatar src={user.avatar} name={user.name} size="sm" />
</>} />

// NotLoggedIn
<TopBarMobile logoHref="/" actions={<>
  <TopBarMobileAction aria-label="Language"><LanguageLineIcon /></TopBarMobileAction>
  <Button size="xs" endIcon={<CubeLineIcon />}>Get Started</Button>
</>} />`,
      render: () => (
        <div className="flex w-[375px] flex-col gap-4">
          <TopBarMobile
            logoHref="#"
            actions={
              <>
                <Button size="xs" startIcon={<UpgradeFillIcon />}>
                  Upgrade
                </Button>
                <TopBarMobileAction aria-label="Inbox">
                  <InboxLineIcon />
                </TopBarMobileAction>
                <Avatar src={AVATAR} name="Yiiona" size="sm" />
              </>
            }
          />
          <TopBarMobile
            logoHref="#"
            actions={
              <>
                <TopBarMobileAction aria-label="Language">
                  <LanguageLineIcon />
                </TopBarMobileAction>
                <Button size="xs" endIcon={<CubeLineIcon />}>
                  Get Started
                </Button>
              </>
            }
          />
        </div>
      ),
    },
    {
      id: "tabber-item",
      title: "TabberItem 底部标签项",
      description: "active：品牌色 + Body/10-700（isActive，输出 aria-current）；default：60% 白 + Body/10-400；showBadge：图标右上角 6px 品牌色圆点；only icon：38px 纯图标（isIconOnly，无选中样式）。",
      code: `<TabberItem isActive icon={<CubeLineIcon />}>Item</TabberItem>
<TabberItem showBadge icon={<CubeLineIcon />}>Item</TabberItem>
<TabberItem isIconOnly icon={<CubeLineIcon />}>Create</TabberItem>`,
      render: () => (
        <div className="flex w-[300px] items-center">
          <TabberItem isActive icon={<CubeLineIcon />}>
            Item
          </TabberItem>
          <TabberItem showBadge badgeLabel="New" icon={<CubeLineIcon />}>
            Item
          </TabberItem>
          <TabberItem isIconOnly icon={<CubeLineIcon />}>
            Create
          </TabberItem>
        </div>
      ),
    },
  ],
};
