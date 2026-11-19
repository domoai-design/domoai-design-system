"use client";

import { Description, FieldError, InputGroup, TextField, type TextFieldProps } from "@heroui/react";
import type { ReactNode } from "react";
import { Button as AriaButton, type ButtonProps as AriaButtonProps } from "react-aria-components";
import { cn, tv, type VariantProps } from "../../lib/cn.ts";

export const inputFieldStyles = tv({
  base: "domo-input__field",
  variants: {
    variant: {
      filled: "domo-input__field--filled",
      subtle: "domo-input__field--subtle",
      outline: "domo-input__field--outline",
    },
  },
  defaultVariants: { variant: "filled" },
});

export type InputVariant = NonNullable<VariantProps<typeof inputFieldStyles>["variant"]>;

export interface InputProps extends Omit<TextFieldProps, "children" | "className" | "variant"> {
  /** 外观，对应 Figma `variant`：filled（默认，白 10% 底）/ subtle（黑 40% 底）/ outline（描边）。 */
  variant?: InputVariant;
  placeholder?: string;
  /** 左侧图标（Figma `showStartIcon`），16px。 */
  startIcon?: ReactNode;
  /** 右侧图标或图标按钮（Figma `showEndIcon`），16px。 */
  endIcon?: ReactNode;
  /** 输入框内右侧的文字操作，如「Get code」（Figma `showSuffix`）。建议使用 <InputAction>。 */
  suffix?: ReactNode;
  /** 输入框下方的辅助说明（Figma `showHelpText`）。出错时被 errorMessage 替换。 */
  helpText?: ReactNode;
  /** 错误提示。配合 `isInvalid` 使用，或由表单校验自动显示。 */
  errorMessage?: ReactNode | ((validation: unknown) => ReactNode);
  /** 原生 input 类型，如 "email" / "password"。 */
  type?: string;
  /** 仅用于布局（宽度、margin）。 */
  className?: string;
}

/**
 * DomoAI Input（单行文本输入框）。没有可见 label 时必须传 `aria-label`；
 * 带 label 的表单项请用 FormField 包裹（标签、必填、提示、错误信息由 FormField 统一处理）。
 *
 * @example
 * <Input aria-label="Email" placeholder="Enter your email" startIcon={<MailLineIcon />} helpText="We'll never share it." />
 * <Input aria-label="Code" placeholder="Verification code" suffix={<InputAction onPress={send}>Get code</InputAction>} />
 */
export function Input({ variant, placeholder, startIcon, endIcon, suffix, helpText, errorMessage, type, className, ...rest }: InputProps) {
  return (
    <TextField {...rest} type={type} className={cn("domo-input", className)}>
      <InputGroup className={inputFieldStyles({ variant })}>
        {startIcon ? <InputGroup.Prefix>{startIcon}</InputGroup.Prefix> : null}
        <InputGroup.Input placeholder={placeholder} />
        {suffix || endIcon ? (
          <InputGroup.Suffix>
            {suffix}
            {endIcon}
          </InputGroup.Suffix>
        ) : null}
      </InputGroup>
      {helpText ? <Description className="domo-input__help">{helpText}</Description> : null}
      <FieldError className="domo-input__error">{errorMessage as never}</FieldError>
    </TextField>
  );
}

export interface InputActionProps extends Omit<AriaButtonProps, "className" | "children"> {
  children: ReactNode;
}

/** 输入框内的文字按钮（Figma `.Code`）。禁用态用于倒计时，如「59s Resend Code」。 */
export function InputAction({ children, ...rest }: InputActionProps) {
  return (
    <AriaButton {...rest} className="domo-input-action">
      {children}
    </AriaButton>
  );
}
