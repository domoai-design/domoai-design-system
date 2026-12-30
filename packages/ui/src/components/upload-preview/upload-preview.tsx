"use client";

import { ChangeLineIcon, CloseLineIcon, ReeditLineIcon, TextToSpeechFillIcon, TrashLineIcon } from "@domoai/icons";
import { motionSpring } from "@domoai/tokens";
import { Modal as HeroModal } from "@heroui/react";
import { animate, motion, useMotionValue, useReducedMotion, type MotionValue } from "motion/react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
  type WheelEvent as ReactWheelEvent,
} from "react";
import { UNSAFE_PortalProvider } from "react-aria/PortalProvider";
import { FileTrigger } from "react-aria-components";
import { claimPlayback } from "../../lib/exclusive-audio.ts";
import { useMediaQuery } from "../../lib/use-media-query.ts";
import { AudioPlayer } from "../audio-player/audio-player.tsx";
import { Button } from "../button/button.tsx";
import { WaveformPlayer } from "../waveform-player/waveform-player.tsx";
import { ACCEPT_BY_TYPE, createUploadFile, type UploadFile } from "../upload/upload.tsx";
import { formatUploadTime } from "../upload/upload-media.tsx";

/**
 * UploadPreview — Figma: Upload 页 / UploadPreview 组件集 #16005:40373（media × platform；注释「手机端素材预览」在 #16005:40227，「电脑端素材预览」在 #16794:697）。
 *
 * 电脑端点图片、视频格子（按钮以外的位置）打开，只用来看大图：
 * - 遮罩 surface/backdrop + blur/sm，素材在四周留 24 的区域里按原比例放到最大（radius lg），右上角 ×。
 * - 单击图片放大 1.5 倍（以点击处为中心），再单击还原；放大后拖动或滚动查看。
 * - 视频点画面播放 / 暂停，播放条叠在画面底部；全屏时播放条也在。
 * - 点遮罩、× 或按 Esc 关闭。替换、编辑、删除仍在格子的悬停按钮上，预览里没有；音频直接在格子上播放，不打开预览。
 *
 * 手机端点已上传的素材格（× 以外的位置）打开：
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
  /** 平台，对应 Figma `platform`。auto（默认）在宽度小于 768 时用 mobile。 */
  platform?: "auto" | "web" | "mobile";
  /** 是否打开（受控）。 */
  isOpen?: boolean;
  /** 初始是否打开（非受控）。 */
  defaultOpen?: boolean;
  /** 打开状态变化（×、下滑、Esc、替换、删除后都会触发 `false`）。 */
  onOpenChange?: (isOpen: boolean) => void;
  /**
   * 预览的素材，`type` 对应 Figma `media`（image / video / audio）。图片 / 视频用 `url`（视频可带 `poster`），
   * 音频显示 `name` 和 `duration`（不传时读取元数据），只有 mobile 有。关闭时可以清空：退场动画期间仍显示上一个素材。
   */
  file?: UploadFile | null;
  /** mobile：Replace 允许的文件类型，默认按素材类型（如 `["image/*"]`）。 */
  accept?: string[];
  /**
   * mobile：点 Replace 选好文件后回调（新文件已包装成 UploadFile，带 blob 预览地址和原始 File），随后关闭预览。传入才显示 Replace。
   * 通常写成 `setFiles(fs => fs.map(f => f.id === prev.id ? next : f))`；新 blob URL 由使用方负责释放。
   */
  onReplace?: (next: UploadFile, prev: UploadFile) => void;
  /** mobile：点 Edit（同 web 格子上的编辑）。传入才显示；音频没有 Edit。不会自动关闭预览。 */
  onEdit?: (file: UploadFile) => void;
  /** mobile：点 Delete 删除素材，随后关闭预览。传入才显示。 */
  onDelete?: (file: UploadFile) => void;
  /** mobile：音频的播放条（Figma WaveformPlayer，351×44），放在中间信息下方。不传时默认用 `<WaveformPlayer src={file.url} duration={file.duration} />`。 */
  audioPlayer?: ReactNode;
  /** Replace 按钮文字，默认 "Replace"。 */
  replaceLabel?: string;
  /** Edit 按钮文字，默认 "Edit"。 */
  editLabel?: string;
  /** Delete 按钮的读屏文字，默认 "Delete"。 */
  deleteLabel?: string;
  /** 关闭按钮的读屏文字，默认 "Close"。 */
  closeLabel?: string;
  /** web 图片放大 / 还原的读屏文字，默认 "Zoom in" / "Zoom out"。 */
  zoomInLabel?: string;
  zoomOutLabel?: string;
  /** 浮层渲染到的容器，默认 document.body。 */
  portalContainer?: HTMLElement | null;
  /** 对话框名称，默认用文件名（没有时为 "Preview"）。 */
  "aria-label"?: string;
}

/** web 单击放大的倍数（Figma 639×852 → 958×1278）。 */
const WEB_SCALE = 1.5;
/** web 放大后按方向键每次移动多少（px）。 */
const PAN_STEP = 80;
/** 鼠标移动超过这个距离算拖动，不算单击（px）。 */
const CLICK_SLOP = 4;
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

/** 视频和播放条（AudioPlayer 带音量、全屏）共用的状态。 */
function useVideoPlayer(file: UploadFile) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(file.duration ?? 0);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const setPlayback = (next: boolean) => {
    const v = videoRef.current;
    if (!v) return;
    if (next) void v.play().catch(() => setPlaying(false));
    else v.pause();
  };
  return {
    videoRef,
    toggle: () => setPlayback(videoRef.current?.paused ?? true),
    setDuration,
    videoProps: {
      ref: videoRef,
      src: file.url || undefined,
      poster: file.poster,
      playsInline: true,
      preload: "metadata",
      onPlay: () => {
        setPlaying(true);
        // 格子里正在播的音频停下
        if (videoRef.current) claimPlayback(videoRef.current);
      },
      onPause: () => setPlaying(false),
      onEnded: () => setPlaying(false),
      onTimeUpdate: () => setTime(videoRef.current?.currentTime ?? 0),
    },
    playerProps: {
      "aria-label": "Video player",
      isPlaying: playing,
      onPlayingChange: setPlayback,
      currentTime: time,
      onTimeChange: (t: number) => {
        setTime(t);
        if (videoRef.current) videoRef.current.currentTime = t;
      },
      duration,
      showVolume: true,
      isMuted: muted,
      onMutedChange: (m: boolean) => {
        setMuted(m);
        if (videoRef.current) videoRef.current.muted = m;
      },
      volume,
      onVolumeChange: (n: number) => {
        setVolume(n);
        if (videoRef.current) videoRef.current.volume = n;
      },
    },
  };
}

/** 手机端视频：按原比例完整显示，下方 AudioPlayer 播放条（Figma Controls：上下 8，带音量、全屏）。 */
function VideoPreview({ file, stage }: { file: UploadFile; stage: StageProps }) {
  const { videoRef, videoProps, playerProps, setDuration } = useVideoPlayer(file);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 p-3">
      <div {...stage} className="relative min-h-0 flex-1 touch-none select-none">
        <div className="absolute inset-0 flex items-center justify-center">
          <video
            {...videoProps}
            onLoadedMetadata={(e) => {
              if (Number.isFinite(e.currentTarget.duration)) setDuration(e.currentTarget.duration);
            }}
            className="block max-h-full max-w-full rounded-lg object-contain"
          />
        </div>
      </div>
      <div className="py-2">
        <AudioPlayer {...playerProps} onFullscreenChange={() => enterFullscreen(videoRef.current)} />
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

/** 图片缩放与平移：scale 以图片中心为原点，图片在舞台里居中。手机端和电脑端共用。 */
function useImageZoom() {
  const reduceMotion = useReducedMotion();
  const scale = useMotionValue(1);
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const to = (mv: MotionValue<number>, v: number) => {
    if (reduceMotion) mv.set(v);
    else animate(mv, v, motionSpring("snappy"));
  };
  /** 相对舞台中心的坐标。 */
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
  /** 放大到 s 倍，点击处的那一点留在原位。 */
  const zoomAt = (s: number, p: Point) => {
    const r = rel(p);
    zoomTo(s, r.x * (1 - s), r.y * (1 - s));
  };
  return { stageRef, imgRef, scale, tx, ty, to, rel, clamp, zoomTo, zoomAt };
}

/** 按原比例放到最大的框（外层是尺寸容器）：宽 = min(可用宽, 可用高 × 比例)，高由 aspect-ratio 推出。 */
const FIT_BOX = "aspect-(--preview-ratio) w-[min(100cqw,calc(100cqh*var(--preview-ratio)))]";
const fitStyle = (ratio: number) => ({ "--preview-ratio": ratio }) as CSSProperties;

/** 电脑端图片：单击放大 / 还原，放大后拖动、滚动或按方向键查看。 */
function WebImage({
  file,
  zoom,
  zoomInLabel,
  zoomOutLabel,
  isZoomed,
  setZoomed,
}: {
  file: UploadFile;
  zoom: ReturnType<typeof useImageZoom>;
  zoomInLabel: string;
  zoomOutLabel: string;
  isZoomed: boolean;
  setZoomed: (next: boolean) => void;
}) {
  const { imgRef, scale, tx, ty, to, clamp, zoomTo, zoomAt } = zoom;
  const [ratio, setRatio] = useState(file.width && file.height ? file.width / file.height : null);
  const [isPanning, setPanning] = useState(false);
  const press = useRef<{ start: Point; tx: number; ty: number; moved: boolean } | null>(null);

  const toggle = (at?: Point) => {
    if (isZoomed) zoomTo(1, 0, 0);
    else if (at) zoomAt(WEB_SCALE, at);
    else zoomTo(WEB_SCALE, 0, 0);
    setZoomed(!isZoomed);
  };
  const end = () => {
    press.current = null;
    setPanning(false);
  };
  const onKeyDown = (e: ReactKeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!e.repeat) toggle();
      return;
    }
    const dx = e.key === "ArrowLeft" ? 1 : e.key === "ArrowRight" ? -1 : 0;
    const dy = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0;
    if (!isZoomed || (!dx && !dy)) return;
    e.preventDefault();
    const c = clamp(WEB_SCALE, tx.get() + dx * PAN_STEP, ty.get() + dy * PAN_STEP);
    to(tx, c.x);
    to(ty, c.y);
  };

  return (
    <motion.img
      ref={imgRef}
      src={file.url}
      alt=""
      role="button"
      tabIndex={0}
      aria-label={isZoomed ? zoomOutLabel : zoomInLabel}
      draggable={false}
      data-preview-media=""
      onLoad={(e) => {
        const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
        if (w && h) setRatio(w / h);
      }}
      onKeyDown={onKeyDown}
      onPointerDown={(e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        press.current = { start: { x: e.clientX, y: e.clientY }, tx: tx.get(), ty: ty.get(), moved: false };
      }}
      onPointerMove={(e) => {
        const g = press.current;
        if (!g) return;
        const dx = e.clientX - g.start.x;
        const dy = e.clientY - g.start.y;
        if (!g.moved && Math.hypot(dx, dy) < CLICK_SLOP) return;
        g.moved = true;
        if (!isZoomed) return;
        setPanning(true);
        const c = clamp(WEB_SCALE, g.tx + dx, g.ty + dy);
        tx.jump(c.x);
        ty.jump(c.y);
      }}
      onPointerUp={(e) => {
        if (press.current && !press.current.moved) toggle({ x: e.clientX, y: e.clientY });
        end();
      }}
      onPointerCancel={end}
      style={{ scale, x: tx, y: ty, ...fitStyle(ratio ?? 1) }}
      // 读到比例前先不显示，避免先按 1:1 闪一下
      className={`${FIT_BOX} block touch-none select-none rounded-lg outline-none focus-visible:focus-ring ${ratio ? "" : "opacity-0"} ${isPanning ? "cursor-grabbing" : isZoomed ? "cursor-grab" : "cursor-zoom-in"}`}
    />
  );
}

/** 电脑端视频：点画面播放 / 暂停，播放条叠在画面底部（离边 16）。全屏的是整个框，播放条留在画面上。 */
function WebVideo({ file }: { file: UploadFile }) {
  const { toggle, videoProps, playerProps, setDuration } = useVideoPlayer(file);
  const boxRef = useRef<HTMLDivElement>(null);
  const [ratio, setRatio] = useState(file.width && file.height ? file.width / file.height : null);
  const [isFullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement != null && document.fullscreenElement === boxRef.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  return (
    <div
      ref={boxRef}
      data-preview-media=""
      style={fitStyle(ratio ?? 16 / 9)}
      className={`${FIT_BOX} relative overflow-hidden rounded-lg [&:fullscreen]:rounded-none`}
    >
      {/* 视频元数据还没读到时，先按封面的比例显示 */}
      {ratio == null && file.poster ? (
        <img
          hidden
          alt=""
          src={file.poster}
          onLoad={(e) => {
            const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
            if (w && h) setRatio((r) => r ?? w / h);
          }}
        />
      ) : null}
      <video
        {...videoProps}
        onClick={toggle}
        onLoadedMetadata={(e) => {
          const { videoWidth: w, videoHeight: h, duration } = e.currentTarget;
          if (w && h) setRatio(w / h);
          if (Number.isFinite(duration)) setDuration(duration);
        }}
        className="block size-full cursor-pointer object-contain"
      />
      <AudioPlayer
        {...playerProps}
        isFullscreen={isFullscreen}
        onFullscreenChange={(next) => {
          if (next) void boxRef.current?.requestFullscreen?.().catch(() => {});
          else void document.exitFullscreen().catch(() => {});
        }}
        className="absolute inset-x-4 bottom-4 w-auto"
      />
    </div>
  );
}

function WebPreviewContent({
  file,
  close,
  closeLabel,
  zoomInLabel,
  zoomOutLabel,
}: Required<Pick<UploadPreviewProps, "closeLabel" | "zoomInLabel" | "zoomOutLabel">> & { file: UploadFile; close: () => void }) {
  const zoom = useImageZoom();
  const [isZoomed, setZoomed] = useState(false);
  /** 在遮罩上按下、又在遮罩上松开才关闭：从图片拖出去松手不算 */
  const pressedMask = useRef(false);
  const onMask = (e: ReactMouseEvent) => !(e.target as Element).closest("[data-preview-media]");
  const onWheel = (e: ReactWheelEvent) => {
    if (!isZoomed || e.ctrlKey) return;
    const unit = e.deltaMode === 1 ? 16 : 1;
    const c = zoom.clamp(WEB_SCALE, zoom.tx.get() - e.deltaX * unit, zoom.ty.get() - e.deltaY * unit);
    zoom.tx.jump(c.x);
    zoom.ty.jump(c.y);
  };
  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={zoom.stageRef}
        className="absolute inset-0 overflow-hidden"
        onPointerDown={(e) => (pressedMask.current = onMask(e))}
        onClick={(e) => {
          if (pressedMask.current && onMask(e)) close();
        }}
        onWheel={onWheel}
      >
        <div className="absolute inset-6 flex items-center justify-center [container-type:size]">
          {file.type === "video" ? (
            <WebVideo file={file} />
          ) : (
            <WebImage file={file} zoom={zoom} isZoomed={isZoomed} setZoomed={setZoomed} zoomInLabel={zoomInLabel} zoomOutLabel={zoomOutLabel} />
          )}
        </div>
      </div>
      {/* Figma CloseButton：secondary-black lg 纯图标，离边 24，背景模糊 blur/sm */}
      <span className="absolute right-6 top-6 z-[1] flex rounded-full backdrop-blur-sm">
        <Button variant="secondary-black" size="lg" isIconOnly slot="close" aria-label={closeLabel}>
          <CloseLineIcon />
        </Button>
      </span>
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
  const dragY = useMotionValue(0);
  const { stageRef, imgRef, scale, tx, ty, to, rel, clamp, zoomTo, zoomAt } = useImageZoom();
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture>({ kind: "idle" });
  const lastTap = useRef<{ t: number; p: Point } | null>(null);
  const zoomable = file.type === "image";
  const zoomed = () => scale.get() > 1.01;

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
        else zoomAt(DOUBLE_TAP_SCALE, p);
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
 * 已上传素材的全屏预览（两端；音频只有手机端）。通常由 Upload / UploadMedia 的 `onPreview` 打开。
 *
 * @example
 * const [preview, setPreview] = useState<UploadFile | null>(null);
 * <Upload files={files} onFilesChange={setFiles} onPreview={setPreview} />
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
  platform = "auto",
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
  zoomInLabel = "Zoom in",
  zoomOutLabel = "Zoom out",
  portalContainer,
  ...rest
}: UploadPreviewProps) {
  const isNarrow = useMediaQuery("(max-width: 767px)");
  const isMobile = platform === "mobile" || (platform === "auto" && isNarrow);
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
      className={isMobile ? undefined : "backdrop-blur-sm"}
    >
      <HeroModal.Container placement="center" size="full" className="w-full">
        <HeroModal.Dialog
          aria-label={rest["aria-label"] ?? shown?.name ?? "Preview"}
          className="h-full w-full overflow-hidden bg-transparent p-0"
        >
          {({ close }) =>
            !shown ? null : isMobile ? (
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
            ) : shown.type !== "audio" ? (
              <WebPreviewContent
                key={shown.id}
                file={shown}
                close={close}
                closeLabel={closeLabel}
                zoomInLabel={zoomInLabel}
                zoomOutLabel={zoomOutLabel}
              />
            ) : null
          }
        </HeroModal.Dialog>
      </HeroModal.Container>
    </HeroModal.Backdrop>
  );

  return portalContainer ? <UNSAFE_PortalProvider getContainer={() => portalContainer}>{overlay}</UNSAFE_PortalProvider> : overlay;
}
