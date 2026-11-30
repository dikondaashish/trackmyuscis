"use client";

import { useEffect, useRef, useState } from "react";
import { focusRing } from "@/lib/ui";

/**
 * The parts of a case page as a row of tabs that stays at the top while scrolling. The part in
 * view is marked, so a long page reads as a few clear sections instead of one long list.
 */
export function CaseSectionNav({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const list = useRef<HTMLUListElement>(null);

  // On a phone the row scrolls sideways: keep the current tab in view.
  useEffect(() => {
    const row = list.current;
    const tab = row?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!row || !tab) return;
    const left = tab.offsetLeft - row.offsetLeft;
    if (left < row.scrollLeft || left + tab.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollTo({ left: Math.max(0, left - 16), behavior: "smooth" });
  }, [active]);

  useEffect(() => {
    const targets = items.flatMap((i) => document.getElementById(i.id) ?? []);
    // The current section is the last one whose top has passed under this bar; at the very end, the last one.
    let frame = 0;
    const update = () => {
      frame = 0;
      const atEnd = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const passed = targets.filter((t) => t.getBoundingClientRect().top <= 140);
      const current = atEnd ? targets[targets.length - 1] : (passed[passed.length - 1] ?? targets[0]);
      if (current) setActive(current.id);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  if (items.length < 3) return null;

  return (
    <nav
      aria-label="Parts of this case"
      className="no-print sticky top-14 z-30 -mx-4 mt-4 border-b border-border bg-cloud/90 px-4 backdrop-blur-md sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-8 lg:px-8"
    >
      <ul ref={list} className="flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item) => {
          const current = item.id === active;
          return (
            <li key={item.id} className="shrink-0 first:-ml-2">
              <a
                href={`#${item.id}`}
                aria-current={current ? "location" : undefined}
                onClick={() => setActive(item.id)}
                className={`relative flex min-h-11 items-center rounded-md px-2 text-small font-medium whitespace-nowrap transition-colors duration-200 ${focusRing} ${
                  current ? "text-midnight" : "text-slate hover:text-midnight"
                }`}
              >
                {item.label}
                <span
                  aria-hidden
                  className={`absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-blue transition-opacity duration-200 ${current ? "opacity-100" : "opacity-0"}`}
                />
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** One part of the case page: a heading with a short line under it, then its panels. */
export function CaseGroup({
  id,
  title,
  lead,
  badge,
  grid,
  children,
}: {
  id: string;
  title: string;
  lead?: string;
  badge?: React.ReactNode;
  /** Lay the panels out two to a row on wide screens (charts); wide ones span both. */
  grid?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-32 flex-col gap-4 lg:scroll-mt-16">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 id={`${id}-title`} className="text-title text-midnight">
            {title}
          </h2>
          {badge}
        </div>
        {lead && <p className="mt-0.5 max-w-prose text-small text-slate">{lead}</p>}
      </div>
      {grid ? <div className="grid gap-4 xl:grid-cols-2 [&>*]:min-w-0">{children}</div> : children}
    </section>
  );
}
