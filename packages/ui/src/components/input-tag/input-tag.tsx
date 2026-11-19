"use client";

import { CloseSmallLineIcon } from "@domoai/icons";
import { useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import {
  Button as AriaButton,
  Input as AriaInput,
  Tag as AriaTag,
  TagGroup,
  TagList,
  type TagProps as AriaTagProps,
} from "react-aria-components";
import { cn, tv, type VariantProps } from "../../lib/cn.ts";

export const inputTagFieldStyles = tv({
  base: "domo-input-tag__field",
  variants: {
    variant: {
      filled: "domo-input-tag__field--filled",
      subtle: "domo-input-tag__field--subtle",
    },
  },
  defaultVariants: { variant: "filled" },
});

export type InputTagVariant = NonNullable<VariantProps<typeof inputTagFieldStyles>["variant"]>;

export interface InputTagProps {
  /** 外观，对应 Figma `variant`：filled（默认，白 10% 底）/ subtle（黑 40% 底，放在图片 / 半透明背景上）。 */
  variant?: InputTagVariant;
  /** 受控的标签列表。 */
  value?: string[];
  /** 非受控的初始标签列表。 */
  defaultValue?: string[];
  /** 标签变化回调（添加 / 删除）。 */
  onChange?: (value: string[]) => void;
  /** 没有标签时的占位文字。 */
  placeholder?: string;
  /** 最多标签数。传入后右侧显示计数「当前/最大」（Figma `showCounter`），达到上限后不能再添加。 */
  maxTags?: number;
  /** 是否允许重复标签，默认不允许。 */
  allowsDuplicates?: boolean;
  /** 右侧 18px 图标（Figma `showEndIcon`，如 DownSmallLine / UpSmallLine）。 */
  endIcon?: ReactNode;
  /** 输入框下方的辅助说明（Figma `showHelpText`）。出错时被 errorMessage 替换。 */
  helpText?: ReactNode;
  /** 错误态（Figma `state=error`）：红色描边。 */
  isInvalid?: boolean;
  /** 错误提示，`isInvalid` 时替换 helpText 显示。 */
  errorMessage?: ReactNode;
  /** 禁用（Figma `state=disabled`，整体 50% 透明度）。 */
  isDisabled?: boolean;
  /** 无可见 label 时必须提供。同时用作标签列表与输入框的无障碍名称。 */
  "aria-label"?: string;
  /** 关联外部 label 的 id。 */
  "aria-labelledby"?: string;
  /** 仅用于布局（宽度、margin）。 */
  className?: string;
}

/**
 * DomoAI InputTag（标签输入框）。回车添加标签，输入框为空时按 Backspace 删除最后一个，点击标签上的 × 删除。
 * 标签使用 Figma `.SelectionItem` 规格（见 SelectionItem）。基于 react-aria-components TagGroup + Input。
 *
 * @example
 * <InputTag aria-label="Keywords" placeholder="Enter your tag" maxTags={3} helpText="Press Enter to add" endIcon={<DownSmallLineIcon />} />
 */
export function InputTag({
  variant,
  value,
  defaultValue,
  onChange,
  placeholder,
  maxTags,
  allowsDuplicates,
  endIcon,
  helpText,
  isInvalid,
  errorMessage,
  isDisabled,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  className,
}: InputTagProps) {
  const [innerTags, setInnerTags] = useState<string[]>(defaultValue ?? []);
  const tags = value ?? innerTags;
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const descriptionId = useId();
  const isFull = maxTags != null && tags.length >= maxTags;

  const update = (next: string[]) => {
    if (value === undefined) setInnerTags(next);
    onChange?.(next);
  };

  const add = () => {
    const t = text.trim();
    if (!t || isFull || (!allowsDuplicates && tags.includes(t))) return;
    update([...tags, t]);
    setText("");
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      add();
    } else if (e.key === "Backspace" && text === "" && tags.length > 0) {
      e.preventDefault();
      update(tags.slice(0, -1));
    }
  };

  // 点击输入框空白处（标签和文字输入以外的区域）聚焦文字输入
  const focusOnBlank = (e: MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (isDisabled || target === inputRef.current || target.closest(".domo-selection-item")) return;
    e.preventDefault();
    inputRef.current?.focus();
  };

  const message = isInvalid && errorMessage != null ? errorMessage : helpText;
  // 允许重复时用序号作为 key，删除时按序号移除
  const items = tags.map((t, i) => ({ id: allowsDuplicates ? `${i}` : t, label: t }));

  return (
    <div
      className={cn("domo-input-tag", className)}
      data-disabled={isDisabled || undefined}
      data-invalid={isInvalid || undefined}
    >
      <div className={inputTagFieldStyles({ variant })} onMouseDown={focusOnBlank}>
        <TagGroup
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledby}
          className="domo-input-tag__slot"
          disabledKeys={isDisabled ? items.map((it) => it.id) : undefined}
          onRemove={(keys) => {
            if (isDisabled) return;
            update(items.filter((it) => !keys.has(it.id)).map((it) => it.label));
            inputRef.current?.focus();
          }}
        >
          <TagList items={items} className="domo-input-tag__list">
            {(it) => <SelectionItem id={it.id}>{it.label}</SelectionItem>}
          </TagList>
          <AriaInput
            ref={inputRef}
            className="domo-input-tag__input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={tags.length === 0 ? placeholder : undefined}
            disabled={isDisabled}
            readOnly={isFull}
            aria-label={ariaLabel}
            aria-labelledby={ariaLabelledby}
            aria-invalid={isInvalid || undefined}
            aria-describedby={message != null ? descriptionId : undefined}
          />
        </TagGroup>
        {maxTags != null ? (
          <span className="domo-input-tag__counter" aria-hidden>
            {tags.length}/{maxTags}
          </span>
        ) : null}
        {endIcon != null ? <span className="domo-input-tag__end">{endIcon}</span> : null}
      </div>
      {message != null ? (
        <div id={descriptionId} className={isInvalid && errorMessage != null ? "domo-input-tag__error" : "domo-input-tag__help"}>
          {message}
        </div>
      ) : null}
    </div>
  );
}

export interface SelectionItemProps extends Omit<AriaTagProps, "className" | "children" | "style"> {
  /** 标签文字。 */
  children: string;
}

/**
 * 可删除的标签项（Figma `.SelectionItem` #1508:2140：28px 高、全圆角、Body/14-500、16px 关闭图标）。
 * 必须放在 react-aria TagGroup / TagList 中使用（InputTag 内部已处理）；TagGroup 传了 onRemove 时显示 ×。
 */
export function SelectionItem({ children, ...rest }: SelectionItemProps) {
  return (
    <AriaTag {...rest} textValue={children} className="domo-selection-item">
      {({ allowsRemoving }) => (
        <>
          <span className="domo-selection-item__text">{children}</span>
          {allowsRemoving ? (
            <AriaButton slot="remove" className="domo-selection-item__remove">
              <CloseSmallLineIcon />
            </AriaButton>
          ) : null}
        </>
      )}
    </AriaTag>
  );
}
