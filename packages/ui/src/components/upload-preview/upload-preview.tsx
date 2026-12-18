"use client";

import { ChangeLineIcon, CloseLineIcon, ReeditLineIcon, TextToSpeechFillIcon, TrashLineIcon } from "@domoai/icons";
import { motionSpring } from "@domoai/tokens";
import { Modal as HeroModal } from "@heroui/react";
import { animate, motion, useMotionValue, useReducedMotion, type MotionValue } from "motion/react";
import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from "react";
import { UNSAFE_PortalProvider } from "react-aria/PortalProvider";
import { FileTrigger } from "react-aria-components";
import { AudioPlayer } from "../audio-player/audio-player.tsx";
import { Button } from "../button/button.tsx";
import { WaveformPlayer } from "../waveform-player/waveform-player.tsx";
import { ACCEPT_BY_TYPE, createUploadFile, type UploadFile } from "../upload/upload.tsx";
import { formatUploadTime } from "../upload/upload-media.tsx";

/**
 * UploadPreview — Figma: Upload 页 / UploadPreview 组件集 #16005:40373（media image / video / audio；注释「手机端素材预览」在 #16005:40227）。
 * 手机端点已上传的素材格（× 以外的位置）打开的全屏预览：
 * - 右上角浮着 ×（无顶栏），点 × 或下滑关闭；Esc 也能关闭。
 * - 图片、视频在四周留 12 的区域里按原比例完整显示（radius lg）。图片可双指缩放、双击放大（最大 3 倍），再双击还原；
 *   放大后单指拖动查看，放大时下滑不关闭。视频和音频不缩放。
 * - 视频下方是播放条（AudioPlayer 带音量、全屏按钮）。音频中间是文件名和时长，下方默认是 WaveformPlayer（播放 file.url），可用 `audioPlayer` 替换。
 * - 底部操作栏：Replace（打开系统文件选择，换好后关闭预览）、Edit 等宽，Delete 在最右（危险色纯图标，删除后关闭预览）；音频没有 Edit。
 *
 * 包装 HeroUI `Modal`（全屏 Container）：焦点锁定、Esc、进出场 CSS 动画（motion.css 的 Modal 规则）都沿用 HeroUI / React Aria。
 * 下滑跟手与回弹、缩放用 Motion（预设 snappy 弹簧）。
 */

export interface UploadPreviewProps {
  /** 是否打开（受控）。 */
  isOpen?: boolean;
  /** 初始是否打开（非受控）。 */
  defaultOpen?: boolean;
  /** 打开状态变化（×、下滑、Esc、替换、删除后都会触发 `false`）。 */
  onOpenChange?: (isOpen: boolean) => void;
  /**
   * 预览的素材，`type` 对应 Figma `media`（image / video / audio）。图片 / 视频用 `url`（视频可带 `poster`），
   * 音频显示 `name` 和 `duration`（不传时读取元数据）。关闭时可以清空：退场动画期间仍显示上一个素材。
   */
  file?: UploadFile | null;
  /** Replace 允许的文件类型，默认按素材类型（如 `["image/*"]`）。 */
  accept?: string[];
  /**
   * 点 Replace 选好文件后回调（新文件已包装成 UploadFile，带 blob 预览地址和原始 File），随后关闭预览。传入才显示 Replace。
   * 通常写成 `setFiles(fs => fs.map(f => f.id === prev.id ? next : f))`；新 blob URL 由使用方负责释放。
   */
  onReplace?: (next: UploadFile, prev: UploadFile) => void;
  /** 点 Edit（同 web 的编辑）。传入才显示；音频没有 Edit。不会自动关闭预览。 */
  onEdit?: (file: UploadFile) => void;
  /** 点 Delete 删除素材，随后关闭预览。传入才显示。 */
  onDelete?: (file: UploadFile) => void;
  /** 音频的播放条（Figma WaveformPlayer，351×44），放在中间信息下方。不传时默认用 `<WaveformPlayer src={file.url} duration={file.duration} />`。 */
  audioPlayer?: ReactNode;
  /** Replace 按钮文字，默认 "Replace"。 */
  replaceLabel?: string;
  /** Edit 按钮文字，默认 "Edit"。 */
  editLabel?: string;
  /** Delete 按钮的读屏文字，默认 "Delete"。 */
  deleteLabel?: string;
  /** 关闭按钮的读屏文字，默认 "Close"。 */
  closeLabel?: string;
  /** 浮层渲染到的容器，默认 document.body。 */
  portalContainer?: HTMLElement | null;
  /** 对话框名称，默认用文件名（没有时为 "Preview"）。 */
  "aria-label"?: string;
}

/** 双指 / 双击缩放的上限（Figma 注释：最大 3 倍）。 */
const MAX_SCALE = 3;
/** 双击放大到的倍数（不超过 MAX_SCALE；再双击还原）。 */
const DOUBLE_TAP_SCALE = 2;
const DOUBLE_TAP_MS = 300;
const DOUBLE_TAP_SLOP = 30;
const TAP_MS = 300;
/** 手指移动超过这个距离才算拖动（px）。 */
const DRAG_SLOP = 8;
/** 下滑超过这个距离（px）或松手速度超过 CLOSE_VELOCITY（px/ms）时关闭。 */
const CLOSE_DISTANCE = 120;
const CLOSE_VELOCITY = 0.5;

type Point = { x: number; y: number };
type Gesture =
  | { kind: "idle" }
  | { kind: "ignored" }
  | { kind: "pending"; start: Point; t: number }
  | { kind: "swipe"; start: Point; last: Point; lastT: number; v: number }
  | { kind: "pan"; start: Point; tx: number; ty: number }
  | { kind: "pinch"; d0: number; s0: number; m0: Point; tx: number; ty: number };

const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const mid = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

interface StageProps {
  ref: RefObject<HTMLDivElement | null>;
  onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerUp: (e: ReactPointerEvent<HTMLDivElement>) => void;
  onPointerCancel: (e: ReactPointerEvent<HTMLDivElement>) => void;
}

function enterFullscreen(video: HTMLVideoElement | null) {
  if (!video) return;
  const v = video as HTMLVideoElement & { webkitEnterFullscreen?: () => void };
  if (typeof v.requestFullscreen === "function") void v.requestFullscreen().catch(() => v.webkitEnterFullscreen?.());
  else v.webkitEnterFullscreen?.();
}

/** 视频：按原比例完整显示，下方 AudioPlayer 播放条（Figma Controls：上下 8，带音量、全屏）。 */
function VideoPreview({ file, stage }: { file: UploadFile; stage: StageProps }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(file.duration ?? 0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-3">
      <div {...stage} className="relative min-h-0 flex-1 touch-none select-none">
        <div className="absolute inset-0 flex items-center justify-center">
          <video
            ref={videoRef}
            src={file.url || undefined}
            poster={file.poster}
            playsInline
            preload="metadata"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => {
              if (Number.isFinite(e.currentTarget.duration)) setDuration(e.currentTarget.duration);
            }}
            className="block max-h-full max-w-full rounded-lg object-contain"
          />
        </div>
      </div>
      <div className="py-2">
        <AudioPlayer
          aria-label="Video player"
          isPlaying={playing}
          onPlayingChange={(next) => {
            const v = videoRef.current;
            if (!v) return;
            if (next) void v.play().catch(() => setPlaying(false));
            else v.pause();
          }}
          currentTime={time}
          onTimeChange={(t) => {
            setTime(t);
            if (videoRef.current) videoRef.current.currentTime = t;
          }}
          duration={duration}
          showVolume
          isMuted={muted}
          onMutedChange={(m) => {
            setMuted(m);
            if (videoRef.current) videoRef.current.muted = m;
          }}
          volume={volume}
          onVolumeChange={(n) => {
            setVolume(n);
            if (videoRef.current) videoRef.current.volume = n;
          }}
          onFullscreenChange={() => enterFullscreen(videoRef.current)}
        />
      </div>
    </div>
  );
}

/** 音频：中间 120 的封面（TextToSpeech 图标）+ 文件名、时长，下方播放条插槽。 */
function AudioPreview({ file, stage, player }: { file: UploadFile; stage: StageProps; player?: ReactNode }) {
  const [metaDuration, setMetaDuration] = useState(0);
  const duration = file.duration ?? metaDuration;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-3">
      <div {...stage} className="flex min-h-0 flex-1 touch-none select-none items-center justify-center">
        {file.url && file.duration == null ? (
          <audio
            src={file.url}
            preload="metadata"
            hidden
            onLoadedMetadata={(e) => setMetaDuration(e.currentTarget.duration)}
          />
        ) : null}
        <div className="flex max-w-full flex-col items-center gap-3">
          {/* Figma Cover：120、radius 2xl、surface/default 底、1px border/tertiary 内描边 */}
          <div className="flex size-30 items-center justify-center rounded-2xl border border-border-tertiary bg-surface">
            <TextToSpeechFillIcon size={48} className="text-foreground-tertiary" />
          </div>
          <div className="flex max-w-full flex-col items-center gap-1">
            {file.name ? <span className="max-w-full truncate typo-body-16-500 text-foreground">{file.name}</span> : null}
            <span className="typo-body-14-400 text-foreground-tertiary">{formatUploadTime(duration)}</span>
          </div>
        </div>
      </div>
      {player ?? <WaveformPlayer src={file.url} duration={file.duration} />}
    </div>
  );
}

function PreviewContent({
  file,
  close,
  accept,
  onReplace,
  onEdit,
  onDelete,
  audioPlayer,
  replaceLabel,
  editLabel,
  deleteLabel,
  closeLabel,
}: Required<Pick<UploadPreviewProps, "replaceLabel" | "editLabel" | "deleteLabel" | "closeLabel">> &
  Pick<UploadPreviewProps, "accept" | "onReplace" | "onEdit" | "onDelete" | "audioPlayer"> & {
    file: UploadFile;
    close: () => void;
  }) {
  const reduceMotion = useReducedMotion();
  const dragY = useMotionValue(0);
  const scale = useMotionValue(1);
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture>({ kind: "idle" });
  const lastTap = useRef<{ t: number; p: Point } | null>(null);
  const zoomable = file.type === "image";

  const to = (mv: MotionValue<number>, v: number) => {
    if (reduceMotion) mv.set(v);
    else animate(mv, v, motionSpring("snappy"));
  };
  const zoomed = () => scale.get() > 1.01;
  /** 相对舞台中心的坐标（图片在舞台里居中，缩放原点是图片中心）。 */
  const rel = (p: Point) => {
    const r = stageRef.current?.getBoundingClientRect();
    return r ? { x: p.x - (r.left + r.width / 2), y: p.y - (r.top + r.height / 2) } : { x: 0, y: 0 };
  };
  /** 放大后拖动的范围：图片边缘不离开舞台边缘；某一边比舞台小时那一边保持居中。 */
  const clamp = (s: number, x: number, y: number) => {
    const stage = stageRef.current;
    const img = imgRef.current;
    if (!stage || !img) return { x: 0, y: 0 };
    const mx = Math.max(0, (img.offsetWidth * s - stage.clientWidth) / 2);
    const my = Math.max(0, (img.offsetHeight * s - stage.clientHeight) / 2);
    return { x: Math.min(mx, Math.max(-mx, x)), y: Math.min(my, Math.max(-my, y)) };
  };
  const zoomTo = (s: number, x: number, y: number) => {
    const c = clamp(s, x, y);
    to(scale, s);
    to(tx, c.x);
    to(ty, c.y);
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = { x: e.clientX, y: e.clientY };
    pointers.current.set(e.pointerId, p);
    if (pointers.current.size === 1) {
      gesture.current = { kind: "pending", start: p, t: e.timeStamp };
    } else if (pointers.current.size === 2 && zoomable) {
      // 第二根手指落下：取消下滑，开始双指缩放
      if (gesture.current.kind === "swipe") to(dragY, 0);
      scale.stop();
      tx.stop();
      ty.stop();
      const [a, b] = [...pointers.current.values()] as [Point, Point];
      gesture.current = { kind: "pinch", d0: Math.max(1, dist(a, b)), s0: scale.get(), m0: rel(mid(a, b)), tx: tx.get(), ty: ty.get() };
    } else {
      gesture.current = { kind: "ignored" };
    }
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    const p = { x: e.clientX, y: e.clientY };
    pointers.current.set(e.pointerId, p);
    const g = gesture.current;
    if (g.kind === "pending") {
      const dx = p.x - g.start.x;
      const dy = p.y - g.start.y;
      if (Math.hypot(dx, dy) < DRAG_SLOP) return;
      if (zoomable && zoomed()) gesture.current = { kind: "pan", start: p, tx: tx.get(), ty: ty.get() };
      // 放大时不下滑关闭；只有向下、且竖直为主的拖动才算下滑
      else if (dy > 0 && dy > Math.abs(dx)) gesture.current = { kind: "swipe", start: g.start, last: p, lastT: e.timeStamp, v: 0 };
      else gesture.current = { kind: "ignored" };
    } else if (g.kind === "swipe") {
      g.v = (p.y - g.last.y) / Math.max(1, e.timeStamp - g.lastT);
      g.last = p;
      g.lastT = e.timeStamp;
      dragY.set(Math.max(0, p.y - g.start.y));
    } else if (g.kind === "pan") {
      const c = clamp(scale.get(), g.tx + p.x - g.start.x, g.ty + p.y - g.start.y);
      tx.set(c.x);
      ty.set(c.y);
    } else if (g.kind === "pinch" && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()] as [Point, Point];
      const s = Math.min(MAX_SCALE, Math.max(1, (g.s0 * dist(a, b)) / g.d0));
      // 开始时双指中点下的那一点，始终跟着双指中点走
      const m = rel(mid(a, b));
      const cx = (g.m0.x - g.tx) / g.s0;
      const cy = (g.m0.y - g.ty) / g.s0;
      const c = clamp(s, m.x - s * cx, m.y - s * cy);
      scale.set(s);
      tx.set(c.x);
      ty.set(c.y);
    }
  };

  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.delete(e.pointerId);
    const ended = e.type === "pointerup";
    const g = gesture.current;
    const p = { x: e.clientX, y: e.clientY };
    if (g.kind === "pinch") {
      const [rest] = [...pointers.current.values()];
      gesture.current = rest && zoomed() ? { kind: "pan", start: rest, tx: tx.get(), ty: ty.get() } : rest ? { kind: "ignored" } : { kind: "idle" };
      if (!zoomed()) zoomTo(1, 0, 0);
      return;
    }
    if (pointers.current.size > 0) return;
    gesture.current = { kind: "idle" };
    if (g.kind === "swipe") {
      if (ended && (dragY.get() > CLOSE_DISTANCE || g.v > CLOSE_VELOCITY)) close();
      else to(dragY, 0);
      return;
    }
    // 轻点两下：放大到 DOUBLE_TAP_SCALE（以点击处为中心），已放大时还原
    if (g.kind === "pending" && ended && zoomable && e.timeStamp - g.t < TAP_MS) {
      const prev = lastTap.current;
      if (prev && e.timeStamp - prev.t < DOUBLE_TAP_MS && dist(p, prev.p) < DOUBLE_TAP_SLOP) {
        lastTap.current = null;
        if (zoomed()) zoomTo(1, 0, 0);
        else {
          const r = rel(p);
          zoomTo(DOUBLE_TAP_SCALE, r.x * (1 - DOUBLE_TAP_SCALE), r.y * (1 - DOUBLE_TAP_SCALE));
        }
      } else {
        lastTap.current = { t: e.timeStamp, p };
      }
    }
  };

  const stage: StageProps = {
    ref: stageRef,
    onPointerDown,
    onPointerMove,
    onPointerUp: onPointerEnd,
    onPointerCancel: onPointerEnd,
  };

  return (
    <motion.div style={{ y: dragY }} className="relative flex min-h-0 flex-1 flex-col bg-background">
      {file.type === "image" ? (
        // Figma MediaArea：四周 12，图片 radius lg；放大后裁在这块区域里
        <div {...stage} className="relative min-h-0 flex-1 touch-none select-none overflow-hidden">
          <div className="absolute inset-3 flex items-center justify-center">
            <motion.img
              ref={imgRef}
              src={file.url}
              alt={file.name ?? ""}
              draggable={false}
              style={{ scale, x: tx, y: ty }}
              className="block max-h-full max-w-full rounded-lg object-contain"
            />
          </div>
        </div>
      ) : file.type === "video" ? (
        <VideoPreview file={file} stage={stage} />
      ) : (
        <AudioPreview file={file} stage={stage} player={audioPlayer} />
      )}

      {/* Figma ActionBar：上 8、左右 12、下 24，间距 8；Replace / Edit 等宽，Delete 在最右 */}
      {onReplace || (onEdit && file.type !== "audio") || onDelete ? (
        <div className="flex shrink-0 items-center gap-2 px-3 pt-2 pb-6">
          {onReplace ? (
            <FileTrigger
              acceptedFileTypes={accept ?? ACCEPT_BY_TYPE[file.type]}
              onSelect={(list) => {
                const picked = list?.[0];
                const next = picked ? createUploadFile(picked) : null;
                if (!next) return;
                onReplace(next, file);
                close();
              }}
            >
              <Button variant="secondary" size="lg" startIcon={<ChangeLineIcon />} className="min-w-0 flex-1">
                {replaceLabel}
              </Button>
            </FileTrigger>
          ) : null}
          {onEdit && file.type !== "audio" ? (
            <Button variant="secondary" size="lg" startIcon={<ReeditLineIcon />} onPress={() => onEdit(file)} className="min-w-0 flex-1">
              {editLabel}
            </Button>
          ) : null}
          {onDelete ? (
            <Button
              variant="secondary"
              size="lg"
              isIconOnly
              aria-label={deleteLabel}
              onPress={() => {
                onDelete(file);
                close();
              }}
              className="ml-auto"
            >
              <TrashLineIcon className="text-danger" />
            </Button>
          ) : null}
        </div>
      ) : null}

      {/* Figma CloseButton：secondary md 纯图标，浮在右上角（离边 12），背景模糊 blur/md */}
      <span className="absolute right-3 top-3 z-[1] flex rounded-full backdrop-blur-md">
        <Button variant="secondary" size="md" isIconOnly slot="close" aria-label={closeLabel}>
          <CloseLineIcon />
        </Button>
      </span>
    </motion.div>
  );
}

/**
 * 手机端素材全屏预览（图片 / 视频 / 音频）。通常由 Upload / UploadMedia 的 `onPreview` 打开。
 *
 * @example
 * const [preview, setPreview] = useState<UploadFile | null>(null);
 * <Upload size="mobile" files={files} onFilesChange={setFiles} onPreview={setPreview} />
 * <UploadPreview
 *   file={preview}
 *   isOpen={preview != null}
 *   onOpenChange={(open) => !open && setPreview(null)}
 *   onReplace={(next, prev) => setFiles((fs) => fs.map((f) => (f.id === prev.id ? next : f)))}
 *   onEdit={edit}
 *   onDelete={(f) => setFiles((fs) => fs.filter((x) => x.id !== f.id))}
 * />
 */
export function UploadPreview({
  isOpen,
  defaultOpen,
  onOpenChange,
  file,
  accept,
  onReplace,
  onEdit,
  onDelete,
  audioPlayer,
  replaceLabel = "Replace",
  editLabel = "Edit",
  deleteLabel = "Delete",
  closeLabel = "Close",
  portalContainer,
  ...rest
}: UploadPreviewProps) {
  // 关闭时使用方常把 file 清空：退场动画期间继续显示上一个素材
  const lastFile = useRef<UploadFile | null>(file ?? null);
  if (file) lastFile.current = file;
  const shown = file ?? lastFile.current;

  const overlay = (
    <HeroModal.Backdrop
      isOpen={isOpen}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      isDismissable={false}
      variant="opaque"
    >
      <HeroModal.Container placement="center" size="full" className="w-full">
        <HeroModal.Dialog
          aria-label={rest["aria-label"] ?? shown?.name ?? "Preview"}
          className="h-full w-full overflow-hidden bg-transparent p-0"
        >
          {({ close }) =>
            shown ? (
              <PreviewContent
                key={shown.id}
                file={shown}
                close={close}
                accept={accept}
                onReplace={onReplace}
                onEdit={onEdit}
                onDelete={onDelete}
                audioPlayer={audioPlayer}
                replaceLabel={replaceLabel}
                editLabel={editLabel}
                deleteLabel={deleteLabel}
                closeLabel={closeLabel}
              />
            ) : null
          }
        </HeroModal.Dialog>
      </HeroModal.Container>
    </HeroModal.Backdrop>
  );

  return portalContainer ? <UNSAFE_PortalProvider getContainer={() => portalContainer}>{overlay}</UNSAFE_PortalProvider> : overlay;
}
