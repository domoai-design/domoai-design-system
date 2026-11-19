"use client";

import { CubeLineIcon } from "@domoai/icons";
import { Button, Tooltip } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

export function Render({ cell }: { cell: Cell }) {
  const { showIcon } = cell.props as { showIcon: boolean };
  return (
    <Tooltip content="Tooltip" icon={showIcon ? <CubeLineIcon /> : undefined} placement="bottom" isOpen>
      {/* 触发器不参与比对，隐藏 */}
      <Button size="xs" className="invisible">
        Trigger
      </Button>
    </Tooltip>
  );
}
