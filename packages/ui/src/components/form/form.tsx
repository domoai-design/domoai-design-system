"use client";

import { HelpFillIcon } from "@domoai/icons";
import { Form as HeroForm, Label, type FormProps as HeroFormProps } from "@heroui/react";
import { useCallback, useId as useReactId, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { useId } from "react-aria/useId";
import {
  Button as AriaButton,
  CheckboxGroupContext,
  Provider,
  RadioGroupContext,
  TextFieldContext,
  ToggleButtonGroupContext,
} from "react-aria-components";
import { cn, tv } from "../../lib/cn.ts";
import { Tooltip } from "../tooltip/tooltip.tsx";

/**
 * Form — Figma: Form 页 #7664:49739 / Form 组件集 #7663:49934
 * （type = Input / Textarea / Radio × orientation = vertical / horizontal；showRequired / showTip / showColon）。
 *
 * FormField 只负责「标签 + 控件 + 说明 / 错误」的布局与关联，控件本身用已有组件（Input / TextArea / RadioGroup /
 * SelectionGroup / CheckboxGroup），Figma 的 `type` 对应放进 children 的控件。
 * 关联方式沿用 React Aria 的 Field 体系：通过 RAC 的 TextFieldContext / RadioGroupContext / CheckboxGroupContext /
 * ToggleButtonGroupContext 把 aria-labelledby、aria-describedby、isRequired、isInvalid 传给控件，
 * 控件不需要（也不要）再传 aria-label、helpText、errorMessage。
 */
export const formFieldStyles = tv({
  slots: {
    base: "domo-form-field",
    label: "domo-form-field__label",
    labelText: "domo-form-field__label-text",
    required: "domo-form-field__required",
    tip: "domo-form-field__tip",
    colon: "domo-form-field__colon",
    control: "domo-form-field__control",
    description: "domo-form-field__description",
    error: "domo-form-field__error",
  },
  variants: {
    orientation: {
      vertical: { base: "domo-form-field--vertical" },
      horizontal: { base: "domo-form-field--horizontal" },
    },
  },
  defaultVariants: { orientation: "vertical" },
});

export type FormFieldOrientation = "vertical" | "horizontal";

export interface FormFieldProps {
  /** 标签文字（Figma `Label`，Body/14-400）。会作为控件的可访问名称（aria-labelledby）。 */
  label: ReactNode;
  /** 排列方向，对应 Figma `orientation`：vertical（默认，标签在上，间距 8px）/ horizontal（标签在左，间距 16px）。 */
  orientation?: FormFieldOrientation;
  /** 必填，对应 Figma `showRequired`：标签后显示红色「*」，并把 isRequired 传给控件（原生 required / aria-required）。 */
  isRequired?: boolean;
  /** 标签后的帮助提示，对应 Figma `showTip`：显示 16px HelpFill 图标，悬停或键盘聚焦时用 Tooltip 展示该内容。 */
  tip?: ReactNode;
  /** 标签后显示冒号「:」，对应 Figma `showColon`。 */
  showColon?: boolean;
  /** 横排时标签列的宽度（数字为 px，也可传 CSS 长度）。默认随文字宽度；多个横排表单项需要对齐时传同一个值。 */
  labelWidth?: number | string;
  /** 控件下方的说明文字（Body/12-400，foreground-tertiary）。出错时被 errorMessage 替换。 */
  description?: ReactNode;
  /** 是否出错：传给控件（Input / TextArea 显示红色描边、aria-invalid），并在下方显示 errorMessage。 */
  isInvalid?: boolean;
  /** 错误提示（Body/12-400，danger），isInvalid 为 true 时显示。原生 / validate 校验的错误由控件自身显示。 */
  errorMessage?: ReactNode;
  /** 控件：Input / TextArea / RadioGroup / SelectionGroup / CheckboxGroup（对应 Figma `type`）。 */
  children: ReactNode;
  /** 仅用于布局（宽度、margin）。 */
  className?: string;
}

/**
 * 表单项：标签 + 控件 + 说明 / 错误。
 *
 * @example
 * <FormField label="Email" isRequired tip="Used for sign-in" description="We'll never share it.">
 *   <Input type="email" name="email" placeholder="Enter your email" />
 * </FormField>
 * <FormField label="Quality" orientation="horizontal" showColon>
 *   <RadioGroup name="quality" defaultValue="standard">
 *     <Radio value="standard">Standard</Radio>
 *     <Radio value="high">High</Radio>
 *   </RadioGroup>
 * </FormField>
 */
export function FormField({
  label,
  orientation = "vertical",
  isRequired,
  tip,
  showColon,
  labelWidth,
  description,
  isInvalid,
  errorMessage,
  children,
  className,
}: FormFieldProps) {
  const s = formFieldStyles({ orientation });
  // react-aria 的 useId：控件自带 id 时会经 mergeIds 合并，label 的 htmlFor 随之更新
  const inputId = useId();
  const labelId = useReactId();
  const descriptionId = useReactId();
  const errorId = useReactId();

  // 只有文本类控件（TextField）消费 id 时，label 才用 htmlFor 指向它（点击标签聚焦输入框）；
  // 单选 / 多选组没有可被 label 关联的元素，只用 aria-labelledby。
  const [hasTextField, setHasTextField] = useState(false);
  const textFieldRef = useCallback((el: HTMLDivElement | null) => setHasTextField(el != null), []);

  const showError = !!isInvalid && errorMessage != null;
  const showDescription = !showError && description != null;
  const describedBy = showError ? errorId : showDescription ? descriptionId : undefined;

  // 传给控件的 Field 属性（React Aria useContextProps 合并，控件自己传的同名 prop 优先）
  const aria = useMemo(() => ({ "aria-labelledby": labelId, "aria-describedby": describedBy }), [labelId, describedBy]);
  const group = useMemo(() => ({ ...aria, isRequired: isRequired || undefined, isInvalid: isInvalid || undefined }), [aria, isRequired, isInvalid]);
  const textField = useMemo(() => ({ ...group, id: inputId, ref: textFieldRef }), [group, inputId, textFieldRef]);

  const style =
    orientation === "horizontal" && labelWidth != null
      ? ({ "--domo-form-field-label-width": typeof labelWidth === "number" ? `${labelWidth}px` : labelWidth } as CSSProperties)
      : undefined;

  return (
    <div className={s.base({ className })} style={style}>
      <div className={s.label()}>
        <Label id={labelId} htmlFor={hasTextField ? inputId : undefined} className={s.labelText()}>
          {label}
        </Label>
        {isRequired ? (
          <span className={s.required()} aria-hidden>
            *
          </span>
        ) : null}
        {tip != null ? (
          <Tooltip content={tip}>
            <AriaButton className={s.tip()} aria-label={typeof tip === "string" ? tip : "More info"}>
              <HelpFillIcon />
            </AriaButton>
          </Tooltip>
        ) : null}
        {showColon ? (
          <span className={s.colon()} aria-hidden>
            :
          </span>
        ) : null}
      </div>
      <div className={s.control()}>
        <Provider
          values={[
            [TextFieldContext, textField],
            [RadioGroupContext, group],
            [CheckboxGroupContext, group],
            [ToggleButtonGroupContext, aria],
          ]}
        >
          {children}
        </Provider>
        {showError ? (
          <div id={errorId} className={s.error()}>
            {errorMessage}
          </div>
        ) : null}
        {showDescription ? (
          <div id={descriptionId} className={s.description()}>
            {description}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export interface FormProps extends Omit<HeroFormProps, "className" | "style"> {
  /** 仅用于布局（如 `flex flex-col gap-6`）。 */
  className?: string;
}

/**
 * 表单容器（HeroUI / React Aria `Form`）：原生 `<form>`，统一 validationBehavior（默认 native），
 * 支持 `validationErrors`（按字段 name 显示服务端错误，由控件自身显示）。
 *
 * @example
 * <Form onSubmit={onSubmit} className="flex flex-col gap-6">
 *   <FormField label="Name" isRequired><Input name="name" /></FormField>
 *   <Button type="submit">Submit</Button>
 * </Form>
 */
export function Form({ className, ...rest }: FormProps) {
  return <HeroForm {...rest} className={cn("domo-form", className)} />;
}
