"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

interface Heading {
  id: string;
  text: string;
  level: number;
}

/** 右侧「本页目录」：自动收集正文中带 id 的 h2 / h3。 */
export function Toc() {
  const pathname = usePathname();
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("main h2[id], main h3[id]"));
    setHeadings(els.map((el) => ({ id: el.id, text: el.textContent ?? "", level: el.tagName === "H2" ? 2 : 3 })));
    const io = new IntersectionObserver((entries) => {
      const visible = entries.filter((e) => e.isIntersecting).map((e) => e.target.id);
      if (visible[0]) setActive(visible[0]);
    }, { rootMargin: "-80px 0px -70% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  if (!headings.length) return null;
  return (
    <aside className="sticky top-14 hidden h-[calc(100dvh-56px)] w-56 shrink-0 overflow-y-auto py-10 pe-6 xl:block">
      <div className="mb-3 typo-body-12-500 text-foreground-tertiary">本页目录</div>
      <ul className="flex flex-col gap-1.5">
        {headings.map((h) => (
          <li key={h.id} className={h.level === 3 ? "ps-3" : ""}>
            <a href={`#${h.id}`} className={`typo-body-12-400 ${active === h.id ? "text-foreground" : "text-foreground-tertiary hover:text-foreground-secondary"}`}>
              {h.text}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
