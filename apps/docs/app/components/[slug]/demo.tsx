"use client";

import { demos } from "../../../demos";

export function Demo({ slug }: { slug: string }) {
  const Comp = demos[slug];
  return Comp ? <Comp /> : null;
}
