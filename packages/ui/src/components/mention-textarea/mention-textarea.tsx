"use client";

import { AtLineIcon, HelpFillIcon, PauseFillIcon, PlayFillIcon, ResizerLineIcon, TextToSpeechFillIcon } from "@domoai/icons";
import { Label } from "@heroui/react";
import { useReducedMotion } from "motion/react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { FieldInputContext } from "react-aria-components";
import {
  Token,
  TokenField,
  TokenFieldValue,
  TokenInput,
  setTokenFieldSelection,
  tokenFieldPositionToDOMRange,
  type Position,
  type TokenFieldSegment,
  type TokenSegment,
} from "react-aria-components/TokenField";
import { Overlay } from "react-aria/Overlay";
import { useId } from "react-aria/useId";
import { useOverlayPosition } from "react-aria/useOverlayPosition";
import { cn } from "../../lib/cn.ts";
import { claimPlayback } from "../../lib/exclusive-audio.ts";
import { Button, type ButtonProps } from "../button/button.tsx";
import { ScrollThumb, isPrimaryPress } from "../../lib/scroll-thumb.tsx";
import { Shot, videoFrameSrc } from "../creation-panel/creation-panel.tsx";
import { TextAreaCounter } from "../textarea/textarea.tsx";
import { formatUploadTime } from "../upload/upload-media.tsx";

/*
 * MentionTextArea — 带素材引用（@）的提示词输入框。
 * 外观与 TextArea 完全一致（复用 domo-textarea 的外框、标题、底部栏样式），输入区换成 React Aria TokenField（contenteditable）：
 * - 引用在值里写成 `@<label>`（如 "A robot dancing. @Image1 A robot…"），label 与 references 匹配的渲染成 Shot 标签（Figma Shot #9772:44299）。
 * - 输入 @ 或点底部 @ 按钮：在光标下方弹出素材菜单（Web UI A018 Group 11 #12428:178513，交互注释在 #12428:178683）。
 * - 悬停标签：上方显示素材预览（Hover浮窗预览组件 #12428:178302：图片 / 视频循环播放 + 倒计时 / 音频播放条）。
 * - 标签不可拆分（Backspace / Delete 整个删除，光标不能进入），可在文本内拖动换位置（Group 8 注释「在文本域内支持拖动位置」）。
 * 编辑、输入法、撤销 / 重做、复制粘贴、拖放由 TokenField 处理：剪贴板纯文本是 `@Label`，富文本粘贴只取纯文本。
 */

/* ── 类型 ─────────────────────────────────────────────────────────────── */

export type MentionReferenceType = "image" | "video" | "audio";

/** 可被 @ 引用的素材（通常就是 Upload 里已上传的文件）。 */
export interface MentionReference {
  /** 唯一 ID。 */
  id: string;
  /** 素材类型：决定菜单缩略图与悬停预览的形式。 */
  type: MentionReferenceType;
  /**
   * 名称，同时是值里的引用写法 `@<label>` 和标签上的文字。命名规则：Image1 / Video1 / Audio1（Figma 注释）。
   * 可以是本地化名称（如「画像 1」），允许包含空格。
   */
  label: string;
  /** 缩略图：图片地址或视频封面（菜单 38px、标签 16px）。不传时图片用 `src`，视频取 `src` 的第一帧；音频固定显示音频图标。 */
  thumbnail?: string;
  /** 原始素材地址：图片大图、视频文件（悬停循环播放）、音频文件（悬停卡片里播放）。 */
  src?: string;
  /** 视频 / 音频时长（秒）。不传时读取媒体元数据。 */
  duration?: number;
  /** 音频波形峰值（任意长度，0–1）。不传时用 Figma 的示意波形。 */
  waveform?: number[];
}

/** 通过 `ref` 拿到的命令式方法。 */
export interface MentionTextAreaHandle {
  /** 聚焦输入区（光标回到上次的位置）。 */
  focus: () => void;
  /** 在光标处插入 @ 并打开素材菜单（没有可引用的素材时只聚焦，返回 false）。光标前已是单独的 @ 时直接打开，不重复插入。 */
  openMention: () => boolean;
  /** 关闭素材菜单（保留已输入的文字）。 */
  closeMention: () => void;
  /** 菜单开着就关闭（由 openMention 插入、还没输入筛选文字的 @ 一并移除），关着就 openMention。底部 @ 按钮用这个。 */
  toggleMention: () => void;
  /** 清空内容（可撤销）。 */
  clear: () => void;
  /** 输入区 DOM 元素（contenteditable）。 */
  readonly element: HTMLDivElement | null;
}

export interface MentionTextAreaProps {
  /** 可引用的素材。菜单按这里的顺序列出；值里 `@<label>` 与之匹配的显示为标签。 */
  references?: MentionReference[];
  /** 当前值（受控）。引用写成 `@<label>`。 */
  value?: string;
  /** 初始值（非受控）。 */
  defaultValue?: string;
  /** 内容变化（纯文本，引用为 `@<label>`）。输入法组字过程中也会触发，与原生 textarea 一致。 */
  onChange?: (value: string) => void;
  /** 占位文字（foreground/muted）。 */
  placeholder?: string;
  /** 标题（Figma `showTitle`），Body/14-700。不传时必须提供 `aria-label`。 */
  title?: ReactNode;
  /** 标题后的帮助图标说明文字（Figma `showTip`）。 */
  tip?: string;
  /** 标题后显示红色「*」（Figma `showRequired`）。 */
  isRequired?: boolean;
  /** 替换左侧标题区。 */
  headerStart?: ReactNode;
  /** 头部右侧（Figma `showTutorial`），通常是 <TextAreaAction>Tutorial</TextAreaAction>。 */
  headerEnd?: ReactNode;
  /** 底部左侧插槽：放 <MentionButton />（@ 引用）、重置等按钮（Figma footerSlot）。 */
  footer?: ReactNode;
  /** 底部右侧插槽（字数之后），如放大按钮 <CreationPanelExpandButton>。 */
  footerEnd?: ReactNode;
  /** 字数上限（按值的字符数计，`@Image1` 算 7 个），规则同 TextArea：到 90% 才显示「当前/上限」，超出不截断、字数变红。 */
  maxLength?: number;
  /** 自定义字数统计文案。 */
  counterFormatter?: (length: number, maxLength: number) => ReactNode;
  /** 右下角缩放手柄。 */
  isResizable?: boolean;
  /** 初始高度（px），默认 160；"fill" 占满父容器（纵向 flex）剩余高度，如 CreationPanel 里的提示词框。 */
  height?: number | "fill";
  /** 底色改为 default/default（与 TextArea isFilled 一致）。 */
  isFilled?: boolean;
  /** 禁用（整体 50% 透明度，不可编辑）。 */
  isDisabled?: boolean;
  /** 错误态：红色描边，配合 `errorMessage`。 */
  isInvalid?: boolean;
  /** 错误提示（isInvalid 时显示在框下方）。 */
  errorMessage?: ReactNode;
  /** 素材菜单的无障碍名称，默认 "References"。 */
  menuLabel?: string;
  /** 自动聚焦。 */
  autoFocus?: boolean;
  onFocus?: () => void;
  onBlur?: () => void;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  id?: string;
  /** 仅用于布局（宽度、margin）。 */
  className?: string;
  /** 命令式方法：focus / openMention / closeMention / toggleMention / clear。 */
  ref?: Ref<MentionTextAreaHandle>;
}

/* ── 常量 ─────────────────────────────────────────────────────────────── */

/** 与 TextArea 一致：默认高 160，拖动缩放 120–400。 */
const DEFAULT_HEIGHT = 160;
const MIN_HEIGHT = 120;
const MAX_HEIGHT = 400;
/** 菜单最大高度（与生成面板模型菜单一致，超出后浮层内滚动，最后一项在边缘截断）。 */
const MENU_MAX_HEIGHT = 355;
/**
 * 菜单位置（Figma Group 11 实测）：顶边在 @ 所在行（行高 24）下方 1px；左边比 @ 往左 8px，
 * 也就是菜单内边距 8 悬出去、菜单项的高亮底与 @ 左对齐。
 */
const MENU_OFFSET = 1;
const MENU_CROSS_OFFSET = -8;
/** 预览与标签之间的距离（Figma Group 8：预览底边在标签上方 4px、水平居中）。 */
const PREVIEW_OFFSET = 4;
/** 悬停多久显示预览、移开多久收起（ms）。收起有缓冲，方便把指针移进音频卡片点播放。 */
const PREVIEW_OPEN_DELAY = 150;
const PREVIEW_CLOSE_DELAY = 120;
/** 拖动时插入线的高度（与正文字号行高 20 一致）。 */
const DROP_CARET_HEIGHT = 20;
/** @ 之后最多检索的字符数。 */
const MAX_QUERY = 40;
/** 触发菜单的字符：半角 @，以及日文 / 中文输入法全角状态下的 ＠。 */
const TRIGGERS = new Set(["@", "＠"]);
/** Figma 音频预览卡片的 34 根示意波形（px，高 28）。 */
const FIGMA_AUDIO_BARS = [4, 10, 21, 19, 4, 4, 4, 7, 10, 13, 15, 19, 10, 10, 15, 21, 23, 28, 21, 14, 14, 13, 11, 15, 7, 17, 14, 14, 7, 3, 9, 5, 3, 3];
const AUDIO_BAR_MAX = 28;
const AUDIO_BAR_MIN = 3;

/* ── 值 ⇄ 片段 ────────────────────────────────────────────────────────── */

/** 把字符串拆成文字 / 引用片段：`@<label>` 按最长的 label 优先匹配（Image10 优先于 Image1）。 */
export function parseMentionValue(text: string, labels: readonly string[]): TokenFieldSegment<string>[] {
  const sorted = [...new Set(labels.filter(Boolean))].sort((a, b) => b.length - a.length);
  const segments: TokenFieldSegment<string>[] = [];
  let buffer = "";
  let i = 0;
  while (i < text.length) {
    if (text[i] === "@" && sorted.length) {
      const label = sorted.find((l) => text.startsWith(l, i + 1));
      if (label) {
        if (buffer) segments.push({ type: "text", text: buffer });
        buffer = "";
        segments.push({ type: "token", text: `@${label}`, value: label });
        i += label.length + 1;
        continue;
      }
    }
    buffer += text[i];
    i++;
  }
  if (buffer) segments.push({ type: "text", text: buffer });
  return segments;
}

/**
 * 素材换顺序、删除、替换后，让提示词里的 `@` 引用继续指向原来的素材：在 `onFilesChange` 里和文件一起更新。
 * - 换顺序 / 删掉前面的素材：名称变了就跟着改（原来的 @Image2 现在是第 1 张 → @Image1）。
 * - 替换：同一个位置换成新素材，引用不变。
 * - 删除：引用保留，显示成灰色；它的名称如果被后面的素材顶上，改用下一个空名称，不会指到别的素材上。
 *
 * @example
 * onFilesChange={(next) => {
 *   setPrompt((v) => remapMentions(v, toReferences(files), toReferences(next)));
 *   setFiles(next);
 * }}
 */
export function remapMentions(
  value: string,
  prev: readonly Pick<MentionReference, "id" | "label">[],
  next: readonly Pick<MentionReference, "id" | "label">[],
): string {
  const prevIds = new Set(prev.map((r) => r.id));
  const labelById = new Map(next.map((r) => [r.id, r.label]));
  const idByLabel = new Map(next.map((r) => [r.label, r.id]));
  const taken = new Set([...prev, ...next].map((r) => r.label));
  const rename = new Map<string, string>();
  for (const { id, label } of prev) {
    const now = labelById.get(id);
    if (now !== undefined) {
      rename.set(label, now);
      continue;
    }
    const owner = idByLabel.get(label);
    // 名称空着（灰色保留）或给了新素材（替换）：不用改
    if (owner === undefined || !prevIds.has(owner)) continue;
    const base = label.replace(/\d+$/, "");
    let n = 1;
    while (idByLabel.has(`${base}${n}`) || [...rename.values()].includes(`${base}${n}`)) n++;
    rename.set(label, `${base}${n}`);
  }
  return parseMentionValue(value, [...taken])
    .map((s) => (s.type === "token" ? `@${rename.get(s.value ?? "") ?? s.value}` : s.text))
    .join("");
}

function endPosition(segments: readonly TokenFieldSegment[]): Position {
  const last = segments[segments.length - 1];
  if (!last) return { index: 0, offset: 0 };
  return last.type === "text" ? { index: segments.length - 1, offset: last.text.length } : { index: segments.length, offset: 0 };
}

/*
 * 拖动标签用「原子」表示内容：每个 UTF-16 字符一个原子、每个标签一个原子（与 DOM 偏移一致：文字节点按字符、标签包裹元素算 1）。
 */
type Atom = string | TokenSegment<string>;

function toAtoms(segments: readonly TokenFieldSegment<string>[]): Atom[] {
  const atoms: Atom[] = [];
  for (const seg of segments) {
    if (seg.type === "token") atoms.push(seg);
    else atoms.push(...seg.text.split(""));
  }
  return atoms;
}

function fromAtoms(atoms: readonly Atom[], caret: number): { segments: TokenFieldSegment<string>[]; caret: Position } {
  const segments: TokenFieldSegment<string>[] = [];
  let pos: Position | null = null;
  let buffer = "";
  const flush = () => {
    if (buffer) segments.push({ type: "text", text: buffer });
    buffer = "";
  };
  atoms.forEach((atom, i) => {
    if (i === caret) pos = { index: segments.length, offset: buffer.length };
    if (typeof atom === "string") buffer += atom;
    else {
      flush();
      segments.push(atom);
    }
  });
  flush();
  return { segments, caret: pos ?? endPosition(segments) };
}

const isSpaceAtom = (a: Atom | undefined) => a === undefined || (typeof a === "string" && /\s/.test(a));

/**
 * 把第 from 个原子（标签）移到插入位置 to，并整理空格：原位置两侧都是空格时去掉一个（移走开头的标签时去掉留下的前导空格）；
 * 新位置前后不是空白时各补一个空格（Figma 里标签两侧都有空格）。返回新内容和光标（标签及其后空格之后）。
 */
function moveTokenAtom(atoms: readonly Atom[], from: number, to: number): { atoms: Atom[]; caret: number } | null {
  if (typeof atoms[from] === "string" || to === from || to === from + 1) return null;
  const list = atoms.slice();
  const [token] = list.splice(from, 1);
  if (to > from) to -= 1;
  if (list[from] === " " && (from === 0 || list[from - 1] === " ")) {
    list.splice(from, 1);
    if (to > from) to -= 1;
  }
  const insert: Atom[] = [token!];
  if (!isSpaceAtom(list[to])) insert.push(" ");
  if (to > 0 && !isSpaceAtom(list[to - 1])) insert.unshift(" ");
  list.splice(to, 0, ...insert);
  let caret = to + insert.length;
  if (insert[insert.length - 1] !== " " && list[caret] === " ") caret += 1;
  return { atoms: list, caret };
}

/** DOM 子节点占几个原子：文字按字符，标签包裹元素 1，其余（行尾 <br>）0。 */
function atomCount(node: ChildNode): number {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent?.length ?? 0;
  return node instanceof Element && node.hasAttribute("data-react-aria-token") ? 1 : 0;
}

/** 指针位置 → 插入位置（原子下标）与对应的光标矩形。落在标签上时按左右半边取标签前 / 后。 */
function dropTargetFromPoint(root: HTMLElement, clientX: number, clientY: number): { atom: number; rect: DOMRect } | null {
  const doc = root.ownerDocument;
  let node: Node | null = null;
  let offset = 0;
  if (typeof doc.caretPositionFromPoint === "function") {
    const pos = doc.caretPositionFromPoint(clientX, clientY);
    node = pos?.offsetNode ?? null;
    offset = pos?.offset ?? 0;
  } else if (typeof doc.caretRangeFromPoint === "function") {
    const r = doc.caretRangeFromPoint(clientX, clientY);
    node = r?.startContainer ?? null;
    offset = r?.startOffset ?? 0;
  }
  if (!node || !root.contains(node)) return null;
  const children = Array.from(root.childNodes);
  let child: Node = node;
  if (node === root) {
    const at = children.slice(0, offset).reduce((n, c) => n + atomCount(c), 0);
    const next = children[offset];
    const rect = next instanceof Element ? next.getBoundingClientRect() : root.getBoundingClientRect();
    return { atom: at, rect: new DOMRect(rect.left, rect.top, 0, rect.height) };
  }
  while (child.parentNode && child.parentNode !== root) child = child.parentNode;
  let atom = 0;
  for (const c of children) {
    if (c === child) break;
    atom += atomCount(c);
  }
  if (child instanceof Element && child.hasAttribute("data-react-aria-token")) {
    const r = (child.querySelector(".domo-mention-textarea__chip") ?? child).getBoundingClientRect();
    const after = clientX >= r.left + r.width / 2;
    return { atom: atom + (after ? 1 : 0), rect: new DOMRect(after ? r.right : r.left, r.top, 0, r.height) };
  }
  if (child.nodeType !== Node.TEXT_NODE) return { atom, rect: (child as Element).getBoundingClientRect?.() ?? root.getBoundingClientRect() };
  const range = doc.createRange();
  range.setStart(node, offset);
  range.collapse(true);
  const rect = range.getClientRects()[0] ?? range.getBoundingClientRect();
  return { atom: atom + (node === child ? offset : 0), rect };
}

/** 位置之前的一个字符（前面是标签时返回 "@"，开头返回 ""）。 */
function charBefore(value: TokenFieldValue<string>, pos: Position): string {
  const seg = value.segments[pos.index];
  if (seg?.type === "text" && pos.offset > 0) return seg.text[pos.offset - 1] ?? "";
  const prev = pos.offset === 0 ? value.segments[pos.index - 1] : seg;
  if (!prev) return "";
  return prev.type === "token" ? "@" : (prev.text[prev.text.length - 1] ?? "");
}

/** 匹配时忽略大小写和空白（「画像1」能找到「画像 1」）。查询里有空格时只匹配本身带空格的名称。 */
const normalize = (s: string) => s.replace(/\s+/g, "").toLowerCase();
function matchReferences(references: readonly MentionReference[], query: string) {
  const q = normalize(query);
  const hasSpace = /\s/.test(query);
  return references.filter((r) => normalize(r.label).startsWith(q) && (!hasSpace || /\s/.test(r.label)));
}

interface Trigger {
  /** 光标所在文字片段的下标。 */
  index: number;
  /** @ 在片段里的位置。 */
  at: number;
  /** 光标在片段里的位置。 */
  caret: number;
  /** @ 与光标之间的文字。 */
  query: string;
  /** @ 在整个值里的位置（用来记住被 Esc 关掉的那个 @）。 */
  absolute: number;
}

/** 光标前是否有可触发菜单的 @：同一行、40 字以内；@ 前不能紧跟英文字母或数字（避免邮箱）。 */
function findTrigger(value: TokenFieldValue<string>): Trigger | null {
  const range = value.selectedRange;
  if (!range.isCollapsed) return null;
  const { index, offset } = range.current;
  const seg = value.segments[index];
  if (!seg || seg.type !== "text") return null;
  const before = seg.text.slice(0, offset);
  let at = -1;
  for (let i = before.length - 1; i >= 0 && before.length - i <= MAX_QUERY + 1; i--) {
    const ch = before[i]!;
    if (ch === "\n") break;
    if (TRIGGERS.has(ch)) {
      at = i;
      break;
    }
  }
  if (at < 0) return null;
  if (at > 0 && /[A-Za-z0-9]/.test(before[at - 1]!)) return null;
  let absolute = at;
  for (let i = 0; i < index; i++) absolute += value.segments[i]!.text.length;
  return { index, at, caret: offset, query: before.slice(at + 1), absolute };
}

/* ── 浮层进出场（CSS 动画播完再卸载，样式见 motion.css） ───────────────── */

type OverlayPhase = "closed" | "entering" | "open" | "exiting";

function useOverlayPhase(isOpen: boolean, ref: RefObject<HTMLElement | null>) {
  const [phase, setPhase] = useState<OverlayPhase>(isOpen ? "entering" : "closed");
  if (isOpen && (phase === "closed" || phase === "exiting")) setPhase("entering");
  if (!isOpen && (phase === "entering" || phase === "open")) setPhase("exiting");
  useLayoutEffect(() => {
    if (phase !== "entering" && phase !== "exiting") return;
    const el = ref.current;
    const done = () => setPhase((p) => (p === phase ? (phase === "entering" ? "open" : "closed") : p));
    const animations = el?.getAnimations?.() ?? [];
    if (!el || animations.length === 0) {
      done();
      return;
    }
    let cancelled = false;
    Promise.all(animations.map((a) => a.finished))
      .then(() => !cancelled && done())
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [phase, ref]);
  return { isMounted: phase !== "closed", isEntering: phase === "entering", isExiting: phase === "exiting" };
}

/* ── 底部 @ 按钮 ───────────────────────────────────────────────────────── */

interface MentionContextValue {
  toggleMention: () => void;
  isOpen: boolean;
  listboxId: string;
  isDisabled: boolean;
  /** 有没有可引用的素材 */
  hasReferences: boolean;
}

const MentionTextAreaContext = createContext<MentionContextValue | null>(null);

export interface MentionButtonProps extends Omit<ButtonProps, "variant" | "size" | "isIconOnly" | "children" | "onPress"> {
  /** 尺寸：面板提示词框里 xs 28（默认），提示词弹窗里电脑端 sm 32、手机端 md 36。 */
  size?: "xs" | "sm" | "md";
  /** 无障碍名称，默认 "Mention"。 */
  "aria-label"?: string;
}

/**
 * 底部栏的 @ 按钮（Figma footerSlot 里的 AtLine，Button secondary xs 纯图标）。放在 MentionTextArea 的 `footer` 里：
 * 点击在光标处插入 @ 并打开素材菜单，菜单开着时再点一次关闭（Figma 注释「交互规则同理」）。点击不会把焦点从输入区移走。
 * 所选模型能放多张图时才放这个按钮；只能放 1 张的模型、首尾帧、视频转视频、数字人不放。
 * 还没有可引用的素材（`references` 为空）时不显示：点了也没有东西可选。
 */
export function MentionButton({ "aria-label": ariaLabel = "Mention", size = "xs", isDisabled, className, ...rest }: MentionButtonProps) {
  const ctx = useContext(MentionTextAreaContext);
  if (ctx && !ctx.hasReferences) return null;
  return (
    <Button
      {...rest}
      variant="secondary"
      size={size}
      isIconOnly
      className={cn("domo-prompt-action", className)}
      aria-label={ariaLabel}
      aria-haspopup="listbox"
      aria-expanded={ctx?.isOpen ?? false}
      aria-controls={ctx?.isOpen ? ctx.listboxId : undefined}
      isDisabled={isDisabled || ctx?.isDisabled}
      preventFocusOnPress
      data-domo-mention-trigger=""
      onPress={() => ctx?.toggleMention()}
    >
      <AtLineIcon />
    </Button>
  );
}

/* ── 主组件 ───────────────────────────────────────────────────────────── */

/**
 * 带 @ 素材引用的提示词输入框（全能参考 Omni Reference 等）。外观同 TextArea。
 *
 * @example
 * const ref = useRef<MentionTextAreaHandle>(null);
 * <MentionTextArea
 *   ref={ref}
 *   title="Prompt"
 *   height="fill"
 *   references={[{ id: "i1", type: "image", label: "Image1", thumbnail: url }]}
 *   value={prompt}
 *   onChange={setPrompt}
 *   footer={<MentionButton />}
 * />
 */
export function MentionTextArea({
  references = [],
  value: valueProp,
  defaultValue,
  onChange,
  placeholder,
  title,
  tip,
  isRequired,
  headerStart,
  headerEnd,
  footer,
  footerEnd,
  maxLength,
  counterFormatter,
  isResizable,
  height: initialHeight = DEFAULT_HEIGHT,
  isFilled,
  isDisabled = false,
  isInvalid,
  errorMessage,
  menuLabel = "References",
  autoFocus,
  onFocus,
  onBlur,
  id,
  className,
  ref,
  ...aria
}: MentionTextAreaProps) {
  const listboxId = useId();
  const errorId = useId();
  const inputRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const previewTargetRef = useRef<HTMLElement | null>(null);

  const referencesRef = useRef(references);
  referencesRef.current = references;
  const byLabel = useMemo(() => new Map(references.map((r) => [r.label, r])), [references]);

  // 粘贴外部纯文本时把其中的 `@<label>` 变成标签（TokenFieldValue 的 tokenize 钩子；打字时不自动转换）
  const tokenizeRef = useRef(false);
  /** 正在拖动的标签（包裹元素）；拖的不是标签时为 null。 */
  const dragTokenRef = useRef<Element | null>(null);
  const ValueClass = useMemo(
    () =>
      class MentionValue extends TokenFieldValue<string> {
        protected override tokenize(text: string): TokenFieldSegment<string>[] {
          if (!tokenizeRef.current) return super.tokenize(text);
          return parseMentionValue(
            text,
            referencesRef.current.map((r) => r.label),
          );
        }
        // 没有内容时没有行边界：库里直接取最后一段的文字，空输入框按 End 会报错
        override findLineBoundary(...args: Parameters<TokenFieldValue<string>["findLineBoundary"]>): Position | null {
          return this.segments.length === 0 ? null : super.findLineBoundary(...args);
        }
      },
    [],
  );

  const fromString = useCallback(
    (text: string) => {
      const segments = parseMentionValue(
        text,
        referencesRef.current.map((r) => r.label),
      );
      return new ValueClass(segments).withCaretPosition(endPosition(segments));
    },
    [ValueClass],
  );

  const [field, setField] = useState<TokenFieldValue<string>>(() => fromString(valueProp ?? defaultValue ?? ""));
  const fieldRef = useRef(field);
  const text = field.toString();

  /* ── 菜单状态 ── */
  const [trigger, setTrigger] = useState<Trigger | null>(null);
  const triggerRef = useRef<Trigger | null>(null);
  triggerRef.current = trigger;
  /** 当前高亮项：keyboard（方向键 / Home / End）时 Space 也能确认；auto 是筛选后默认高亮第一项。 */
  const [active, setActive] = useState<{ index: number; source: "keyboard" | "pointer" | "auto" } | null>(null);
  /** 被 Esc / 点外部关掉的 @（在值里的位置），同一个 @ 不再自动打开。 */
  const dismissedRef = useRef<number | null>(null);
  /** 菜单是不是 openMention（@ 按钮）打开的：再点按钮关闭时，把它插入的 @ 一并移除。 */
  const explicitRef = useRef(false);

  const items = useMemo(() => (trigger ? matchReferences(references, trigger.query) : []), [trigger, references]);
  const isMenuOpen = trigger != null && items.length > 0 && !isDisabled;
  const lastItemsRef = useRef(items);
  if (isMenuOpen) lastItemsRef.current = items;
  const menuItems = isMenuOpen ? items : lastItemsRef.current;
  const menuPhase = useOverlayPhase(isMenuOpen, menuRef);

  const closeMenu = useCallback((dismiss = true) => {
    const t = triggerRef.current;
    if (dismiss && t) dismissedRef.current = t.absolute;
    explicitRef.current = false;
    triggerRef.current = null;
    setTrigger(null);
    setActive(null);
  }, []);

  /** 根据光标位置更新菜单：内容变化时可以打开，只移动光标时只会关闭或更新筛选。 */
  const syncMenu = (next: TokenFieldValue<string>, contentChanged: boolean) => {
    const t = findTrigger(next);
    if (!t) {
      dismissedRef.current = null;
      if (triggerRef.current) closeMenu(false);
      return;
    }
    if (t.absolute === dismissedRef.current) return;
    const current = triggerRef.current;
    if (!current && !contentChanged) return;
    if (current && current.absolute !== t.absolute) {
      closeMenu(false);
      if (!contentChanged) return;
    }
    const matches = matchReferences(referencesRef.current, t.query);
    if (matches.length === 0) {
      if (current) closeMenu(false);
      return;
    }
    triggerRef.current = t;
    setTrigger(t);
    if (!current || current.query !== t.query) {
      setActive(t.query ? { index: 0, source: "auto" } : null);
    }
  };

  /** 提交新值：更新编辑器并（内容变化时）通知外部。 */
  const commit = (next: TokenFieldValue<string>) => {
    const prevText = fieldRef.current.toString();
    fieldRef.current = next;
    setField(next);
    const nextText = next.toString();
    if (nextText !== prevText) onChange?.(nextText);
  };

  const handleFieldChange = (next: TokenFieldValue<string>) => {
    const prev = fieldRef.current;
    const contentChanged = next.segments !== prev.segments;
    tokenizeRef.current = false;
    commit(next);
    syncMenu(next, contentChanged);
  };

  // 受控：外部传入的值与编辑器内容不同时，整段替换（保留撤销记录）
  useLayoutEffect(() => {
    if (valueProp === undefined || valueProp === fieldRef.current.toString()) return;
    const current = fieldRef.current;
    const segments = parseMentionValue(
      valueProp,
      referencesRef.current.map((r) => r.label),
    );
    const next = current.replaceRangeWithSegments({ index: 0, offset: 0 }, endPosition(current.segments), segments, false);
    fieldRef.current = next;
    setField(next);
    closeMenu(false);
  }, [valueProp, closeMenu]);

  /** 选中菜单项：把「@查询文字」换成标签，后面没有空白时补一个空格。 */
  const selectReference = (reference: MentionReference) => {
    const t = triggerRef.current;
    const current = fieldRef.current;
    const seg = t ? current.segments[t.index] : undefined;
    if (!t || !seg || seg.type !== "text") return;
    const after = seg.text.slice(t.caret);
    const needsSpace = !/^\s/.test(after);
    const token: TokenSegment<string> = { type: "token", text: `@${reference.label}`, value: reference.label };
    const insert: TokenFieldSegment<string>[] = needsSpace ? [token, { type: "text", text: " " }] : [token];
    let next = current.replaceRangeWithSegments({ index: t.index, offset: t.at }, { index: t.index, offset: t.caret }, insert, false);
    if (!needsSpace) {
      const caret = next.selectedRange.current;
      next = next.withCaretPosition({ index: caret.index, offset: 1 });
    }
    closeMenu(false);
    dismissedRef.current = null;
    commit(next);
  };

  /* ── 命令式方法 ── */

  const focusInput = () => {
    const el = inputRef.current;
    if (!el) return;
    if (document.activeElement !== el) {
      el.focus({ preventScroll: true });
      // 聚焦后浏览器会把光标放到开头：恢复成上次的位置
      setTokenFieldSelection(el, fieldRef.current.selectedRange);
    }
  };

  const openMention = () => {
    if (isDisabled) return false;
    focusInput();
    if (referencesRef.current.length === 0) return false;
    const current = fieldRef.current;
    const existing = findTrigger(current);
    if (existing && existing.query === "") {
      dismissedRef.current = null;
      explicitRef.current = true;
      triggerRef.current = existing;
      setTrigger(existing);
      setActive(null);
      return true;
    }
    const { start, end } = current.selectedRange;
    const prev = charBefore(current, start);
    const insert = prev && /[A-Za-z0-9@]/.test(prev) ? " @" : "@";
    const next = current.replaceRange(start, end, insert, false);
    commit(next);
    const t = findTrigger(next);
    if (t) {
      dismissedRef.current = null;
      explicitRef.current = true;
      triggerRef.current = t;
      setTrigger(t);
      setActive(null);
    }
    return true;
  };

  const toggleMention = () => {
    const t = triggerRef.current;
    if (!t) {
      openMention();
      return;
    }
    if (explicitRef.current && t.query === "") {
      // 撤掉按钮插入的 @（菜单还没用过）
      const current = fieldRef.current;
      closeMenu(false);
      commit(current.replaceRange({ index: t.index, offset: t.at }, { index: t.index, offset: t.caret }, "", false));
      return;
    }
    closeMenu();
  };

  const clear = () => {
    const current = fieldRef.current;
    closeMenu(false);
    commit(current.replaceRange({ index: 0, offset: 0 }, endPosition(current.segments), "", false));
  };

  useImperativeHandle(ref, () => ({
    focus: focusInput,
    openMention,
    closeMention: () => closeMenu(),
    toggleMention,
    clear,
    get element() {
      return inputRef.current;
    },
  }));

  /* ── 键盘（菜单打开时接管 ↑ ↓ Home End Enter Space Esc；输入法组字时不处理） ── */

  const onKeyDownCapture = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!isMenuOpen || e.nativeEvent.isComposing || e.keyCode === 229) return;
    const count = items.length;
    const take = () => {
      e.preventDefault();
      e.stopPropagation();
    };
    const plain = !e.altKey && !e.ctrlKey && !e.metaKey;
    switch (e.key) {
      case "ArrowDown":
        take();
        setActive((a) => ({ index: a == null ? 0 : Math.min(count - 1, a.index + 1), source: "keyboard" }));
        break;
      case "ArrowUp":
        take();
        setActive((a) => ({ index: a == null ? count - 1 : Math.max(0, a.index - 1), source: "keyboard" }));
        break;
      case "Home":
      case "PageUp":
        if (!plain) break;
        take();
        setActive({ index: 0, source: "keyboard" });
        break;
      case "End":
      case "PageDown":
        if (!plain) break;
        take();
        setActive({ index: count - 1, source: "keyboard" });
        break;
      case "Enter":
        if (active && items[active.index]) {
          take();
          selectReference(items[active.index]!);
        } else {
          closeMenu();
        }
        break;
      case " ": {
        if (!plain || e.shiftKey) break;
        // Space：方向键选中的项直接确认；否则只有查询文字正好是某个名称时才确认（如 @Image1 + 空格），其余照常输入空格
        const exact = trigger?.query ? items.find((r) => normalize(r.label) === normalize(trigger.query)) : undefined;
        const target = active?.source === "keyboard" ? items[active.index] : exact;
        if (target) {
          take();
          selectReference(target);
        }
        break;
      }
      case "Escape":
        take();
        closeMenu();
        break;
      case "Tab":
        closeMenu();
        break;
    }
  };

  // 高亮项始终在可视区域内（只滚动菜单自身，不带动页面）
  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!menu || active == null) return;
    const option = menu.querySelector<HTMLElement>(`[data-index="${active.index}"]`);
    if (!option) return;
    const top = option.offsetTop;
    const bottom = top + option.offsetHeight;
    const pad = 8;
    if (top - pad < menu.scrollTop) menu.scrollTop = Math.max(0, top - pad);
    else if (bottom + pad > menu.scrollTop + menu.clientHeight) menu.scrollTop = bottom + pad - menu.clientHeight;
  }, [active, menuPhase.isMounted]);

  /* ── 菜单定位：@ 所在行下方 1px、菜单项与 @ 左对齐；下方放不下时翻到上方；不超出视口 ── */

  const getTriggerRect = useCallback(() => {
    const el = inputRef.current;
    const t = triggerRef.current;
    if (!el || !t) return null;
    const range = tokenFieldPositionToDOMRange(el, { index: t.index, offset: t.at });
    const node = range.startContainer;
    if (node.nodeType === Node.TEXT_NODE && range.startOffset < (node.textContent?.length ?? 0)) range.setEnd(node, range.startOffset + 1);
    const rect = range.getClientRects()[0] ?? range.getBoundingClientRect();
    const lineHeight = Number.parseFloat(getComputedStyle(el).lineHeight) || rect.height;
    return new DOMRect(rect.left, rect.top + rect.height / 2 - lineHeight / 2, 0, lineHeight);
  }, []);

  const menuPosition = useOverlayPosition({
    targetRef: inputRef,
    overlayRef: menuRef,
    placement: "bottom start",
    offset: MENU_OFFSET,
    crossOffset: MENU_CROSS_OFFSET,
    shouldFlip: true,
    maxHeight: MENU_MAX_HEIGHT,
    isOpen: menuPhase.isMounted,
    getTargetRect: getTriggerRect,
  });
  const updateMenuPosition = menuPosition.updatePosition;

  useLayoutEffect(() => {
    if (isMenuOpen) updateMenuPosition();
  }, [isMenuOpen, trigger, items.length, updateMenuPosition]);

  // 页面或输入区滚动时跟着光标走；点菜单和输入区以外的地方关闭
  useEffect(() => {
    if (!isMenuOpen) return;
    const onScroll = (e: Event) => {
      if (!menuRef.current?.contains(e.target as Node)) updateMenuPosition();
    };
    const onPointerDown = (e: globalThis.PointerEvent) => {
      const target = e.target as Element | null;
      if (!target) return;
      if (menuRef.current?.contains(target) || inputRef.current?.contains(target)) return;
      const button = target.closest?.("[data-domo-mention-trigger]");
      if (button && inputRef.current?.closest(".domo-mention-textarea")?.contains(button)) return;
      closeMenu();
    };
    window.addEventListener("scroll", onScroll, true);
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => {
      window.removeEventListener("scroll", onScroll, true);
      document.removeEventListener("pointerdown", onPointerDown, true);
    };
  }, [isMenuOpen, updateMenuPosition, closeMenu]);

  /* ── 悬停预览 ── */

  const [hovered, setHovered] = useState<{ label: string; element: HTMLElement } | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const draggingRef = useRef(false);
  const clearHoverTimer = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = null;
  };
  const showPreview = (label: string, element: HTMLElement) => {
    clearHoverTimer();
    if (draggingRef.current) return;
    hoverTimer.current = setTimeout(() => setHovered({ label, element }), hovered ? 0 : PREVIEW_OPEN_DELAY);
  };
  const hidePreview = () => {
    clearHoverTimer();
    hoverTimer.current = setTimeout(() => setHovered(null), PREVIEW_CLOSE_DELAY);
  };
  useEffect(() => clearHoverTimer, []);
  // 滚动时收起预览（与 Tooltip 一致），避免预览停在旧位置
  useEffect(() => {
    if (!hovered) return;
    const onScroll = (e: Event) => {
      if (!previewRef.current?.contains(e.target as Node)) setHovered(null);
    };
    window.addEventListener("scroll", onScroll, true);
    return () => window.removeEventListener("scroll", onScroll, true);
  }, [hovered]);

  const previewReference = hovered ? byLabel.get(hovered.label) : undefined;
  const isPreviewOpen = previewReference != null;
  const lastPreviewRef = useRef(previewReference);
  if (previewReference) lastPreviewRef.current = previewReference;
  const previewPhase = useOverlayPhase(isPreviewOpen, previewRef);
  previewTargetRef.current = hovered?.element ?? previewTargetRef.current;
  const previewPosition = useOverlayPosition({
    targetRef: previewTargetRef,
    overlayRef: previewRef,
    placement: "top",
    offset: PREVIEW_OFFSET,
    shouldFlip: true,
    isOpen: previewPhase.isMounted,
  });

  /* ── 拖动标签：按下标签时先选中整个标签，交给 TokenField 按选区拖放（移动而不是复制） ── */

  const fieldWrapRef = useRef<HTMLDivElement>(null);
  /** 拖动中的插入位置指示线（相对输入区外层的坐标）。 */
  const [dropCaret, setDropCaret] = useState<{ left: number; top: number; height: number } | null>(null);

  const onDragStartCapture = (e: DragEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    clearHoverTimer();
    setHovered(null);
    const wrapper = (e.target as Element | null)?.closest?.("[data-react-aria-token]") ?? null;
    if (wrapper && inputRef.current?.contains(wrapper)) {
      // 选中整个标签：拖到别的输入框时浏览器按选区搬运（纯文本 @Label）
      const selection = window.getSelection();
      const range = document.createRange();
      range.setStartBefore(wrapper);
      range.setEndAfter(wrapper);
      selection?.removeAllRanges();
      selection?.addRange(range);
      dragTokenRef.current = wrapper;
      if (e.dataTransfer) e.dataTransfer.effectAllowed = "move";
    } else {
      dragTokenRef.current = null;
    }
  };

  /** 拖到哪里就在哪里画一条插入线（标签上按左右半边取前 / 后），与放下时的插入位置一致。 */
  const onDragOver = (e: DragEvent<HTMLDivElement>) => {
    const el = inputRef.current;
    const wrap = fieldWrapRef.current;
    if (!el || !wrap || isDisabled) return;
    if (dragTokenRef.current) {
      // 拖动标签时整个输入区（包括其他标签上方）都可以放下
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
    }
    const target = dropTargetFromPoint(el, e.clientX, e.clientY);
    if (!target || (target.rect.width === 0 && target.rect.height === 0)) {
      setDropCaret(null);
      return;
    }
    const base = wrap.getBoundingClientRect();
    const lineHeight = Number.parseFloat(getComputedStyle(el).lineHeight) || target.rect.height;
    const height = Math.min(lineHeight, DROP_CARET_HEIGHT);
    const { rect } = target;
    setDropCaret({ left: rect.left - base.left, top: rect.top + rect.height / 2 - height / 2 - base.top, height });
  };
  const onDragLeave = (e: DragEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDropCaret(null);
  };

  /**
   * 放下：拖的是本框里的标签时自己处理（捕获阶段拦下，TokenField 不再插入 / 删除），一次完成「移走 + 插入 + 整理空格」，撤销一步回到原样；
   * 从外部拖进来的文字交给 TokenField，其中的 @<label> 同粘贴一样变成标签。
   */
  const onDropCapture = (e: DragEvent<HTMLDivElement>) => {
    const source = dragTokenRef.current;
    dragTokenRef.current = null;
    draggingRef.current = false;
    setDropCaret(null);
    const el = inputRef.current;
    if (!source || !el || !el.contains(source)) {
      tokenizeRef.current = true;
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    const target = dropTargetFromPoint(el, e.clientX, e.clientY);
    if (!target) return;
    let from = 0;
    for (const c of Array.from(el.childNodes)) {
      if (c === source) break;
      from += atomCount(c);
    }
    const current = fieldRef.current;
    const moved = moveTokenAtom(toAtoms(current.segments), from, target.atom);
    if (!moved) return;
    const { segments, caret } = fromAtoms(moved.atoms, moved.caret);
    const next = current.replaceRangeWithSegments({ index: 0, offset: 0 }, endPosition(current.segments), segments, false).withCaretPosition(caret);
    el.focus({ preventScroll: true });
    commit(next);
  };
  const onDragEnd = () => {
    draggingRef.current = false;
    dragTokenRef.current = null;
    setDropCaret(null);
  };

  /* ── 粘贴：外部纯文本里的 @<label> 变成标签 ── */

  const onPaste = () => {
    tokenizeRef.current = true;
  };

  /* ── 外框（与 TextArea 相同） ── */

  const fill = initialHeight === "fill";
  const [height, setHeight] = useState(fill ? DEFAULT_HEIGHT : initialHeight);
  const drag = useRef<{ y: number; h: number } | null>(null);
  const hasTitle = title != null || isRequired || tip != null;
  const hasHeader = headerStart != null || headerEnd != null || hasTitle;
  const hasFooter = footer != null || footerEnd != null || maxLength != null || isResizable;

  const focusEnd = () => {
    const el = inputRef.current;
    if (!el || isDisabled) return;
    el.focus({ preventScroll: true });
    const next = fieldRef.current.withCaretPosition(endPosition(fieldRef.current.segments));
    fieldRef.current = next;
    setField(next);
    setTokenFieldSelection(el, next.selectedRange);
  };
  // 点击框内空白处（标题栏、底部栏之间）聚焦输入区，光标放到末尾
  const focusOnBlank = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      e.preventDefault();
      focusEnd();
    }
  };

  const onResizeStart = (e: PointerEvent<HTMLDivElement>) => {
    if (!isPrimaryPress(e)) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { y: e.clientY, h: height };
  };
  const onResizeMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    if (e.buttons === 0) return onResizeEnd(); // 没收到松开事件时不继续跟着鼠标
    const max = Math.max(MAX_HEIGHT, typeof initialHeight === "number" ? initialHeight : 0);
    setHeight(Math.min(max, Math.max(MIN_HEIGHT, drag.current.h + e.clientY - drag.current.y)));
  };
  const onResizeEnd = () => {
    drag.current = null;
  };

  const activeId = isMenuOpen && active ? `${listboxId}-${active.index}` : undefined;
  const inputContext = {
    id,
    "aria-activedescendant": activeId,
    "aria-controls": isMenuOpen ? listboxId : undefined,
    "aria-autocomplete": "list" as const,
    "aria-placeholder": placeholder,
    "aria-invalid": isInvalid || undefined,
    "aria-required": isRequired || undefined,
    "aria-describedby": [aria["aria-describedby"], isInvalid && errorMessage != null ? errorId : null].filter(Boolean).join(" ") || undefined,
  };

  const reduceMotion = useReducedMotion() ?? false;

  return (
    <MentionTextAreaContext.Provider value={{ toggleMention, isOpen: isMenuOpen, listboxId, isDisabled, hasReferences: references.length > 0 }}>
      <FieldInputContext.Provider value={inputContext}>
        <TokenField<TokenFieldValue<string>>
          value={field}
          onChange={handleFieldChange}
          allowsNewlines
          isDisabled={isDisabled}
          autoFocus={autoFocus}
          onFocus={onFocus}
          onBlur={() => {
            closeMenu();
            onBlur?.();
          }}
          aria-label={aria["aria-label"]}
          aria-labelledby={aria["aria-labelledby"]}
          data-invalid={isInvalid || undefined}
          className={cn("textfield domo-textarea domo-mention-textarea", fill && "domo-textarea--fill", className)}
        >
          <div
            className={cn("domo-textarea__box domo-textarea__box--default", isFilled && "domo-textarea__box--filled")}
            style={fill ? undefined : { height }}
            onMouseDown={focusOnBlank}
          >
            {hasHeader ? (
              <div className="domo-textarea__header" onMouseDown={focusOnBlank}>
                {headerStart ??
                  (hasTitle ? (
                    <div className="domo-textarea__title-group">
                      {title != null ? <Label className="domo-textarea__title">{title}</Label> : null}
                      {isRequired ? (
                        <span className="domo-textarea__required" aria-hidden>
                          *
                        </span>
                      ) : null}
                      {tip != null ? (
                        <span className="domo-textarea__tip" title={tip}>
                          <HelpFillIcon title={tip} />
                        </span>
                      ) : null}
                    </div>
                  ) : null)}
                {headerEnd != null ? <div className="domo-textarea__header-end">{headerEnd}</div> : null}
              </div>
            ) : null}
            <div
              ref={fieldWrapRef}
              className="domo-textarea__field"
              onKeyDownCapture={onKeyDownCapture}
              onDragStartCapture={onDragStartCapture}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDragEnd={onDragEnd}
              onDropCapture={onDropCapture}
              onPasteCapture={onPaste}
            >
              <TokenInput<TokenFieldValue<string>> ref={inputRef} className="domo-textarea__input domo-mention-textarea__input domo-scroll-area">
                {(segment) => {
                  const reference = segment.value != null ? byLabel.get(segment.value) : undefined;
                  const label = segment.value ?? segment.text.replace(/^@/, "");
                  return (
                    <Token
                      className="domo-mention-textarea__token"
                      data-type={reference?.type}
                      onPointerEnter={(e) => {
                        // 预览以看得见的标签（Shot，20 高）定位，而不是外层行内 span
                        const chip = e.currentTarget.querySelector<HTMLElement>(".domo-mention-textarea__chip") ?? e.currentTarget;
                        if (e.pointerType === "mouse" && reference) showPreview(label, chip);
                      }}
                      onPointerLeave={(e) => {
                        if (e.pointerType === "mouse") hidePreview();
                      }}
                    >
                      <Shot
                        className="domo-mention-textarea__chip"
                        type={reference?.type}
                        thumbnail={reference?.thumbnail}
                        src={reference?.src}
                        isDisabled={!reference}
                      >
                        {label}
                      </Shot>
                    </Token>
                  );
                }}
              </TokenInput>
              {text === "" && placeholder ? (
                <span className="domo-mention-textarea__placeholder" aria-hidden>
                  {placeholder}
                </span>
              ) : null}
              {dropCaret ? <span className="domo-mention-textarea__drop-caret" aria-hidden style={dropCaret} /> : null}
              <ScrollThumb scrollerRef={inputRef} className="domo-textarea__scroll-thumb" />
            </div>
            {hasFooter ? (
              <div
                className={`domo-textarea__footer${footer == null && footerEnd == null && maxLength == null ? " domo-textarea__footer--compact" : ""}`}
                onMouseDown={focusOnBlank}
              >
                {footer}
                <TextAreaCounter length={text.length} maxLength={maxLength} formatter={counterFormatter} />
                {footerEnd}
                {isResizable && !fill ? (
                  <div
                    className="domo-textarea__resizer"
                    aria-hidden
                    onPointerDown={onResizeStart}
                    onPointerMove={onResizeMove}
                    onPointerUp={onResizeEnd}
                    onPointerCancel={onResizeEnd}
                  >
                    <ResizerLineIcon />
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
          {isInvalid && errorMessage != null ? (
            <div id={errorId} className="domo-textarea__error">
              {errorMessage}
            </div>
          ) : null}
        </TokenField>
      </FieldInputContext.Provider>

      {menuPhase.isMounted ? (
        <Overlay disableFocusManagement>
          <div
            ref={menuRef}
            {...menuPosition.overlayProps}
            style={{
              ...menuPosition.overlayProps.style,
              ["--trigger-anchor-point" as string]: menuPosition.triggerAnchorPoint
                ? `${menuPosition.triggerAnchorPoint.x}px ${menuPosition.triggerAnchorPoint.y}px`
                : undefined,
            }}
            className="dropdown__popover domo-dropdown__popover domo-mention-textarea__menu"
            // 在弹窗（PromptModal）里打开时：不被弹窗设成 inert，点它也不算点弹窗外面
            data-react-aria-top-layer="true"
            data-placement={menuPosition.placement ?? undefined}
            data-entering={menuPhase.isEntering || undefined}
            data-exiting={menuPhase.isExiting || undefined}
            // 点菜单（含滚动条）不让输入区失焦
            onMouseDown={(e) => e.preventDefault()}
          >
            <div id={listboxId} role="listbox" aria-label={menuLabel} className="dropdown__menu domo-dropdown__menu">
              {menuItems.map((reference, index) => (
                <MentionOption
                  key={reference.id}
                  id={`${listboxId}-${index}`}
                  index={index}
                  reference={reference}
                  isActive={active?.index === index}
                  onHover={() => setActive((a) => (a?.index === index ? a : { index, source: "pointer" }))}
                  onSelect={() => selectReference(reference)}
                />
              ))}
            </div>
          </div>
        </Overlay>
      ) : null}

      {previewPhase.isMounted && lastPreviewRef.current ? (
        <Overlay disableFocusManagement>
          <div
            ref={previewRef}
            {...previewPosition.overlayProps}
            style={{
              ...previewPosition.overlayProps.style,
              ["--trigger-anchor-point" as string]: previewPosition.triggerAnchorPoint
                ? `${previewPosition.triggerAnchorPoint.x}px ${previewPosition.triggerAnchorPoint.y}px`
                : undefined,
            }}
            className="domo-mention-preview"
            data-react-aria-top-layer="true"
            data-type={lastPreviewRef.current.type}
            data-placement={previewPosition.placement ?? undefined}
            data-entering={previewPhase.isEntering || undefined}
            data-exiting={previewPhase.isExiting || undefined}
            onPointerEnter={clearHoverTimer}
            onPointerLeave={hidePreview}
          >
            <MentionPreview reference={lastPreviewRef.current} reduceMotion={reduceMotion} />
          </div>
        </Overlay>
      ) : null}
    </MentionTextAreaContext.Provider>
  );
}

/* ── 菜单项（DS DropdownItem media=thumbnail，Figma 实例内边距 8、缩略图 38） ── */

function MentionOption({
  id,
  index,
  reference,
  isActive,
  onHover,
  onSelect,
}: {
  id: string;
  index: number;
  reference: MentionReference;
  isActive: boolean;
  onHover: () => void;
  onSelect: () => void;
}) {
  const thumbnail = reference.thumbnail ?? (reference.type === "image" ? reference.src : undefined);
  return (
    <div
      id={id}
      role="option"
      aria-selected={isActive}
      data-index={index}
      data-focused={isActive || undefined}
      className="menu-item domo-dropdown__item domo-mention-textarea__option"
      onPointerMove={(e) => {
        // 菜单出现在静止的指针下方时浏览器会补发一次 pointermove（位移为 0），不算悬停
        if (e.movementX !== 0 || e.movementY !== 0) onHover();
      }}
      onPointerDown={(e) => e.preventDefault()}
      onClick={onSelect}
    >
      <span className="domo-dropdown__left">
        {reference.type === "audio" ? (
          <span className="domo-dropdown__thumbnail domo-dropdown__thumbnail--logo" aria-hidden>
            <TextToSpeechFillIcon size={22} />
          </span>
        ) : thumbnail ? (
          <img className="domo-dropdown__thumbnail" src={thumbnail} alt="" draggable={false} />
        ) : reference.type === "video" && reference.src ? (
          <video className="domo-dropdown__thumbnail" src={videoFrameSrc(reference.src)} muted playsInline preload="metadata" aria-hidden />
        ) : (
          <span className="domo-dropdown__thumbnail domo-dropdown__thumbnail--logo" aria-hidden />
        )}
        <span className="domo-dropdown__text">
          <span className="domo-dropdown__title-row">
            <span className="domo-dropdown__title" data-slot="label">
              {reference.label}
            </span>
          </span>
        </span>
      </span>
    </div>
  );
}

/* ── 悬停预览（Figma Hover浮窗预览组件 #12428:178302） ── */

function MentionPreview({ reference, reduceMotion }: { reference: MentionReference; reduceMotion: boolean }) {
  if (reference.type === "audio") return <AudioPreview reference={reference} />;
  if (reference.type === "video") return <VideoPreview reference={reference} reduceMotion={reduceMotion} />;
  const src = reference.src ?? reference.thumbnail;
  return <div className="domo-mention-preview__media">{src ? <img src={src} alt={reference.label} draggable={false} /> : null}</div>;
}

/** 视频：160 正方形封面，悬停自动循环播放（静音），右下角时长按剩余时间倒计时。减少动态效果时不自动播放。 */
function VideoPreview({ reference, reduceMotion }: { reference: MentionReference; reduceMotion: boolean }) {
  const [remaining, setRemaining] = useState(reference.duration ?? 0);
  const playable = reference.src != null && !reduceMotion;
  return (
    <div className="domo-mention-preview__media">
      {playable ? (
        <video
          src={reference.src}
          poster={reference.thumbnail}
          muted
          loop
          autoPlay
          playsInline
          aria-label={reference.label}
          onLoadedMetadata={(e) => {
            if (Number.isFinite(e.currentTarget.duration)) setRemaining(e.currentTarget.duration);
          }}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (Number.isFinite(v.duration)) setRemaining(Math.max(0, v.duration - v.currentTime));
          }}
        />
      ) : reference.thumbnail ? (
        <img src={reference.thumbnail} alt={reference.label} draggable={false} />
      ) : null}
      {remaining > 0 ? <span className="domo-mention-preview__time">{formatUploadTime(Math.ceil(remaining))}</span> : null}
    </div>
  );
}

function audioBars(peaks: number[] | undefined, count: number): number[] {
  if (!peaks?.length) return FIGMA_AUDIO_BARS;
  const top = Math.max(...peaks.map((p) => Math.abs(p)), 0) || 1;
  return Array.from({ length: count }, (_, i) => {
    const start = Math.floor((i * peaks.length) / count);
    const end = Math.max(start + 1, Math.floor(((i + 1) * peaks.length) / count));
    let max = 0;
    for (let j = start; j < end && j < peaks.length; j++) max = Math.max(max, Math.abs(peaks[j]!));
    return Math.round(AUDIO_BAR_MIN + (max / top) * (AUDIO_BAR_MAX - AUDIO_BAR_MIN));
  });
}

/** 音频：272 × 52 卡片 = 播放 / 暂停（Button secondary xs）+ 34 根波形（已播放 foreground、未播放 surface/tertiary、1px 播放线）+「当前/总时长」（Code/10-400）。 */
function AudioPreview({ reference }: { reference: MentionReference }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [metaDuration, setMetaDuration] = useState(0);
  const duration = reference.duration ?? metaDuration;
  const bars = useMemo(() => audioBars(reference.waveform, FIGMA_AUDIO_BARS.length), [reference.waveform]);
  const progress = duration > 0 ? Math.min(1, time / duration) : 0;
  const head = Math.round(progress * bars.length);
  const toggle = () => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().catch(() => setPlaying(false));
    else a.pause();
  };
  return (
    <div className="domo-mention-preview__audio">
      {reference.src ? (
        <audio
          ref={audioRef}
          src={reference.src}
          preload="metadata"
          onPlay={(e) => {
            claimPlayback(e.currentTarget);
            setPlaying(true);
          }}
          onPause={() => setPlaying(false)}
          onEnded={() => setPlaying(false)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            if (Number.isFinite(e.currentTarget.duration)) setMetaDuration(e.currentTarget.duration);
          }}
        />
      ) : null}
      <Button variant="secondary" size="xs" isIconOnly aria-label={playing ? "Pause" : "Play"} isDisabled={!reference.src} onPress={toggle}>
        {playing ? <PauseFillIcon /> : <PlayFillIcon />}
      </Button>
      <div className="domo-mention-preview__audio-body">
        <div className="domo-mention-preview__wave" aria-hidden>
          {bars.map((h, i) => (
            <span key={i} className="contents">
              {i === head ? <span className="domo-mention-preview__head" /> : null}
              <span className="domo-mention-preview__bar" data-played={i < head || undefined} style={{ height: h }} />
            </span>
          ))}
          {head >= bars.length ? <span className="domo-mention-preview__head" /> : null}
        </div>
        <span className="domo-mention-preview__clock">
          <span className="text-foreground">{formatUploadTime(time)}/</span>
          <span className="text-foreground-muted">{formatUploadTime(duration)}</span>
        </span>
      </div>
    </div>
  );
}
