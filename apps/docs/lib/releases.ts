/**
 * 版本记录。版本切换菜单、更新提示气泡、更新日志页、/versions.json 和 GitHub Release 说明都从这里读取。
 *
 * 发新版本：在 releases 最前面加一条，同时把 packages/{tokens,icons,ui}/package.json 的 version 改成同一个号；
 * 构建时 scripts/build-versions.ts 会检查两边一致。合并到 main 后自动发布组件包、更新网站并保存版本快照。
 * - 3.x.0（新增组件、修改规范）：网站新增「V3.x」版本，老访客打开网站会看到更新提示。
 * - 3.x.y（修 bug）：刷新 V3.x 的快照，不弹更新提示。
 * - 只改网站文案或说明：不改版本号，直接上线。
 *
 * 本文件只放数据和纯函数，Next 页面和 Node 脚本（node xxx.ts）都会直接 import。
 */

export interface ReleaseChanges {
  added?: string[];
  changed?: string[];
  fixed?: string[];
  removed?: string[];
}

export interface Release {
  /** 组件包版本号，如 "3.1.0" */
  version: string;
  /** 发布日期 YYYY-MM-DD */
  date: string;
  /** 更新提示气泡里的要点：2–3 条，每条一句话。修 bug 版本不弹提示，可以只写一条 */
  highlights: string[];
  /** 更新日志页的完整改动 */
  changes?: ReleaseChanges;
}

export const releases: Release[] = [
  {
    version: "3.5.0",
    date: "2026-12-15",
    highlights: [
      "CreationPanel：新增教程浮层 CreationTutorialPopover（在面板右侧弹出）；Web 功能菜单加入 Omni Reference、Image Editing 排第一；提示词框聚焦描边改为整张卡片外圈",
      "动效预设接入所有浮层和展开收起：菜单 / 浮层的出现与消失、Accordion、列表增删都改用预设时长、曲线和弹簧",
      "DomoAILogo 新增 black 版（浅色 / 彩色背景用），头像不再发糊；图标页按品牌规范展示四种用法",
    ],
    changes: {
      added: [
        "CreationTutorialPopover：功能教程浮层（Modal tutorial 样式，宽 420）；在 CreationPanel 里出现在面板卡片右侧 8px、顶部与点击的 Tutorial 按钮对齐，无遮罩，点外部或 Esc 关闭。文档站示例接入各功能的教程（含 Omni Reference Guide）",
        "ModalChecklist：excludedItems（不支持的条目，CloseCircleFill 图标）",
        "DomoAILogo：variant=\"black\"（黑字，用于浅色和彩色背景）；\"white\" 为 Figma 名称，原 \"full\" 仍可用",
      ],
      changed: [
        "CreationFunctionMenu（Web）：AI Video 菜单加入 Omni Reference 并排第一，Video Upscaler 改为 Video Upscale；AI Image 菜单 Image Editing 排第一；卡片行、列间距统一为 4（Figma 15625:137931 / 3036:144603）。移动端菜单按 Figma 保持不变",
        "CreationPanel：组合里的提示词框（提示词 + Templates）聚焦时，描边画在整张卡片外圈（1.5px border/default，圆角 16），不再画成被裁切的直角框",
        "CreationPanelItem：可点击的行（如模型行）悬停 / 按下底色 surface-tertiary；打开菜单时箭头朝下",
        "浮层动效：Popover、Dropdown、Tooltip、Modal、Drawer、Toast 的出现 / 消失改用预设时长与曲线；与触发元素同宽的菜单从触发元素一侧的中点弹出",
        "Accordion 展开收起用 smooth 弹簧；多帧轨道、Upload r2v 列表增删有过渡；Input、NavigationItem、Tabber 悬停变色有过渡",
        "拖动调高加上下限：过渡提示词输入区 80–400（浮层不超出窗口），TextArea 120–400",
        "文档站图标页：品牌 Logo 按 Brand Style Guide 展示浅色背景、深色背景、彩色背景（渐变图）、独立图标四种用法",
      ],
      fixed: [
        "DomoAILogo white / black：头像不再嵌在 SVG 里（Chromium 缩放 SVG 内位图会发糊），改为矢量字样 + 圆形头像图，小尺寸下也清楚",
        "Dropdown 滚动条不再压到圆角和描边：占右侧 8px 留白，滑块 4px，上下各让出 12px",
        "文档站：模型行选中后显示所选模型；示例里可用顶部功能菜单切换面板",
      ],
    },
  },
  {
    // 3.1.0–3.3.1 是 12-11 当天连发的版本，已合并到这一条（Release 保留，旧快照已删除）
    version: "3.4.0",
    date: "2026-12-11",
    highlights: [
      "新增 CreationPanel 创作面板：15 种生成功能的面板，含功能切换菜单、参数 / 开关浮层、模型菜单和多帧模式（帧轨道、过渡提示词编辑）",
      "新增动效预设（4 档时长、3 条曲线、3 种弹簧）并接入 Motion，所有组件的过渡改用预设，文档站新增「动效」页",
      "Upload：r2v 图标卡悬停动效按 Web UI 原型还原，聚焦时不再显示白描边；TextArea 占位文字改为 muted",
    ],
    changes: {
      added: [
        "CreationPanel（BusinessComponents 1919:3142）：面板外壳、功能切换按钮、选择行（模型 / 音色 / 模板 / 多帧模式）、上传组、参数摘要、提示、多帧缩略图、素材引用 Shot；文档站有 15 种功能的完整示例",
        "CreationFunctionMenu：Web 两列功能卡片 / 移动端分组列表（Figma ControlPanelFunction）；Web 在面板顶部按钮下方 4px、与按钮同宽弹出，打开时箭头朝上，移动端与底部输入条左对齐",
        "CreationSettingsPopover、CreationSettingsSection、CreationSettingsToggle、ColorSwatchPicker：参数面板与开关面板；在 CreationPanel 里自动以底部操作栏为锚点（参数浮层宽 = 面板宽 − 16 居中，开关浮层与面板左对齐）",
        "CreationChatBox：移动端生成页底部输入条",
        "CreationModelMenu：生成面板里的模型选择菜单，在模型行下方 4px 弹出、与行同宽，最大高度 355 后滚动（Figma 4507:69435）",
        "多帧模式（Frames to Video）：CreationFramesRail、CreationFrameImage、CreationFrameTransition、CreationFrameAdd、CreationFramePrompt / CreationFramePromptPopover、CreationDurationStepper（1–8s），Web / 移动端两种尺寸（Figma FramesToVideo 3003:100248 / MoreFramesUpload 2888:38026 / MoreFramesPrompt 2888:38113）",
        "TextArea：height=\"fill\"（占满父容器剩余高度）、footerEnd（底部右侧插槽）",
        "Upload：height / aspectRatio（自定义上传区尺寸，已上传缩略图随之占满）",
        "SelectionGroup：columns（卡片式多列换行）",
        "DropdownMenu：maxHeight（超出滚动）、offset / crossOffset、matchTriggerWidth",
        "@domoai/tokens 动效预设：CSS 变量（--duration-* / --ease-* / --ease-spring-*）、Tailwind 类（duration-fast、ease-enter、ease-spring-snappy + duration-spring-snappy…）、Motion 用的 motionSpring() / motionTween()、GSAP 用的 registerGsapEases() / gsapEase() / gsapDuration()",
        "文档站「基础规范 → 动效」页：每个预设的演示、曲线图、Figma Custom bezier / Custom spring 的数值和三种写法",
        "设计规范检查新增 motion-class / motion-curve / raw-duration 三条规则",
      ],
      changed: [
        "TextArea 占位文字颜色 foreground/tertiary → foreground/muted（白 40%，Figma 调整）；标题行固定 24 高",
        "Upload r2v（desktop）空状态：悬停单张图标卡放大 1.15 倍并弹跳（bouncy 弹簧，终态按 Web UI 原型 12428:177864），其余两张让位，移开后 normal + standard 复原；悬停空白处不再整体上移、标题不再变亮；点击图标卡同样打开选择文件",
        "Upload：整块上传区聚焦时不再显示白色焦点框；键盘聚焦时图标、标题变亮，与悬停一致",
        "@domoai/ui 新增依赖 motion（15.0.2）",
        "Tailwind transition-* 默认改为 fast + standard，HeroUI 内部曲线指向预设；Tabs 指示条、Switch 滑块改用 snappy 弹簧；其余组件的过渡时长、曲线全部改用预设",
      ],
      fixed: ["Upload r2v 图标颜色按 Figma：视频、图片 foreground/secondary，音频第 1 根声波 secondary、其余 foreground"],
    },
  },
  {
    version: "3.0.1",
    date: "2026-12-01",
    highlights: ["修复安装：新版 pnpm 安装 @domoai/ui 时报错 ERR_PNPM_EXOTIC_SUBDEP"],
    changes: {
      fixed: [
        "安装包：@domoai/ui 对 @domoai/icons、@domoai/tokens 改为同版本的 peerDependencies（安装命令不变，三个包一起装），pnpm 10 / 12 和 npm 都能直接安装",
      ],
    },
  },
  {
    version: "3.0.0",
    date: "2026-12-01",
    highlights: [
      "首个正式版本：32 个组件、全部 Token 和图标，与 Figma DomoAI Design System V3.0 一致",
      "其他项目可以直接安装组件包，AI 工具可以读取 /llms.txt 按规范写页面",
      "网站新增版本切换、更新提示和更新日志",
    ],
    changes: {
      added: [
        "组件：Button、Input、Dropdown、Modal、Popover、Toast 等 32 个基础组件，每个组件都有示例、属性表和 Figma 链接",
        "基础规范：颜色、文字、圆角、阴影、间距 Token，以及全部图标",
        "安装包：@domoai/ui、@domoai/icons、@domoai/tokens 发布在 GitHub Releases",
        "给 AI 读的说明：/llms.txt、/llms-full.txt",
        "网站：版本切换、更新提示、更新日志",
      ],
    },
  },
];

/** "3.1.2" → "3.1" */
export const minorOf = (version: string) => version.split(".").slice(0, 2).join(".");
/** "3.1.2" → "V3.1"（界面上显示的版本名） */
export const versionLabel = (version: string) => `V${minorOf(version)}`;

/** 比较两位版本号 "3.10" 与 "3.9"：返回正数表示 a 更新 */
export function compareMinor(a: string, b: string) {
  const [a1 = 0, a2 = 0] = a.split(".").map(Number);
  const [b1 = 0, b2 = 0] = b.split(".").map(Number);
  return a1 - b1 || a2 - b2;
}

/** 这次构建的版本（最新一条） */
export const CURRENT_RELEASE = releases[0]!;
export const CURRENT_MINOR = minorOf(CURRENT_RELEASE.version);

/** 网站上的一个版本（同一个两位版本号下的所有发布合并为一项） */
export interface SiteVersion {
  /** "3.1" */
  minor: string;
  /** "V3.1" */
  label: string;
  /** 该版本下最新的组件包版本号，如 "3.1.2" */
  version: string;
  /** x.y.0 的发布日期 */
  date: string;
  /** x.y.0 的要点（更新提示用） */
  highlights: string[];
  /** 网站路径：最新版本是 "/"，旧版本是 "/v/3.0/" */
  path: string;
}

/** /versions.json 的内容。旧版本快照在浏览器里读取根路径的这个文件，所以总能知道最新版本。 */
export interface VersionsManifest {
  latest: string;
  versions: SiteVersion[];
}

export const snapshotPath = (minor: string) => `/v/${minor}/`;

export function buildManifest(list: Release[] = releases): VersionsManifest {
  const byMinor = new Map<string, Release[]>();
  for (const r of list) {
    const m = minorOf(r.version);
    byMinor.set(m, [...(byMinor.get(m) ?? []), r]);
  }
  const minors = [...byMinor.keys()].sort((a, b) => compareMinor(b, a));
  const versions = minors.map((minor, i): SiteVersion => {
    const group = byMinor.get(minor)!;
    // 同一个两位版本号下：最新的补丁版本号 + 第一次发布（x.y.0）的日期和要点
    const first = group[group.length - 1]!;
    return {
      minor,
      label: `V${minor}`,
      version: group[0]!.version,
      date: first.date,
      highlights: first.highlights,
      path: i === 0 ? "/" : snapshotPath(minor),
    };
  });
  return { latest: minors[0]!, versions };
}
