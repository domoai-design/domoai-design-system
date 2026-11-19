"use client";

import { AnnouncementBanner } from "@domoai/ui";
import type { Cell } from "@domoai/visual-tests/fixtures";

export function Render({ cell }: { cell: Cell }) {
  const { message, actionLabel, dismissible } = cell.props as { message: string; actionLabel?: string; dismissible?: boolean };
  return (
    <AnnouncementBanner actionLabel={actionLabel} href="#" onDismiss={dismissible ? () => {} : undefined}>
      {message}
    </AnnouncementBanner>
  );
}
