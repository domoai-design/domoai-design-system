"use client";

import { motionSpring, motionTween } from "@domoai/tokens";
import { AnimatePresence, MotionConfig, Reorder, motion, useDragControls } from "motion/react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ClipboardEventHandler,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { isPrimaryPress } from "../../lib/scroll-thumb.tsx";
import type { UploadFile, UploadFileType } from "./upload.tsx";

/**
 * 多素材网格的格子（Figma Upload「已上传」注释 #1545:2464）：
 * - 增删素材：新格子淡入放大、删掉的淡出，其余格子用 smooth 弹簧补位。
 * - 拖动换顺序：鼠标按住格子移动 4px 就开始拖，手指长按 300ms 拿起；其他格子让位，序号跟着新顺序变，
 *   松手才改 files，按 Esc 放回原位。拖到滚动区边缘时自动滚动。
 * - 键盘：Tab 到格子，空格拿起 / 放下，方向键移动，Esc 放回。
 * 排序用 Motion 的 Reorder（axis="xy"）；添加格不参与，始终在最后。
 */
const ITEM_MOTION = {
  layout: true,
  initial: { opacity: 0, scale: 0.9 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.9, transition: motionTween("fast", "exit") },
  transition: motionSpring("smooth"),
} as const;

/** 拿起时放大一点，和其他格子分出层次 */
const LIFTED = { scale: 1.04, transition: motionSpring("snappy") };
/** 松手后落回格子的弹簧（Motion 的拖动回弹单独传参数） */
const { stiffness: bounceStiffness, damping: bounceDamping } = motionSpring("snappy");
const DROP = { bounceStiffness, bounceDamping };

/** 鼠标移动超过这么多才算拖动 */
const MOUSE_THRESHOLD = 4;
/** 手指长按多久拿起；拿起前移动超过这么多算滚动 */
const LONG_PRESS = 300;
const TOUCH_SLOP = 8;
/** 这些地方按住不拖格子：格子上的按钮、音频波形 */
const CONTROLS = ".domo-upload__action, [data-tile-control]";

/** 按 id 顺序排文件；顺序里没有的（拖动时新加的）排在最后。 */
function sortByIds(files: UploadFile[], ids: string[]) {
  const byId = new Map(files.map((f) => [f.id, f]));
  const sorted = ids.flatMap((id) => byId.get(id) ?? []);
  return [...sorted, ...files.filter((f) => !ids.includes(f.id))];
}

export interface UploadGridProps {
  files: UploadFile[];
  /** 换了顺序（松手时调用一次；键盘每移一格调用一次）。 */
  onReorder: (files: UploadFile[]) => void;
  /** 拖动范围：格子不会拖出这个元素。 */
  boundsRef: RefObject<HTMLElement | null>;
  isDisabled?: boolean;
  /** 素材名称（"Image"），读屏用。 */
  typeName: Record<UploadFileType, string>;
  /** 画一个格子。n 是按当前顺序（含拖动中）算的同类型序号；`onTap` 过滤掉拖动后的点击。 */
  renderTile: (file: UploadFile, n: number, onTap: (handler: () => void) => () => void) => ReactNode;
  /** 添加格；到上限时不传。 */
  addTile?: ReactNode;
  onPaste?: ClipboardEventHandler<HTMLElement>;
}

/** @internal 多素材网格的内容（网格容器由 Upload 的 DropZone 提供）。 */
export function UploadGrid({ files, onReorder, boundsRef, isDisabled, typeName, renderTile, addTile, onPaste }: UploadGridProps) {
  /** 拖动中的临时顺序；松手后写回 files */
  const [order, setOrderState] = useState<string[] | null>(null);
  const orderRef = useRef<string[] | null>(null);
  const setOrder = (next: string[] | null) => {
    orderRef.current = next;
    setOrderState(next);
  };
  const [draggingId, setDraggingId] = useState<string | null>(null);
  /** 刚拖完：松手带出来的点击不算点格子 */
  const dragged = useRef(false);
  const [status, setStatus] = useState("");

  const filesRef = useRef(files);
  filesRef.current = files;
  const shown = order ? sortByIds(files, order) : files;
  const ids = shown.map((f) => f.id);
  const isSortable = files.length > 1 && !isDisabled;

  const counters: Record<UploadFileType, number> = { image: 0, video: 0, audio: 0 };
  const tiles = shown.map((f) => ({ file: f, n: ++counters[f.type] }));

  const handleReorder = (next: string[], moved: string) => {
    if (draggingId != null) return setOrder(next);
    // 键盘：每移一格就生效，并读出新位置
    const sorted = sortByIds(filesRef.current, next);
    onReorder(sorted);
    const file = sorted.find((f) => f.id === moved);
    if (file) {
      const n = sorted.filter((f) => f.type === file.type).indexOf(file) + 1;
      setStatus(`${typeName[file.type]} ${n}, ${sorted.indexOf(file) + 1} / ${sorted.length}`);
    }
  };
  const handleDragStart = (id: string) => {
    dragged.current = true;
    setDraggingId(id);
  };
  const handleDragEnd = () => {
    const next = orderRef.current;
    setOrder(null);
    setDraggingId(null);
    // 点击事件在松手之后才来，晚一点再放开
    setTimeout(() => (dragged.current = false), 100);
    if (next && next.some((id, i) => id !== filesRef.current[i]?.id)) onReorder(sortByIds(filesRef.current, next));
  };
  const onTap = (handler: () => void) => () => {
    if (!dragged.current) handler();
  };

  return (
    <MotionConfig reducedMotion="user">
      {/* DropZone 本身不接受 onPaste；用 display: contents 的容器接住从内部按钮冒泡上来的粘贴事件 */}
      <Reorder.Group as="div" axis="xy" role="list" values={ids} onReorder={handleReorder} className="contents" onPaste={onPaste}>
        <AnimatePresence initial={false} mode="popLayout">
          {tiles.map(({ file, n }) => (
            <SortableTile
              key={file.id}
              id={file.id}
              label={`${typeName[file.type]} ${n}`}
              isSortable={isSortable}
              isDragging={draggingId === file.id}
              boundsRef={boundsRef}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onCancel={() => setOrder(null)}
            >
              {renderTile(file, n, onTap)}
            </SortableTile>
          ))}
          {addTile ? (
            <motion.div key="__add" {...ITEM_MOTION} className="min-w-0">
              {addTile}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </Reorder.Group>
      <span className="sr-only" aria-live="polite">
        {status}
      </span>
    </MotionConfig>
  );
}

function SortableTile({
  ref,
  id,
  label,
  isSortable,
  isDragging,
  boundsRef,
  onDragStart,
  onDragEnd,
  onCancel,
  children,
}: {
  /** AnimatePresence popLayout 会传 ref，用来量退场格子的位置 */
  ref?: Ref<HTMLDivElement>;
  id: string;
  label: string;
  isSortable: boolean;
  isDragging: boolean;
  boundsRef: RefObject<HTMLElement | null>;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
  onCancel: () => void;
  children: ReactNode;
}) {
  const controls = useDragControls();
  /** 手指已经拿起格子：不让页面跟着滚 */
  const lifted = useRef(false);
  const stopPress = useRef<(() => void) | null>(null);

  const setRef = useCallback(
    (el: HTMLDivElement | null) => {
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
      if (!el) return;
      // iOS 只认按下之前就挂好的非被动监听，不能等拿起后再加
      const onTouchMove = (e: TouchEvent) => {
        if (lifted.current && e.cancelable) e.preventDefault();
      };
      el.addEventListener("touchmove", onTouchMove, { passive: false });
      return () => {
        el.removeEventListener("touchmove", onTouchMove);
        if (typeof ref === "function") ref(null);
        else if (ref) ref.current = null;
      };
    },
    [ref],
  );
  useEffect(() => () => stopPress.current?.(), []);

  // Esc 放回原位；拦下来，不让外层弹窗 / 抽屉跟着关掉
  const cancel = useRef(onCancel);
  cancel.current = onCancel;
  useEffect(() => {
    if (!isDragging) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      cancel.current();
      controls.stop();
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [isDragging, controls]);

  // 捕获阶段：手机端整格是一个预览按钮，会拦住冒泡的 pointerdown
  const onPointerDownCapture = (e: ReactPointerEvent<HTMLElement>) => {
    if (!isSortable || !e.isPrimary || !isPrimaryPress(e) || (e.target as Element).closest(CONTROLS)) return;
    if (e.pointerType !== "touch") {
      controls.start(e, { distanceThreshold: MOUSE_THRESHOLD });
      return;
    }
    const { nativeEvent, clientX, clientY } = e;
    const timer = setTimeout(() => {
      lifted.current = true;
      controls.start(nativeEvent, { immediate: true });
    }, LONG_PRESS);
    const onMove = (m: PointerEvent) => {
      if (!lifted.current && Math.hypot(m.clientX - clientX, m.clientY - clientY) > TOUCH_SLOP) stop();
    };
    const stop = () => {
      clearTimeout(timer);
      lifted.current = false;
      stopPress.current = null;
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerup", stop, true);
      window.removeEventListener("pointercancel", stop, true);
    };
    stopPress.current?.();
    stopPress.current = stop;
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerup", stop, true);
    window.addEventListener("pointercancel", stop, true);
  };

  return (
    <Reorder.Item
      ref={setRef}
      as="div"
      role="listitem"
      value={id}
      aria-label={label}
      aria-roledescription={isSortable ? "sortable" : undefined}
      // 只有 1 个素材时不能排序，不占 Tab 位
      {...(isSortable ? undefined : { tabIndex: undefined })}
      {...ITEM_MOTION}
      drag={isSortable}
      dragListener={false}
      dragControls={controls}
      dragConstraints={boundsRef}
      dragElastic={0}
      dragMomentum={false}
      dragTransition={DROP}
      whileDrag={LIFTED}
      onDragStart={() => onDragStart(id)}
      onDragEnd={onDragEnd}
      onPointerDownCapture={onPointerDownCapture}
      // 安卓长按会弹系统菜单
      onContextMenu={(e) => {
        if (lifted.current) e.preventDefault();
      }}
      className="domo-upload__item min-w-0 rounded-xl outline-none focus-visible:focus-ring"
      data-sortable={isSortable || undefined}
      data-dragging={isDragging || undefined}
    >
      {children}
    </Reorder.Item>
  );
}
