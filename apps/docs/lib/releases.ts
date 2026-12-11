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
    version: "3.4.0",
    date: "2026-12-11",
    highlights: [
      "新增动效预设：4 档时长、3 条曲线（standard / enter / exit）、3 种弹簧（snappy / smooth / bouncy），文档站「动效」页可以点播放感受",
      "组件库接入 Motion：弹簧和布局动画走物理弹簧，打断时保留速度；简单变色继续用 CSS，活动页用 GSAP（registerGsapEases 注册同一套曲线）",
      "所有组件和 HeroUI 自带的过渡改用预设；设计规范检查会拦下写死的时长和曲线",
    ],
    changes: {
      added: [
        "@domoai/tokens 动效预设：CSS 变量（--duration-* / --ease-* / --ease-spring-*）、Tailwind 类（duration-fast、ease-enter、ease-spring-snappy + duration-spring-snappy…）、Motion 用的 motionSpring() / motionTween()、GSAP 用的 registerGsapEases() / gsapEase() / gsapDuration()",
        "文档站「基础规范 → 动效」页：每个预设的演示、曲线图、Figma Custom bezier / Custom spring 的数值和三种写法",
        "设计规范检查新增 motion-class / motion-curve / raw-duration 三条规则",
      ],
      changed: [
        "@domoai/ui 依赖 motion：Upload r2v 图标卡改用 Motion 弹簧（bouncy），移出改为 normal + standard",
        "Tailwind transition-* 默认改为 fast + standard；HeroUI 内部曲线（ease-smooth / ease-out 等）指向预设",
        "Tabs 指示条、Switch 滑块改用 snappy 弹簧；其余组件的过渡时长、曲线全部改用预设",
      ],
    },
  },
  {
    version: "3.3.1",
    date: "2026-12-11",
    highlights: ["Upload 去掉聚焦时的白色描边，键盘聚焦改为图标和文字变亮"],
    changes: {
      fixed: ["Upload：整块上传区聚焦时不再显示白色焦点框（focus-ring）；键盘聚焦时图标、标题变亮，与悬停一致"],
    },
  },
  {
    version: "3.3.0",
    date: "2026-12-11",
    highlights: [
      "Upload（r2v）三张图标卡的悬停动效按 Web UI 原型还原：悬停哪张，哪张放大 1.15 倍并弹跳，另外两张让位，移开后缓出复原",
    ],
    changes: {
      changed: [
        "Upload r2v（desktop）空状态：悬停单张图标卡 → Smart Animate「Bouncy」弹簧（mass 1、stiffness 600、damping 15，约 870ms），移开 → ease-out 250ms；终态位置与尺寸照 Web UI 原型 12428:177864 的 icon-hover-1/2/3",
        "Upload r2v（desktop）空状态：悬停空白处图标组不再整体上移、标题不再变亮（与原型一致）；点击图标卡同样打开选择文件",
      ],
      fixed: ["Upload r2v 图标颜色按 Figma：视频、图片 foreground/secondary，音频第 1 根声波 secondary、其余 foreground"],
    },
  },
  {
    version: "3.2.1",
    date: "2026-12-11",
    highlights: ["多帧轨道里的过渡卡片在提示词较长时保持正方形"],
    changes: {
      fixed: ["CreationFrameTransition（web）：长提示词会把卡片撑高（144 → 156），现在固定为正方形，提示词按卡片高度省略"],
    },
  },
  {
    version: "3.2.0",
    date: "2026-12-11",
    highlights: [
      "新增多帧模式（Frames to Video）：帧轨道、图片帧、过渡提示词卡片与编辑浮层、添加帧菜单",
      "新增 CreationModelMenu：模型菜单在模型行下方弹出、与行同宽，最大高度 355 后滚动",
      "DropdownMenu 支持 maxHeight / offset / matchTriggerWidth",
    ],
    changes: {
      added: [
        "CreationFramesRail、CreationFrameImage、CreationFrameTransition、CreationFrameAdd：多帧轨道与三种帧（Figma FramesToVideo 3003:100248 / MoreFramesUpload 2888:38026，Web / 移动端两种尺寸）",
        "CreationFramePrompt / CreationFramePromptPopover：过渡提示词编辑（可拖动调高的输入框 + 时长 + Reset / Save，Figma MoreFramesPrompt 2888:38113）",
        "CreationDurationStepper：时长步进 1–8s",
        "CreationModelMenu：生成面板里的模型选择菜单（Figma 4507:69435）",
        "DropdownMenu：maxHeight（超出滚动）、offset / crossOffset、matchTriggerWidth",
      ],
    },
  },
  {
    version: "3.1.1",
    date: "2026-12-11",
    highlights: ["TextArea 占位文字按 Figma 改为 foreground/muted；创作面板浮层位置与生成页设计稿一致"],
    changes: {
      changed: ["TextArea 占位文字颜色 foreground/tertiary → foreground/muted（白 40%，Figma 调整）"],
      fixed: [
        "CreationFunctionMenu：在面板顶部按钮下方 4px、与按钮同宽，打开时按钮箭头朝上；移动端菜单与底部输入条左对齐",
        "CreationSettingsPopover：在 CreationPanel 里自动以底部操作栏为锚点（参数浮层宽 = 面板宽 − 16 居中，开关浮层与面板左对齐，底边距按钮 4px）",
      ],
    },
  },
  {
    version: "3.1.0",
    date: "2026-12-11",
    highlights: [
      "新增 CreationPanel 创作面板：15 种生成功能的面板与组成部件，逐个变体与 Figma 像素比对一致",
      "新增功能切换菜单、参数 / 开关浮层、颜色选择和移动端底部输入条",
      "TextArea 可占满剩余高度、Upload 可自定义高度，SelectionGroup 支持多列换行",
    ],
    changes: {
      added: [
        "CreationPanel（BusinessComponents 1919:3142）：面板外壳、功能切换按钮、选择行（模型 / 音色 / 模板 / 多帧模式）、上传组、参数摘要、提示、多帧缩略图、素材引用 Shot；文档站有 15 种功能的完整示例",
        "CreationFunctionMenu：Web 两列功能卡片 / 移动端分组列表（Figma ControlPanelFunction）",
        "CreationSettingsPopover、CreationSettingsSection、CreationSettingsToggle、ColorSwatchPicker：参数面板与开关面板",
        "CreationChatBox：移动端生成页底部输入条",
        "TextArea：height=\"fill\"（占满父容器剩余高度）、footerEnd（底部右侧插槽）",
        "Upload：height / aspectRatio（自定义上传区尺寸，已上传缩略图随之占满）",
        "SelectionGroup：columns（卡片式多列换行）",
      ],
      changed: ["TextArea 标题行固定 24 高（与 Figma 一致，没有 Tutorial 时正文位置不变）"],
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
