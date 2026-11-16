"use client";

import { CheckSmallLineIcon, CubeLineIcon, RightSmallLineIcon } from "@domoai/icons";
import { Button, type ButtonVariant, Dropdown, DropdownItem, DropdownMenu, Input, InputAction, Tag, type TagColor } from "@domoai/ui";
import { useState, type ReactNode } from "react";

const BUTTON_VARIANTS: ButtonVariant[] = ["primary", "secondary", "outline", "ghost", "primary-white", "primary-danger", "secondary-black", "outline-accent", "outline-danger", "ghost-danger"];
const SIZES = ["xs", "sm", "md", "lg"] as const;

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="w-32 shrink-0 typo-code-12-400 text-foreground-tertiary">{label}</span>
      {children}
    </div>
  );
}

function ButtonDemo() {
  return (
    <div className="flex flex-col gap-4">
      {BUTTON_VARIANTS.map((v) => (
        <Row key={v} label={v}>
          {SIZES.map((s) => (
            <Button key={s} variant={v} size={s} startIcon={<CubeLineIcon />} endIcon={<CubeLineIcon />}>
              Button
            </Button>
          ))}
          <Button variant={v} isIconOnly aria-label="Icon">
            <CubeLineIcon />
          </Button>
          <Button variant={v} isDisabled>
            Disabled
          </Button>
        </Row>
      ))}
    </div>
  );
}

function InputDemo() {
  const [code, setCode] = useState(0);
  return (
    <div className="grid max-w-3xl grid-cols-1 gap-6 md:grid-cols-3">
      {(["filled", "subtle", "outline"] as const).map((v) => (
        <div key={v} className="flex flex-col gap-4">
          <span className="typo-code-12-400 text-foreground-tertiary">{v}</span>
          <Input aria-label="Default" variant={v} placeholder="Enter your content" startIcon={<CubeLineIcon />} helpText="This is extra text" />
          <Input
            aria-label="Code"
            variant={v}
            placeholder="Verification code"
            suffix={
              <InputAction isDisabled={code > 0} onPress={() => setCode(59)}>
                {code > 0 ? `${code}s Resend Code` : "Get code"}
              </InputAction>
            }
          />
          <Input aria-label="Error" variant={v} defaultValue="Wrong value" isInvalid errorMessage="Something went wrong, please try again." startIcon={<CubeLineIcon />} />
          <Input aria-label="Disabled" variant={v} defaultValue="Disabled" isDisabled />
        </div>
      ))}
    </div>
  );
}

function DropdownDemo() {
  const [selected, setSelected] = useState<Set<string | number>>(new Set(["auto"]));
  return (
    <div className="flex gap-4">
      <Dropdown>
        <Button variant="secondary" endIcon={<RightSmallLineIcon />}>
          Choose model
        </Button>
        <DropdownMenu aria-label="Model" selectionMode="single" selectedKeys={selected} onSelectionChange={(k) => setSelected(new Set(k as Set<string>))} className="w-[460px]">
          <DropdownItem id="auto" title="Auto" description="Agent chooses the model that best fits your task." startContent={<CubeLineIcon />} />
          <DropdownItem id="v1" title="Video Model 2.5" description="Audio, cinematic shots & lifelike physics" startContent={<CubeLineIcon />} tag={<Tag size="xs" color="accent">NEW</Tag>} />
          <DropdownItem id="v2" title="Video Model H3" description="Powerful multimodal video generation" startContent={<CubeLineIcon />} />
          <DropdownItem id="v3" title="Legacy" description="No longer available" startContent={<CubeLineIcon />} isDisabled />
        </DropdownMenu>
      </Dropdown>
      <Dropdown>
        <Button variant="outline">Actions</Button>
        <DropdownMenu aria-label="Actions" onAction={() => {}}>
          <DropdownItem id="a" title="Title" description="This is a description text" startContent={<CubeLineIcon />} endContent={<RightSmallLineIcon />} />
          <DropdownItem id="b" title="Done" startContent={<CheckSmallLineIcon />} />
        </DropdownMenu>
      </Dropdown>
    </div>
  );
}

const TAG_COLORS: TagColor[] = ["default", "accent", "black", "danger", "yellow", "blue", "purple", "pink", "orange", "teal", "lime", "orchid"];

function TagDemo() {
  return (
    <div className="flex flex-col gap-4">
      {(["xs", "sm", "md"] as const).map((size) => (
        <Row key={size} label={`soft · ${size}`}>
          {TAG_COLORS.map((c) => (
            <Tag key={c} size={size} color={c as never}>
              {c}
            </Tag>
          ))}
        </Row>
      ))}
      <Row label="filled · sm">
        {(["white", "accent", "danger", "yellow", "blue", "purple", "pink", "orange", "teal", "lime", "orchid"] as const).map((c) => (
          <Tag key={c} variant="filled" color={c}>
            {c}
          </Tag>
        ))}
      </Row>
    </div>
  );
}

export const demos: Record<string, () => ReactNode> = {
  button: ButtonDemo,
  input: InputDemo,
  dropdown: DropdownDemo,
  tag: TagDemo,
};
