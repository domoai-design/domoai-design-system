"use client";

import { CubeLineIcon, InfoCircleLineIcon } from "@domoai/icons";
import { Button, Modal, ModalBody, ModalChecklist, ModalFooter, ModalHeader, type ModalType } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";
import { useState, type ReactNode } from "react";

/** Modal 定位容器四周留 12px（modal.css），渲染容器比 Figma 变体大一圈，弹窗就正好落在变体的位置和宽度上。 */
const PAD = 12;

/**
 * 弹窗渲染容器：放在 Figma 变体的位置上，带 transform，让弹窗的 fixed 遮罩以它为参照（而不是整个视口）。
 */
export function OverlayBox({ cell, frame, pad = 0, children }: { cell: Cell; frame: [number, number, number, number]; pad?: number; children: (el: HTMLElement) => ReactNode }) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [x, y, w, h] = frame;
  return (
    <div
      ref={setEl}
      style={{ position: "absolute", left: x - cell.x - pad, top: y - cell.y - pad, width: w + pad * 2, height: h + pad * 2, transform: "translateZ(0)" }}
    >
      {el ? children(el) : null}
    </div>
  );
}

// 与 Figma 变体里的文字完全一致
const CHECK = "Your video should have a clear subject.";

function Content({ type }: { type: ModalType }) {
  switch (type) {
    case "default":
      return (
        <>
          <ModalHeader title="Stop Generation" />
          <ModalBody>This task is already in progress. Canceling now will NOT refund the credits you’ve already spent. Are you sure you want to stop?</ModalBody>
          <ModalFooter>
            <Button variant="outline" size="lg">
              Cancel
            </Button>
            <Button variant="primary-danger" size="lg">
              Stop Generation
            </Button>
          </ModalFooter>
        </>
      );
    case "secondary":
      return (
        <>
          <ModalBody>
            {/* 插画（Figma 为 SF Symbols 拼成的礼物图形）不比对，只占位 100×100 */}
            <div className="size-[100px] shrink-0" aria-hidden />
            <div data-visual-part="text" className="flex w-full flex-col gap-2">
              <h2 className="typo-heading-24-700">Welcome to DomoAI!</h2>
              <p>
                We’ve gifted you <span className="text-accent-soft-foreground">15 free credits</span> to get your creative journey started. Dive in and explore now!
              </p>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="outline" size="lg">
              View Plans
            </Button>
            <Button variant="primary" size="lg">
              Start Creating
            </Button>
          </ModalFooter>
        </>
      );
    case "tertiary":
      return (
        <>
          <ModalHeader
            title="Buy Credits"
            startContent={
              <Button variant="ghost" size="md" isIconOnly aria-label="Info">
                <InfoCircleLineIcon className="text-foreground-secondary" />
              </Button>
            }
            endContent={
              <Button variant="secondary" size="md" endIcon={<CubeLineIcon />}>
                Upgrade Plan
              </Button>
            }
          />
          <ModalBody>
            {/* BuyCreditCard × 4 + CustomCoinPurchase（其他组件，不比对），只占位 572×268 */}
            <div className="h-[268px] shrink-0" aria-hidden />
          </ModalBody>
          <ModalFooter>
            <Button variant="primary" size="lg">
              Next
            </Button>
          </ModalFooter>
        </>
      );
    case "tutorial":
      return (
        <>
          <ModalHeader title="Video Upload Guide" />
          <ModalBody>
            {/* ImgVideo 388×218（图片不比对，只占位） */}
            <div className="h-[218px] shrink-0 rounded-md" aria-hidden />
            <ModalChecklist items={[CHECK, CHECK, CHECK]} />
          </ModalBody>
        </>
      );
  }
}

export function Render({ cell }: { cell: Cell }) {
  const { type, frame, render } = cell.props as { type: ModalType; frame: [number, number, number, number]; render: boolean };
  if (!render) return null;
  return (
    <OverlayBox cell={cell} frame={frame} pad={PAD}>
      {(el) => (
        <Modal type={type} isOpen portalContainer={el} isDismissable={false} isKeyboardDismissDisabled aria-label={type}>
          <Content type={type} />
        </Modal>
      )}
    </OverlayBox>
  );
}
