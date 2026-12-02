"use client";

import { useEffect, useRef, useState } from "react";
import { focusRing } from "@/lib/ui";

/**
 * The parts of a case page as a row of tabs that stays at the top while scrolling. The part in
 * view is marked with a bar that slides from tab to tab, so a long page reads as a few clear
 * sections instead of one long list.
 */
export function CaseSectionNav({ items }: { items: { id: string; label: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const [marker, setMarker] = useState<{ left: number; width: number } | null>(null);
  const list = useRef<HTMLUListElement>(null);

  // Put the marker under the current tab, and on a phone (where the row scrolls sideways) keep that tab in view.
  useEffect(() => {
    const row = list.current;
    if (!row) return;
    const place = () => {
      const tab = row.querySelector<HTMLElement>('[aria-current="location"]');
      if (!tab) return setMarker(null);
      setMarker({ left: tab.offsetLeft + 8, width: Math.max(0, tab.offsetWidth - 16) });
      if (tab.offsetLeft < row.scrollLeft || tab.offsetLeft + tab.offsetWidth > row.scrollLeft + row.clientWidth)
        row.scrollTo({ left: Math.max(0, tab.offsetLeft - 16), behavior: "smooth" });
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(row);
    return () => observer.disconnect();
  }, [active, items]);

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
      className="no-print sticky top-14 z-30 -mx-4 mt-5 border-b border-border bg-cloud/90 px-4 backdrop-blur-md sm:-mx-6 sm:px-6 lg:top-0 lg:-mx-8 lg:px-8"
    >
      <ul ref={list} className="relative -mx-2 flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item) => {
          const current = item.id === active;
          return (
            <li key={item.id} className="shrink-0">
              <a
                href={`#${item.id}`}
                aria-current={current ? "location" : undefined}
                onClick={() => setActive(item.id)}
                className={`flex min-h-11 items-center rounded-md px-2 text-small font-medium whitespace-nowrap transition-colors duration-200 ${focusRing} ${
                  current ? "text-midnight" : "text-slate hover:text-midnight"
                }`}
              >
                {item.label}
              </a>
            </li>
          );
        })}
        <li
          aria-hidden
          className="tab-marker pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full bg-blue"
          style={marker ? { translate: `${marker.left}px 0`, width: marker.width } : { opacity: 0, width: 0 }}
        />
      </ul>
    </nav>
  );
}

/**
 * Lets a block rise in the first time it scrolls into view. It starts visible; only once the
 * script has seen it sits below the screen is it hidden to wait (so nothing flashes, and a page
 * without scripts shows everything). Styles: [data-rise] in globals.css.
 */
function useRise<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [state, setState] = useState<"wait" | "in" | undefined>(undefined);
  useEffect(() => {
    const el = ref.current;
    if (!el || el.getBoundingClientRect().top < window.innerHeight) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setState("in");
        observer.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    // Hide and start watching in the same frame, well before it can be seen.
    const frame = requestAnimationFrame(() => {
      setState("wait");
      observer.observe(el);
    });
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);
  return [ref, state] as const;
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
  const [ref, rise] = useRise<HTMLElement>();
  return (
    <section ref={ref} data-rise={rise} id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-32 flex-col gap-4 lg:scroll-mt-16">
      <div>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h2 id={`${id}-title`} className="text-title text-midnight">
            {title}
          </h2>
          {badge}
        </div>
        {lead && <p className="mt-1 max-w-prose text-small text-slate">{lead}</p>}
      </div>
      {grid ? <div className="grid gap-4 xl:grid-cols-2 [&>*]:min-w-0">{children}</div> : children}
    </section>
  );
}

/** Any other block that should rise in on scroll (the reference panels at the end of the page). */
export function Rise({ className, children }: { className?: string; children: React.ReactNode }) {
  const [ref, rise] = useRise<HTMLDivElement>();
  return (
    <div ref={ref} data-rise={rise} className={className}>
      {children}
    </div>
  );
}
