import { figmaUrl, type ComponentMeta } from "../../meta.ts";

export const creationPanelMeta: ComponentMeta = {
  name: "CreationPanel",
  description:
    "生成页左侧的创作面板：顶部功能切换 + 内容卡片（模型选择、上传、提示词、参数）+ 底部操作栏（参数摘要、Generate）。15 种生成功能共用这个外壳，内容区用现有组件组合。",
  figma: { page: "CreationPanel", nodeId: "1919:3142", url: figmaUrl("1919:3142") },
  usage: {
    do: [
      "外壳用 `<CreationPanel header footer>`，宽高由父容器决定（Figma 460 × 852）；内容区超出时自动滚动。",
      "顶部放 `<CreationPanelHeader icon>`，放进 `<Dropdown>` 作为功能切换菜单的触发器。",
      "音色、Style Model 这类「点开再选」的行用 `<CreationPanelItem onPress>`（模型行用 `<CreationModelRow>`，见下方「模型选择」）；Templates 放在提示词框下方用 `appearance=\"footer\"`。",
      "上传区和下方开关行（如 Multi-Frame Mode）要拼成一张卡片时，用 `<CreationPanelGroup>` 包住，行用 `appearance=\"attached\"`，并排的上传区放进 `<CreationPanelGroup.Row>`。",
      "提示词框用 `<TextArea height=\"fill\" isResizable>` 占满剩余高度，右下角手柄拖动调整高度 120–400（全能参考没有手柄，右下角是放大按钮）；上传区按 Figma 尺寸传 `height` 或 `aspectRatio`。",
      "上传区后面紧跟提示词时，两者放进 `<CreationPanelSplit top bottom>`（Web UI A018「拖拽交互」12428:178684）：提示词占满剩余高度、最小 120；素材放不下时上传区在内部滚动（4px 滚动条在面板右侧留白里），中间 8px 的间隙变成分界线，悬停显示 2px 的线、可上下拖，也可 Tab 聚焦后 ↑ / ↓ 调整。",
      "提示词区（Figma「提示词区」注释）：清空（↻，Button secondary xs，悬停 Tooltip「Clear all inputs」）清掉面板里的图片、视频、音频和文字；清空和右下角放大按钮 `<CreationPanelExpandButton>` 有内容后才显示。点放大按钮提示词占满内容区（盖住模型行和上传区），图标换成 SmallScreenLine，再点还原；放大状态由 CreationPanel 管理，按钮卸载（内容清空）时自动还原。不用 Split 时把提示词包进 `<CreationPanelPrompt>` 才能放大。",
      "底部操作栏顺序：参数设置按钮（Button secondary lg 纯图标 AdjustLine）→ `<CreationPanelParams>` → Generate（Button primary lg，className=\"flex-1\"）；没有参数的功能只放 Generate。",
      "全能参考（Omni Reference）的提示词框用 `<MentionTextArea height=\"fill\">` + 底部 `<MentionButton />`：输入 @ 引用已上传素材，引用渲染成 `<Shot>` 标签；`<Shot>` 单独使用只做静态展示。",
      "功能切换：`<Dropdown>` 里放 `<CreationPanelHeader>` + `<CreationFunctionMenu>`（Web 两列卡片）；移动端用 `<CreationChatBox>` 的 `functionButton` 放 Dropdown，菜单 `variant=\"list\"` + `<CreationFunctionSection>` 分组。",
      "浮层位置与 Figma 生成页（3009:106337）一致，组件已内置：功能菜单在顶部按钮下方 4px、与按钮同宽，打开时箭头朝上；面板里的参数 / 开关浮层自动以底部操作栏为锚点向上弹出（参数浮层宽 = 面板宽 − 16、居中；开关浮层 260 宽、与面板左边对齐；底边距按钮 4px）。",
      "模型选择（Figma CreationPanel 页「1.0.0 模型选择器改版」16214:5985，组件集 ModelMenuItem 16198:94384）：`<Dropdown>` 里放模型行 `<CreationModelRow>` + `<CreationModelMenu>`，菜单项用 `<ModelMenuItem>`。一行 = Logo（DomoAI 28 / 其他品牌 24，放在 42 的方块里）+ 模型名（单行，放不下末尾省略）+ 名字后标签 `<ModelBadge kind=\"popular\" | \"new\" | \"retiring\">`（完整显示）+ 第二行参数标签：`price` 固定第一个（视频 `perSecond` 带 /s，图片按张），`tags` 依次放最长时长 → 最高清晰度 → Relax Mode（图片：最高清晰度 → 参考图数量 → Relax Mode），只有 Relax Mode 传 `highlight`；放不下时右端 24 渐隐。菜单在模型行下方 4px、与行同宽，最多露出 5 个半（391，超出滚动，底边直接切），打开时已选模型完整出现在可视区并带对勾；悬停、键盘聚焦、选中时底色加深、灰色标签同步加深；模型下线或维护时传 `isDisabled`（整行 50% 置灰、不能选）。POPULAR / NEW 挂哪些、默认模型和排序由产品文档指定，组件不自己判断。",
      "多帧模式（Frames to Video）：Multi-Frame Mode 打开后，在面板右侧 8px 放 `<CreationFramesRail>`（160 宽、与面板同高），按顺序放 `<CreationFrameImage>`、两帧之间的 `<CreationFrameTransition>`、末尾的 `<CreationFrameAdd>`；过渡卡片放进 `<Popover>` 配 `<CreationFramePromptPopover>`（右侧 4px 弹出，时长 1–8s），「+」放进 `<Dropdown>` 配 `<DropdownMenu placement=\"right\" offset={4}>`（Upload Image / Select from Assets），最多 8 帧。移动端传 `size=\"mobile\"`（67 × 90）。",
      "教程：上传区的 Tutorial（`onTutorialPress`）、提示词框的 Tutorial（`TextAreaAction` 的 `onPress`）、Multi-Frame Mode 的帮助图标都打开 `<CreationTutorialPopover>`：浮窗放在面板右侧 8px、顶部与被点的按钮对齐（把事件的 `e.target` 传给 `anchor`），没有遮罩，点别处或 Esc 关闭。外观同 Modal tutorial（标题 + 演示图 + 要点，不支持的写进 `excludedItems`）；每种功能的文案见 Figma 生成页教程物料（8478:38031）。",
      "参数设置：`<Popover>` 里放 `<CreationPanelParams>` + `<CreationSettingsPopover>`，每组 `<CreationSettingsSection label>` + `<SelectionGroup type=\"selectableCard\">`（选项多时传 `columns`）；开关面板用 `size=\"sm\"` + `<CreationSettingsToggle>`，Screen Keying 下方放 `<ColorSwatchPicker>`。",
      "移动端底部操作区用 `<CreationFooterMobile>`（参数胶囊 + `<GenerateButton>`）；点胶囊打开 `<CreationParamsDrawer>`：顶部 Parameters / Options 两个页签（默认 Parameters，两页同高、切换不跳），`parameters` 放与电脑端参数浮层相同的参数组，`options` 放与开关浮层相同的开关（Figma 16028:9090 / 16028:9233）。",
      "不在面板里单独展示电脑端操作栏（文档、对比稿）时用 `<CreationFooter>`：与 CreationPanel 的 footer 插槽同样式（上描边、surface 底、padding 8、gap 4）。",
    ],
    dont: [
      "不要在内容区自己写卡片背景和圆角：上传区、提示词框、选择组都用组件自带样式（面板内圆角会自动放大一级，与 Figma 一致）。",
      "不要把 Switch 放进可点击的行里：右侧放开关时，CreationPanelItem 不要传 onPress。",
      "Generate 在必填内容没填好时用 `isDisabled`，不要隐藏。",
    ],
  },
  props: [
    { name: "CreationPanel.header", type: "ReactNode", description: "顶部功能切换（第 1 区），通常是 <CreationPanelHeader>" },
    { name: "CreationPanel.children", type: "ReactNode", description: "内容区（Figma Content），padding 8、gap 8" },
    { name: "CreationPanel.footer", type: "ReactNode", description: "底部操作栏（Figma ButtonArea 插槽），padding 8、gap 4", figmaProp: "ButtonArea" },
    { name: "CreationPanelHeader.icon / children", type: "ReactNode", description: "功能图标（22px）/ 功能名称（Body/16-700），右侧固定 DownSmallLine", figmaProp: "type" },
    { name: "CreationPanelItem.appearance", type: '"filled" | "attached" | "footer"', default: '"filled"', description: "filled 单独一行（surface/inverse 底、radius xl、高 62）/ attached 接在上传区下方（上描边、高 56）/ footer 提示词框底部（上描边、上下 16）" },
    { name: "CreationPanelItem.thumbnail / icon", type: "string | ReactNode", description: "左侧 38px 缩略图（图片地址或模型 Logo）/ 28px 图标，二选一" },
    { name: "CreationPanelItem.title / description / tag", type: "ReactNode", description: "标题 Body/14-500、描述 Body/12-400（单行省略）、标题后的标签（如 NEW）" },
    { name: "CreationPanelItem.titleIcon / descriptionIcon", type: "ReactNode", description: "标题后 14px 图标（如 HelpFill）/ 描述前 12px 图标" },
    { name: "CreationPanelItem.endContent", type: "ReactNode", description: "右侧内容；可点击的行默认 RightSmallLine，开关行传 <Switch>" },
    { name: "CreationPanelItem.onPress", type: "() => void", description: "传了才是按钮（打开模型 / 音色选择等）" },
    { name: "CreationPanelParams.items", type: "{ icon?: ReactNode; label: ReactNode }[]", description: "参数摘要（比例、时长、清晰度…），竖线分隔；onPress 打开参数设置" },
    { name: "CreationPanelTip.children", type: "ReactNode", description: "提示文字（TipsFill + Body/12-400 tertiary）" },
    { name: "CreationPanelFrames.images / onReset", type: "string[] / () => void", description: "多帧模式已上传的帧（叠放）/ 右上角 Reset" },
    { name: "CreationPanel.isPromptExpanded / onPromptExpandedChange", type: "boolean / (expanded: boolean) => void", description: "提示词放大（受控，可选）：放大时内容区只显示提示词区。通常用 CreationPanelExpandButton 切换" },
    { name: "CreationPanelSplit.top / bottom", type: "ReactNode", description: "上方上传区（内容超出时内部滚动）/ 下方提示词（TextArea height=\"fill\"）；中间 8px 间隙在上传区溢出后可拖" },
    { name: "CreationPanelSplit.minBottomHeight / minTopHeight", type: "number", default: "120 / 120", description: "提示词最小高度 / 上传区最小高度（内容更矮时取内容高度）" },
    { name: "CreationPanelExpandButton.labels", type: "[string, string]", default: '["Expand prompt", "Collapse prompt"]', description: "提示词右下角放大 / 还原按钮（ghost xs 纯图标：FillScreenLine / SmallScreenLine），必须放在 CreationPanel 里" },
    { name: "CreationPanelPrompt.children", type: "ReactNode", description: "标记提示词区（不用 Split 时），放大时只保留这一块" },
    { name: "Shot.thumbnail / children / isDisabled", type: "string / ReactNode / boolean", description: "提示词里的素材引用：16px 缩略图 + 名称；失效时显示 @名称（foreground-muted）", figmaProp: "state" },
    { name: "CreationFunctionMenu.variant", type: '"grid" | "list"', default: '"grid"', description: "grid = Web 功能卡片（460 宽、两列、卡片 90 高）；list = 移动端分组列表（359 宽、两列紧凑项 44 高）。其余同菜单（selectionMode、selectedKeys、onAction）" },
    { name: "CreationFunctionItem.icon / children", type: "ReactNode / string", description: "功能图标（grid 34 / list 20）与名称；选中 accent-soft 底", figmaProp: "ControlPanelFunction isSelected / state" },
    { name: "CreationFunctionSection.title", type: "string", description: "list 菜单的分组标题，如 AI Video / AI Image" },
    { name: "CreationChatBox", type: "functionIcon, functionLabel, onPress, onSubmit, functionButton …", description: "移动端底部输入条：功能按钮 + 输入条（点按打开创作抽屉）+ 生成按钮" },
    { name: "CreationSettingsPopover.size", type: '"md" | "sm"', default: '"md"', description: "md 参数面板（padding 16、组间距 16）；sm 开关面板（padding 8、行间距 4）。需传 aria-label；静态展示 / 抽屉里用 CreationSettingsPanel" },
    { name: "CreationSettingsSection.label", type: "ReactNode", description: "参数组标题（Body/14-500 tertiary），下面放 SelectionGroup" },
    { name: "CreationSettingsToggle", type: "title, info?, isSelected, onChange …", description: "开关行：名称 + 可选说明（InfoCircleLine 悬停提示）+ Switch sm" },
    { name: "CreationModelMenu", type: "同 DropdownMenu", description: "面板里的模型菜单：bottom start、offset 4、与模型行同宽、maxHeight = CREATION_MODEL_MENU_MAX_HEIGHT（391，最多露出 5 个半）；打开时已选项完整可见" },
    { name: "CreationModelRow / ModelMenuItem.logo / name / badges", type: "ReactNode", description: "Logo（DomoAI 28 / 其他 24）、模型名（单行省略）、名字后标签（ModelBadge，完整显示）", figmaProp: "startSlot / title / showTag" },
    { name: "CreationModelRow / ModelMenuItem.price", type: "{ label: ReactNode; perSecond?: boolean }", description: "起价标签（第一个）：label 如「From 2.5」，后面跟积分图标；perSecond 再加 /s（视频），图片按张不加" },
    { name: "CreationModelRow / ModelMenuItem.tags", type: "{ label: ReactNode; highlight?: boolean }[]", description: "其余参数标签，按顺序传；highlight 只给 Relax Mode。放不下时右端 24 渐隐" },
    { name: "CreationModelRow", type: "同 Button（onPress、isDisabled…）", description: "面板里的模型行（surface/inverse 底、radius xl、右侧 RightSmallLine，菜单打开时转 90°），作 CreationModelMenu 的触发器", figmaProp: "ModelMenuItem showChevron" },
    { name: "ModelMenuItem.id / isDisabled", type: "Key / boolean", description: "菜单项：选中显示对勾；isDisabled = 模型下线或维护（50% 置灰、不能选）", figmaProp: "state / selected" },
    { name: "ModelBadge.kind / children", type: '"popular" | "new" | "retiring" / ReactNode', description: "POPULAR（橙 + HotFill）/ NEW（accent）/ 下架预告（black，文字必传）" },
    { name: "CreationFramesRail.children", type: "ReactNode", description: "多帧轨道（160 宽、surface 底、radius 2xl、padding 8、shadow/200），内容超出时滚动；高度由父容器决定" },
    { name: "CreationFrameImage.src / label / onRemove / onEdit", type: "string / ReactNode / () => void", description: "图片帧：左上角标签（如 Image 1）；Web 悬停显示右上角删除、右下角编辑，移动端删除在右上角外侧、编辑常显", figmaProp: "type=image" },
    { name: "CreationFrameTransition.prompt / duration", type: "string / ReactNode", description: "两帧之间的过渡卡片：没有提示词时显示 PromptLine + 时长，有提示词时显示提示词（按卡片高度省略）+ 时长；放进 Popover 作为触发器", figmaProp: "type=prompt" },
    { name: "CreationFrameAdd", type: "AriaButtonProps", description: "末尾的「+」添加帧，放进 Dropdown 作为触发器；满 8 帧时 isDisabled", figmaProp: "type=add" },
    { name: "CreationFrame*.size", type: '"web" | "mobile"', default: '"web"', description: "web = 正方形占满轨道宽（144）、radius xl；mobile = 67 × 90、radius lg" },
    { name: "CreationFramePromptPopover", type: "prompt, onPromptChange, duration, onDurationChange, onReset, onSave …", description: "过渡提示词编辑浮层（360 宽，右侧 4px 弹出）：标题 + 可拖动调高的 TextArea（输入区 80–400，浮层不超出窗口）+ 时长步进 + Reset / Save；静态展示或抽屉里用 CreationFramePrompt" },
    { name: "CreationDurationStepper.value / minValue / maxValue", type: "number", default: "1 – 8", description: "时长步进（秒）：两侧 − / +，到边界时置灰" },
    { name: "CreationTutorialPopover", type: "isOpen, onOpenChange, anchor, title, image, items, excludedItems?", description: "教程浮窗（420 宽，外观同 Modal tutorial）：放在 CreationPanel 里时出现在面板右侧 8px、顶部对齐 anchor（被点的 Tutorial 按钮）" },
    { name: "ColorSwatchPicker", type: "colors?, value, onChange, aria-label", description: "颜色选择（24px 圆形、选中显示对勾），默认 KEYING_COLORS（Screen Keying 15 色）" },
    { name: "CreationFooter.children", type: "ReactNode", description: "电脑端底部操作栏（单独展示时用，CreationPanel 的 footer 插槽已自带）：上描边 border-secondary、surface 底、padding 8、gap 4" },
    { name: "CreationFooterMobile", type: "params, audio?, collapseOrder?, onParamsPress, generate", description: "手机端底部操作区：参数胶囊（ParamsCapsule，值为 Auto 不显示）+ Generate；放不下时按 比例 → 分辨率 → 时长 收起，音频最后，全部收起显示「⋯」" },
    { name: "CreationParamsDrawer", type: "isOpen, onOpenChange, parameters, options, selectedTab?, parametersLabel?, optionsLabel?", description: "手机端参数抽屉：Drawer + Parameters / Options 页签（surface/inverse 胶囊、两项平分，页签用 .TabsElement secondary md：未选中 foreground/secondary），内容区 padding 8 / 12 / 24 / 12，Parameters 组间距 16、Options 行间距 4；两页同高" },
  ],
  examples: [
    {
      title: "Image to Video",
      code: `<CreationPanel
  className="h-[852px] w-[460px]"
  header={<CreationPanelHeader icon={<ImageToVideoLineIcon />}>Image to Video</CreationPanelHeader>}
  footer={
    <>
      <Button variant="secondary" size="lg" isIconOnly aria-label="Settings"><AdjustLineIcon /></Button>
      <CreationPanelParams items={[{ icon: <RadioAutoLineIcon />, label: "Auto" }, { icon: <DurationLineIcon />, label: "5s" }, { icon: <Resolution720pLineIcon />, label: "720P" }]} onPress={openSettings} />
      <Button variant="primary" size="lg" className="flex-1" isDisabled={!image}>Generate</Button>
    </>
  }
>
  <CreationPanelItem thumbnail={<DomoAILogo variant="icon" height={28} />} title="DomoAI 2.5" tag={<Tag size="xs" variant="soft" color="accent">NEW</Tag>} description="Audio, cinematic shots & lifelike physics" onPress={openModels} />
  <Upload media="image" height={250} onChooseFromAssets={openAssets} onTutorialPress={openTutorial} />
  <CreationPanelGroup className="min-h-0 flex-1">
    <TextArea title="Prompt" height="fill" placeholder="Describe the video you want. Clear details make the result better." />
    <CreationPanelItem appearance="footer" icon={<StyleFillIcon />} title="Templates" onPress={openTemplates} />
  </CreationPanelGroup>
</CreationPanel>`,
    },
    {
      title: "Frames to Video：首尾帧 + Multi-Frame Mode",
      code: `<CreationPanelGroup>
  <CreationPanelGroup.Row>
    <div className="min-w-0 flex-1"><Upload media="image" title="Start Frame" height={221} /></div>
    <div className="min-w-0 flex-1"><Upload media="image" title="End Frame" height={221} /></div>
  </CreationPanelGroup.Row>
  <CreationPanelItem appearance="attached" icon={<MoreFramesLineIcon />} title="Multi-Frame Mode" titleIcon={<HelpFillIcon />} endContent={<Switch size="sm" aria-label="Multi-Frame Mode" />} />
</CreationPanelGroup>`,
    },
    {
      title: "模型选择（最多露出 5 个半）",
      code: `const models = [
  { id: "DomoAI 2.6", logo: <DomoAILogo variant="icon" height={28} alt="" />, name: "DomoAI 2.6", badges: <ModelBadge kind="popular" />, price: { label: "From 2.5", perSecond: true }, tags: [{ label: "Up to 15s" }, { label: "768p" }, { label: "Relax Mode", highlight: true }] },
  { id: "Seedance 2.5 Flash", logo: <BytedanceIcon size={24} />, name: "Seedance 2.5 Flash", badges: <ModelBadge kind="popular" />, price: { label: "From 5", perSecond: true }, tags: [{ label: "Up to 30s" }, { label: "720p" }] },
  // …
];
const current = models.find((m) => m.id === model)!;

<Dropdown>
  <CreationModelRow {...current} />
  <CreationModelMenu aria-label="Model" selectionMode="single" disallowEmptySelection selectedKeys={[model]} onSelectionChange={(keys) => setModel(String([...keys][0]))}>
    {models.map((m) => <ModelMenuItem key={m.id} {...m} />)}
  </CreationModelMenu>
</Dropdown>`,
    },
    {
      title: "多帧轨道（Multi-Frame Mode）",
      code: `<CreationFramesRail className="h-[852px]">
  <CreationFrameImage src={frame1} label="Image 1" onRemove={…} onEdit={…} />
  <Popover>
    <CreationFrameTransition prompt={prompt} duration="5s" />
    <CreationFramePromptPopover prompt={draft} onPromptChange={setDraft} duration={seconds} onDurationChange={setSeconds} onReset={reset} onSave={save} />
  </Popover>
  <CreationFrameImage src={frame2} label="Image 2" onRemove={…} onEdit={…} />
  <Dropdown>
    <CreationFrameAdd isDisabled={frames.length >= 8} />
    <DropdownMenu aria-label="Add frame" placement="right" offset={4} onAction={add}>
      <DropdownItem id="upload" title="Upload Image" startContent={<AddImagesLineIcon />} />
      <DropdownItem id="assets" title="Select from Assets" startContent={<AssetsLineIcon />} />
    </DropdownMenu>
  </Dropdown>
</CreationFramesRail>`,
    },
    {
      title: "提示词里的素材引用",
      code: `<p>A robot dancing in neon lights. <Shot thumbnail={img}>Image1</Shot> …</p>\n<Shot isDisabled>Image1</Shot>`,
    },
  ],
};
