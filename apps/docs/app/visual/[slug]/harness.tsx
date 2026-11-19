"use client";

import { CubeLineIcon, RightSmallLineIcon } from "@domoai/icons";
import { Button, Dropdown, DropdownItem, DropdownMenu, Input, InputAction, Tag } from "@domoai/ui";
import { getFixture, type Cell } from "@domoai/visual-tests/fixtures";
import { Menu } from "react-aria-components";
import { cellRenderers } from "./cells";

const VALUE = "Enter your cotent"; // 与 Figma 示例文字保持一致（含原拼写）

function ButtonCell({ props }: { props: Cell["props"] }) {
  const p = props as { variant: never; size: never; isIconOnly: boolean; isDisabled: boolean };
  return p.isIconOnly ? (
    <Button variant={p.variant} size={p.size} isIconOnly isDisabled={p.isDisabled} aria-label="Button">
      <CubeLineIcon />
    </Button>
  ) : (
    <Button variant={p.variant} size={p.size} isDisabled={p.isDisabled} startIcon={<CubeLineIcon />} endIcon={<CubeLineIcon />}>
      Button
    </Button>
  );
}

function InputCell({ props }: { props: Cell["props"] }) {
  const { variant, state } = props as { variant: never; state: string };
  return (
    <Input
      aria-label="Input"
      variant={variant}
      placeholder={VALUE}
      defaultValue={state === "default" ? undefined : VALUE}
      isDisabled={state === "disabled"}
      isInvalid={state === "error"}
      errorMessage="Something went wrong, please try again."
      helpText="This is extra text"
      startIcon={<CubeLineIcon />}
      suffix={state === "disabled" ? <InputAction isDisabled>59s Resend Code</InputAction> : <InputAction>Get code</InputAction>}
      endIcon={<CubeLineIcon />}
      className="w-full"
    />
  );
}

function itemProps(media: string) {
  return {
    title: "Title",
    description: "This is a desicription text",
    tag: (
      <Tag size="xs" color="accent">
        NEW
      </Tag>
    ),
    titleIcon: <CubeLineIcon />,
    descriptionIcon: <CubeLineIcon />,
    endContent: <RightSmallLineIcon />,
    ...(media === "thumbnail" ? { thumbnail: "/visual/thumbnail-placeholder.png" } : { startContent: <CubeLineIcon /> }),
  };
}

function DropdownItemCell({ props }: { props: Cell["props"] }) {
  const { media, isDisabled, isSelected } = props as { media: string; isDisabled?: boolean; isSelected?: boolean };
  const p = itemProps(media);
  return (
    <Menu
      aria-label="Visual"
      className="w-full outline-none"
      disabledKeys={isDisabled ? ["item"] : []}
      selectionMode={isSelected ? "single" : "none"}
      selectedKeys={isSelected ? ["item"] : []}
    >
      <DropdownItem id="item" {...p} endContent={isSelected ? undefined : p.endContent} />
    </Menu>
  );
}

function DropdownCell() {
  return (
    <Dropdown isOpen>
      <Button variant="secondary" className="opacity-0">
        Trigger
      </Button>
      <DropdownMenu aria-label="Visual dropdown" className="w-[280px]">
        <DropdownItem id="a" {...itemProps("icon")} />
        <DropdownItem id="b" {...itemProps("icon")} />
      </DropdownMenu>
    </Dropdown>
  );
}

export function VisualHarness({ slug }: { slug: string }) {
  const fixture = getFixture(slug)!;
  return (
    <div data-visual-root className="relative" style={{ width: fixture.width, height: fixture.height, background: fixture.background }}>
      {fixture.cells.map((cell, i) => (
        <div
          key={i}
          data-cell={i}
          data-state={cell.state}
          className="absolute flex items-start"
          style={{ left: cell.x, top: cell.y, width: cell.w, height: cell.h }}
        >
          {slug === "button" && <ButtonCell props={cell.props} />}
          {slug === "input" && <InputCell props={cell.props} />}
          {slug === "dropdown-item" && <DropdownItemCell props={cell.props} />}
          {slug === "dropdown" && <DropdownCell />}
          {cellRenderers[slug] ? cellRenderers[slug]({ cell }) : null}
        </div>
      ))}
    </div>
  );
}
