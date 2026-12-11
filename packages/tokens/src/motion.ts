/**
 * Motion — 动效预设：时长、曲线、弹簧。代码为准；Figma 原型里选 Custom bezier / Custom spring，填同样的数。
 *
 * 用法分工：
 * - 简单变色（hover / pressed 的背景、文字、描边颜色、透明度）：CSS transition。Tailwind 的 `transition-colors` 等默认就是 fast + standard。
 * - 进场 / 退场、位移、尺寸、布局变化、弹簧：组件库用 Motion（motion/react），传 motionSpring() / motionTween()。
 * - 活动页 / 主视觉的编排：GSAP，先 registerGsapEases(gsap, CustomEase)，再用 "domo-*" 曲线名。
 *
 * 本文件只放数据和纯函数：构建脚本（生成 CSS / TOKENS.md）、组件库和文档站都直接 import。
 */

export const durations = {
  instant: { ms: 100, description: "按下反馈、很小的颜色变化" },
  fast: { ms: 150, description: "悬停变色、透明度（CSS transition 的默认时长）；退场" },
  normal: { ms: 250, description: "小浮层进出（Tooltip、菜单、Popover）、小元素位移、复原" },
  slow: { ms: 400, description: "大面板进出（Modal、Drawer）、较大的位移" },
} as const;
export type DurationName = keyof typeof durations;

export type Bezier = readonly [number, number, number, number];
export const easings = {
  standard: { bezier: [0.2, 0, 0, 1], description: "默认：屏幕内的状态变化、位移、复原（先快后稳）" },
  enter: { bezier: [0.16, 1, 0.3, 1], description: "进场：出现、展开（迅速出来、柔和落定）" },
  exit: { bezier: [0.4, 0, 1, 1], description: "退场：消失、收起（加速离开，配合 fast）" },
} as const satisfies Record<string, { bezier: Bezier; description: string }>;
export type EasingName = keyof typeof easings;

export interface SpringParams {
  stiffness: number;
  damping: number;
  mass: number;
}
export const springs = {
  snappy: { stiffness: 500, damping: 40, mass: 1, description: "默认弹簧：开关、指示条、小范围位移，干脆、不回弹" },
  smooth: { stiffness: 200, damping: 26, mass: 1, description: "布局变化、卡片展开、面板滑入，柔和、不回弹" },
  bouncy: { stiffness: 600, damping: 15, mass: 1, description: "强调：少数需要活泼感的地方（如 Upload r2v 图标卡），回弹明显" },
} as const satisfies Record<string, SpringParams & { description: string }>;
export type SpringName = keyof typeof springs;

/* ── 弹簧曲线（从 0 到 1、初速度 0） ─────────────────────────────────────── */

/** 弹簧在 t 秒时的位置（0 → 1）。欠阻尼 / 临界 / 过阻尼都支持。 */
export function springAt({ stiffness, damping, mass }: SpringParams, t: number): number {
  const w0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  if (zeta < 1) {
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
  }
  if (zeta === 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  const wd = w0 * Math.sqrt(zeta * zeta - 1);
  return 1 - Math.exp(-zeta * w0 * t) * (Math.cosh(wd * t) + ((zeta * w0) / wd) * Math.sinh(wd * t));
}

export interface SpringCurve {
  /** 停稳时长（离终点 < 0.1% 起不再超出），10ms 取整 */
  durationMs: number;
  /** 最大超出终点的比例（0.36 = 回弹 36%） */
  overshoot: number;
  /** 每 10ms 一个采样点（最后一点固定为 1） */
  points: number[];
}

/** 采样弹簧曲线：用于 CSS linear()、GSAP CustomEase 和文档里的曲线图。 */
export function springCurve(spring: SpringParams): SpringCurve {
  let settle = 0;
  let peak = 0;
  for (let ms = 0; ms <= 5000; ms += 1) {
    const x = springAt(spring, ms / 1000);
    if (Math.abs(1 - x) > 0.001) settle = ms;
    if (x > peak) peak = x;
  }
  const steps = Math.max(1, Math.ceil(settle / 10));
  const points = Array.from({ length: steps + 1 }, (_, i) => (i === steps ? 1 : Number(springAt(spring, (i * 10) / 1000).toFixed(4))));
  return { durationMs: steps * 10, overshoot: Math.max(0, Number((peak - 1).toFixed(4))), points };
}

/** CSS 写法：transition 用 linear() 近似弹簧（与 Motion 的物理弹簧同一条曲线）。 */
export function cssSpring(name: SpringName): { easing: string; duration: string } {
  const c = springCurve(springs[name]);
  return { easing: `linear(${c.points.join(", ")})`, duration: `${c.durationMs}ms` };
}

export const cssBezier = (b: Bezier) => `cubic-bezier(${b.join(", ")})`;

/* ── Motion（motion/react） ────────────────────────────────────────────── */

/** Motion 的弹簧 transition：<motion.div transition={motionSpring("snappy")} />。 */
export function motionSpring(name: SpringName) {
  const { stiffness, damping, mass } = springs[name];
  return { type: "spring" as const, stiffness, damping, mass };
}

/** Motion 的时长 + 曲线 transition：motionTween("normal", "enter")。 */
export function motionTween(duration: DurationName, easing: EasingName = "standard") {
  return { type: "tween" as const, duration: durations[duration].ms / 1000, ease: [...easings[easing].bezier] as [number, number, number, number] };
}

/* ── GSAP（活动页） ─────────────────────────────────────────────────────── */

/** GSAP 里的曲线名：gsap.to(el, { ease: gsapEase("enter"), duration: gsapDuration("normal") })。 */
export const gsapEase = (name: EasingName | `spring-${SpringName}`) => `domo-${name}`;
export const gsapDuration = (name: DurationName | `spring-${SpringName}`) =>
  name.startsWith("spring-") ? springCurve(springs[name.slice(7) as SpringName]).durationMs / 1000 : durations[name as DurationName].ms / 1000;

/**
 * 把预设注册成 GSAP 曲线（需要 GSAP 的 CustomEase 插件）：
 *   import gsap from "gsap"; import { CustomEase } from "gsap/CustomEase";
 *   gsap.registerPlugin(CustomEase); registerGsapEases(CustomEase);
 * 之后可用 "domo-standard" / "domo-enter" / "domo-exit" / "domo-spring-snappy" 等。
 * 弹簧曲线的时长要配 gsapDuration("spring-bouncy")。
 */
export function registerGsapEases(customEase: { create(id: string, data: string): unknown }): string[] {
  const names: string[] = [];
  for (const [name, e] of Object.entries(easings)) {
    customEase.create(gsapEase(name as EasingName), e.bezier.join(","));
    names.push(gsapEase(name as EasingName));
  }
  for (const name of Object.keys(springs) as SpringName[]) {
    const { points } = springCurve(springs[name]);
    const path = points.map((y, i) => `${i === 0 ? "M" : "L"}${(i / (points.length - 1)).toFixed(4)},${y}`).join(" ");
    customEase.create(gsapEase(`spring-${name}`), path);
    names.push(gsapEase(`spring-${name}`));
  }
  return names;
}
