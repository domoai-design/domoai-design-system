"use client";

import { CubeLineIcon } from "@domoai/icons";
import { Badge, BadgeAnchor } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

// Figma BadgeType：32×32 白底（radius md）+ 18px CubeLine，右上角 count（15px，Body/10-500）或 dot（8px）
export function Render({ cell }: { cell: Cell }) {
  const { badge, offset } = cell.props as { badge: "count" | "dot" | "none"; offset: number };
  return (
    <div style={{ paddingTop: offset }}>
      <BadgeAnchor>
        <span className="flex size-8 items-center justify-center rounded-md bg-extended-white text-foreground-inverse">
          <CubeLineIcon size={18} />
        </span>
        {badge === "count" ? <Badge size="xs">9</Badge> : null}
        {badge === "dot" ? <Badge variant="dot" size="sm" aria-label="New" /> : null}
      </BadgeAnchor>
    </div>
  );
}
