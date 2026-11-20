"use client";

/**
 * 组件页「用法」区的调参面板（参照 HeroUI 文档的 docs-demo-stage，尺寸 1:1）：
 * - 预览区右上角 32px 圆形按钮开关面板；面板宽 240px，浮在预览区右侧，打开时预览内容让出 240px（带过渡）。
 * - 面板顶部「重置」：全部为默认值时禁用。
 * - 参数名用等宽 12px（typo-code-12-400）；选项多的用下拉框，少的用分段切换，布尔值一行一个开关。
 * - 代码随参数实时更新。
 * 样式在 app/globals.css 的 .docs-playground*。
 */
import { AdjustLineIcon, DownSmallLineIcon, ResetLineIcon } from "@domoai/icons";
import { Button, Dropdown, DropdownItem, DropdownMenu, Switch } from "@domoai/ui";
import { useEffect, useId, useState, type ReactNode } from "react";
import { Button as AriaButton, ToggleButton, ToggleButtonGroup } from "react-aria-components";
import { CodeView } from "./code";

type Values = Record<string, string | boolean>;

/**
 * 一个可调参数：布尔值 → 开关；字符串 → 下拉框（select）或分段切换（segmented，选项 ≤ 4 个时用）。
 * - hidden：按当前参数隐藏不生效的控件（如 TextArea 的 speech 变体没有底栏）
 * - options 可传函数：选项随其他参数变化（如 Tag filled 没有 default / black 色）；当前值不在新选项里时自动换成第一个
 */
export type PlaygroundControl<V extends Values> = {
  [K in keyof V & string]: (V[K] extends boolean
    ? { prop: K; type: "switch" }
    : { prop: K; type: "select" | "segmented"; options: readonly V[K][] | ((values: V) => readonly V[K][]) }) & {
    label?: string;
    hidden?: (values: V) => boolean;
  };
}[keyof V & string];

export interface PlaygroundProps<V extends Values> {
  /** 默认值（「重置」恢复到这里） */
  defaults: V;
  controls: PlaygroundControl<V>[];
  /** 按当前参数渲染预览 */
  children: (values: V) => ReactNode;
  /** 按当前参数生成代码 */
  code: (values: V) => string;
  /** 预览区最小高度（Tailwind 类），默认 min-h-80 */
  minHeight?: string;
  /** 预览区底色：默认 surface（深灰）；浮层类组件用 "page"（页面黑底），与示例区一致 */
  canvas?: "surface" | "page";
}

const LABEL = "typo-code-12-400 text-foreground-tertiary";

export function Playground<V extends Values>({ defaults, controls, children, code, minHeight = "min-h-80", canvas = "surface" }: PlaygroundProps<V>) {
  const [values, setValues] = useState<V>(defaults);
  const [open, setOpen] = useState(true);
  const set = <K extends keyof V>(k: K, v: V[K]) => setValues((prev) => ({ ...prev, [k]: v }));
  const isDirty = (Object.keys(defaults) as (keyof V)[]).some((k) => values[k] !== defaults[k]);
  const visible = controls.filter((c) => !c.hidden?.(values));
  const optionsOf = (c: PlaygroundControl<V>) => (c.type === "switch" ? [] : typeof c.options === "function" ? c.options(values) : c.options) as readonly string[];
  // 选项随其他参数变化后，当前值不在新选项里时换成第一个可选值
  useEffect(() => {
    for (const c of controls) {
      if (c.type === "switch") continue;
      const opts = optionsOf(c);
      if (opts.length && !opts.includes(values[c.prop] as string)) set(c.prop, opts[0] as V[typeof c.prop]);
    }
  });
  const switches = visible.filter((c) => c.type === "switch");
  const others = visible.filter((c) => c.type !== "switch");

  return (
    <div className="rounded-3xl bg-background-secondary p-2">
      <div className={`docs-playground relative rounded-2xl ${canvas === "page" ? "preview-canvas-page" : "preview-canvas"} ${minHeight}`} data-open={open || undefined}>
        <div className={`docs-playground__stage ${minHeight}`}>
          <div className="docs-playground__demo">{children(values)}</div>
          <div className="docs-playground__panel" data-open={open || undefined} aria-hidden={!open || undefined}>
            <div className="flex h-8 items-center">
              <Button variant="ghost" size="xs" className="docs-playground__reset -ms-3" startIcon={<ResetLineIcon />} isDisabled={!isDirty} onPress={() => setValues(defaults)}>
                重置
              </Button>
            </div>
            {others.map((c) =>
              c.type === "switch" ? null : c.type === "select" ? (
                <SelectControl key={c.prop} label={c.label ?? c.prop} value={values[c.prop] as string} options={optionsOf(c)} onChange={(v) => set(c.prop, v as V[typeof c.prop])} />
              ) : (
                <SegmentedControl key={c.prop} label={c.label ?? c.prop} value={values[c.prop] as string} options={optionsOf(c)} onChange={(v) => set(c.prop, v as V[typeof c.prop])} />
              ),
            )}
            {switches.length ? (
              <div className="flex flex-col gap-3">
                {switches.map((c) => (
                  <SwitchControl key={c.prop} label={c.label ?? c.prop} value={values[c.prop] as boolean} onChange={(v) => set(c.prop, v as V[typeof c.prop])} />
                ))}
              </div>
            ) : null}
          </div>
        </div>
        <span className="absolute top-3 right-3 z-10">
          <Button variant="ghost" size="sm" isIconOnly className="docs-playground__toggle" aria-label={open ? "隐藏控件" : "显示控件"} aria-pressed={open} onPress={() => setOpen((v) => !v)}>
            <AdjustLineIcon />
          </Button>
        </span>
      </div>
      <CodeView code={code(values)} collapsible />
    </div>
  );
}

function SelectControl({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <span id={id} className={LABEL}>
        {label}
      </span>
      <Dropdown>
        <AriaButton aria-labelledby={`${id} ${id}-value`} className="docs-playground__select">
          <span id={`${id}-value`} className="min-w-0 truncate">
            {value}
          </span>
          <DownSmallLineIcon />
        </AriaButton>
        <DropdownMenu
          aria-labelledby={id}
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={new Set([value])}
          onSelectionChange={(keys) => {
            const next = [...(keys as Set<string>)][0];
            if (next) onChange(next);
          }}
          className="w-(--trigger-width) min-w-0"
        >
          {options.map((o) => (
            <DropdownItem key={o} id={o} title={o} />
          ))}
        </DropdownMenu>
      </Dropdown>
    </div>
  );
}

function SegmentedControl({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (v: string) => void }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <span id={id} className={LABEL}>
        {label}
      </span>
      <ToggleButtonGroup
        aria-labelledby={id}
        selectionMode="single"
        disallowEmptySelection
        selectedKeys={new Set([value])}
        onSelectionChange={(keys) => {
          const next = [...(keys as Set<string>)][0];
          if (next) onChange(next);
        }}
        className="docs-playground__segmented"
      >
        {options.map((o) => (
          <ToggleButton key={o} id={o} className="docs-playground__segment">
            {o}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </div>
  );
}

function SwitchControl({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex h-6 items-center justify-between">
      {/* 点参数名也能切换（与 HeroUI 整行可点一致） */}
      <span id={id} className={`${LABEL} cursor-pointer select-none`} onClick={() => onChange(!value)}>
        {label}
      </span>
      <Switch aria-labelledby={id} isSelected={value} onChange={onChange} />
    </div>
  );
}
