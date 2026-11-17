"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

interface Heading {
  id: string;
  text: string;
  level: number;
}

/** 右侧「本页目录」：自动收集正文中带 id 的 h2 / h3，滚动时高亮当前章节。 */
export function Toc() {
  const pathname = usePathname();
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [active, setActive] = useState("");

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("main h2[id], main h3[id]"));
    setHeadings(els.map((el) => ({ id: el.id, text: el.dataset.tocLabel ?? el.textContent ?? "", level: el.tagName === "H2" ? 2 : 3 })));
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).map((e) => e.target.id);
        if (visible[0]) setActive(visible[0]);
      },
      { rootMargin: "-20px 0px -75% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return (
    <aside className="scrollbar-subtle sticky top-0 hidden h-dvh w-56 shrink-0 overflow-y-auto pt-24 pe-6 pb-10 xl:block">
      {headings.length ? (
        <>
          <div className="mb-4 typo-body-12-400 text-foreground-tertiary">本页目录</div>
          <ul className="flex flex-col gap-2.5">
            {headings.map((h) => (
              <li key={h.id} className={h.level === 3 ? "ps-3" : ""}>
                <a
                  href={`#${h.id}`}
                  className={`block typo-body-12-400 transition-colors ${active === h.id ? "text-foreground" : "text-foreground-tertiary hover:text-foreground-secondary"}`}
                >
                  {h.text}
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </aside>
  );
}
