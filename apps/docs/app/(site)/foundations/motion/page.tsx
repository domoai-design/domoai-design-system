import { durations, easings, springCurve, springs, type Bezier, type SpringName } from "@domoai/tokens";
import { CodeBlock } from "../../../../site/demo-block";
import { Code, H2, P, PageHeader, Table } from "../../../../site/prose";
import { ClassNames, CssVar, TokenValue } from "../../../../site/token-cells";
import { MotionDemo } from "./motion-demo";

/* ── 曲线示意：横轴时间、纵轴进度；虚线为起点 0 和终点 1 ── */
const W = 88;
const H = 56;
const Y_MIN = -0.1;
const Y_MAX = 1.45;
const px = (x: number) => (x * W).toFixed(2);
const py = (y: number) => (H - ((y - Y_MIN) / (Y_MAX - Y_MIN)) * H).toFixed(2);

function Curve({ d }: { d: string }) {
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden className="shrink-0 overflow-visible">
      <line x1={0} x2={W} y1={py(0)} y2={py(0)} className="stroke-border" strokeDasharray="2 3" />
      <line x1={0} x2={W} y1={py(1)} y2={py(1)} className="stroke-border" strokeDasharray="2 3" />
      <path d={d} fill="none" className="stroke-accent" strokeWidth={2} strokeLinecap="round" />
    </svg>
  );
}
const bezierPath = ([x1, y1, x2, y2]: Bezier) => `M${px(0)},${py(0)} C${px(x1)},${py(y1)} ${px(x2)},${py(y2)} ${px(1)},${py(1)}`;
const springPath = (points: number[]) => points.map((y, i) => `${i ? "L" : "M"}${px(i / (points.length - 1))},${py(y)}`).join(" ");

const SPRING_NAMES = Object.keys(springs) as SpringName[];

const CSS_CODE = `/* 颜色变化：直接用默认（fast + standard） */
<button className="transition-colors hover:bg-default-hover" />

/* 位移、展开等：时长 + 曲线成对写 */
<div className="transition-transform duration-normal ease-enter motion-reduce:transition-none" />

/* 弹簧的 CSS 近似：两个类一起用 */
<div className="transition-transform duration-spring-snappy ease-spring-snappy" />

/* 组件 CSS 里 */
.foo { transition: opacity var(--duration-fast) var(--ease-exit); }`;

const MOTION_CODE = `import { motion, AnimatePresence } from "motion/react";
import { motionSpring, motionTween } from "@domoai/tokens";

// 弹簧（位移、尺寸、布局变化）
<motion.div animate={{ x: open ? 240 : 0 }} transition={motionSpring("snappy")} />

// 进场 / 退场
<AnimatePresence>
  {open && (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0, transition: motionTween("normal", "enter") }}
      exit={{ opacity: 0, y: 8, transition: motionTween("fast", "exit") }}
    />
  )}
</AnimatePresence>`;

const GSAP_CODE = `import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { gsapDuration, gsapEase, registerGsapEases } from "@domoai/tokens";

gsap.registerPlugin(CustomEase);
registerGsapEases(CustomEase); // 注册 domo-standard / domo-enter / domo-exit / domo-spring-*

gsap.timeline()
  .from(".hero-title", { y: 40, opacity: 0, ease: gsapEase("enter"), duration: gsapDuration("slow") })
  .from(".hero-card", { scale: 0.9, ease: gsapEase("spring-smooth"), duration: gsapDuration("spring-smooth") }, "<0.1");`;

export default function MotionPage() {
  return (
    <>
      <PageHeader
        title="动效"
        description="时长、曲线、弹簧三类预设。CSS、Motion、GSAP 用同一套数值；Figma 原型里用 Custom bezier / Custom spring 填同样的数。点「播放」感受每个预设。"
      />

      <H2 id="usage">用什么做</H2>
      <Table
        head={["场景", "用什么", "写法"]}
        rows={[
          ["悬停 / 按下变色、透明度", "CSS", <ClassNames key="c" names={["transition-colors"]} />],
          ["出现 / 消失、展开 / 收起、位移、尺寸", "Motion（组件库）；简单的也可用 CSS", <ClassNames key="c" names={['motionTween("normal", "enter")', "duration-normal ease-enter"]} />],
          ["弹簧、布局变化、拖拽、列表增删", "Motion", <ClassNames key="c" names={['motionSpring("snappy")', "layout"]} />],
          ["浮层出现 / 消失（Popover、菜单、Tooltip、Modal、Drawer、Toast）", "CSS 动画（组件库已统一，motion.css）", "菜单、弹出面板从触发按钮那一侧展开（slow + enter），收起 fast + exit；Tooltip 淡入（fast）；Modal、Drawer、Toast 进场 slow"],
          ["活动页、主视觉、滚动编排", "GSAP", <ClassNames key="c" names={['gsapEase("enter")']} />],
          ["Figma 原型", "Smart animate", "Custom bezier / Custom spring 填下表的数（Figma 自带的 Gentle、Quick、Bouncy、Slow 没有公开参数，不要直接用）"],
        ]}
      />
      <P>
        系统开启「减少动态效果」时：组件库里的 Motion 动画会跳过位移和缩放；自己写的 CSS 位移动画加 <Code>motion-reduce:transition-none</Code>。
      </P>

      <H2 id="duration">时长</H2>
      <MotionDemo
        hint="同一条曲线（standard），不同时长"
        rows={Object.keys(durations).map((k) => ({ id: k, label: `duration-${k}`, ease: "--ease-standard", duration: `--duration-${k}` }))}
      />
      <Table
        head={["代码类名", "CSS 变量", "值", "Motion / GSAP（秒）", "用途"]}
        rows={Object.entries(durations).map(([k, d]) => [
          <ClassNames key="c" names={[`duration-${k}`]} />,
          <CssVar key="v" name={`--duration-${k}`} />,
          <TokenValue key="ms" value={`${d.ms}ms`} />,
          <TokenValue key="s" value={d.ms / 1000} />,
          d.description,
        ])}
      />

      <H2 id="easing">曲线</H2>
      <MotionDemo
        hint="同一时长（normal 250ms），不同曲线"
        rows={Object.keys(easings).map((k) => ({ id: k, label: `ease-${k}`, ease: `--ease-${k}`, duration: "--duration-normal" }))}
      />
      <Table
        head={["曲线", "代码类名", "CSS 变量", "Figma Custom bezier", "GSAP", "用途"]}
        rows={Object.entries(easings).map(([k, e]) => [
          <Curve key="g" d={bezierPath(e.bezier)} />,
          <ClassNames key="c" names={[`ease-${k}`]} />,
          <CssVar key="v" name={`--ease-${k}`} />,
          <TokenValue key="b" value={e.bezier.join(", ")} />,
          <TokenValue key="gs" value={`domo-${k}`} />,
          e.description,
        ])}
      />

      <H2 id="spring">弹簧</H2>
      <MotionDemo
        hint="弹簧自带时长（停稳为止）"
        rows={SPRING_NAMES.map((k) => ({ id: k, label: k, ease: `--ease-spring-${k}`, duration: `--duration-spring-${k}` }))}
      />
      <Table
        head={["曲线", "名称", "Figma Custom spring（stiffness / damping / mass）", "Motion", "CSS", "回弹 / 停稳", "用途"]}
        rows={SPRING_NAMES.map((k) => {
          const sp = springs[k];
          const c = springCurve(sp);
          return [
            <Curve key="g" d={springPath(c.points)} />,
            <TokenValue key="n" value={k} />,
            <TokenValue key="f" value={`${sp.stiffness} / ${sp.damping} / ${sp.mass}`} />,
            <ClassNames key="m" names={[`motionSpring("${k}")`]} />,
            <ClassNames key="c" names={[`ease-spring-${k}`, `duration-spring-${k}`]} />,
            <TokenValue key="o" value={`${Math.round(c.overshoot * 100)}% / ${c.durationMs}ms`} />,
            sp.description,
          ];
        })}
      />

      <H2 id="code">代码写法</H2>
      <P>CSS（颜色变化、简单位移）</P>
      <CodeBlock code={CSS_CODE} />
      <P>Motion（组件库：弹簧、进出场、布局变化）</P>
      <CodeBlock code={MOTION_CODE} />
      <P>GSAP（活动页、主视觉）</P>
      <CodeBlock code={GSAP_CODE} />
    </>
  );
}
