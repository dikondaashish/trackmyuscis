"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * Shared pieces for the case-page charts: number formats (passed by name, since charts are
 * client components fed from the server), size and in-view hooks, and the hover card.
 */

export type Fmt = "count" | "compact" | "pct" | "pct1" | "days";

const countF = new Intl.NumberFormat("en-US");
const compactF = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export function fmt(n: number, f: Fmt) {
  switch (f) {
    case "count":
      return countF.format(Math.round(n));
    case "compact":
      return compactF.format(n);
    case "pct":
      return `${Math.round(n * 100)}%`;
    case "pct1":
      return `${(n * 100).toFixed(1)}%`;
    case "days":
      return `${Math.round(n)} ${Math.round(n) === 1 ? "day" : "days"}`;
  }
}

/** A round step (1, 2, 2.5 or 5 times a power of ten) and the top of the axis it gives. */
export function niceScale(max: number, lines = 4) {
  if (!(max > 0)) return { step: 1, top: lines, ticks: Array.from({ length: lines + 1 }, (_, i) => i) };
  const raw = max / lines;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) ?? 10 * power;
  const top = Math.ceil(max / step - 1e-9) * step;
  const ticks: number[] = [];
  for (let t = 0; t <= top + step / 2; t += step) ticks.push(t);
  return { step, top, ticks };
}

/** The element's width in pixels, kept up to date; null until it has been measured. */
export function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(change: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}

/** True when the person asked their device for less motion. */
export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(motionQuery).matches,
    () => false,
  );
}

/** True once the element has come a little way into view; it stays true. */
export function useShown<T extends Element>() {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, shown] as const;
}

/** Brand easing, as used by the CSS motion in globals.css. */
export const EASE = "cubic-bezier(0.2, 0.7, 0.2, 1)";

export type TipRow = { label: string; value: string; color?: string; dashed?: boolean; muted?: boolean };

/**
 * The card that follows the pointer over a chart: a heading (the day, quarter or band) and one
 * row per series with its colour. It sits beside the crosshair and flips sides past the middle.
 */
export function ChartTip({ x, y, width, title, rows, note }: { x: number; y: number; width: number; title: string; rows: TipRow[]; note?: string | null }) {
  const right = x > width / 2;
  return (
    <div
      aria-live="polite"
      className="pointer-events-none absolute z-20 w-max max-w-64 overflow-hidden rounded-lg border border-border bg-white text-small shadow-[0_14px_36px_-14px_rgb(16_34_61/0.35)]"
      style={{
        top: Math.max(0, y),
        ...(right ? { right: width - x + 14 } : { left: x + 14 }),
      }}
    >
      <p className="border-b border-border bg-cloud px-3 py-1.5 text-caption font-semibold text-midnight">{title}</p>
      <ul className="flex flex-col gap-1 px-3 py-2">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center justify-between gap-5">
            <span className={`inline-flex items-center gap-2 ${r.muted ? "text-slate" : "text-midnight"}`}>
              {r.color && (
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-full"
                  style={r.dashed ? { border: `2px dashed ${r.color}`, background: "transparent" } : { background: r.color }}
                />
              )}
              {r.label}
            </span>
            <span className="font-semibold text-midnight tabular-nums">{r.value}</span>
          </li>
        ))}
      </ul>
      {note && <p className="border-t border-border px-3 py-1.5 text-caption text-slate">{note}</p>}
    </div>
  );
}

/** Legend for a chart: a swatch per series (a dashed stroke for a dashed line). */
export function Legend({ items }: { items: { label: string; color: string; dashed?: boolean; line?: boolean }[] }) {
  return (
    <ul className="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-slate">
      {items.map((i) => (
        <li key={i.label} className="inline-flex items-center gap-1.5">
          {i.line || i.dashed ? (
            <span aria-hidden className="w-4 border-t-2" style={{ borderColor: i.color, borderStyle: i.dashed ? "dashed" : "solid" }} />
          ) : (
            <span aria-hidden className="size-2.5 rounded-sm" style={{ background: i.color }} />
          )}
          {i.label}
        </li>
      ))}
    </ul>
  );
}

/**
 * Pointer and keyboard handling shared by the charts: which column is under the pointer, arrow
 * keys to step through it, and a tap elsewhere to close it on a touch screen.
 */
export function useHoverIndex(count: number, indexAt: (px: number) => number, boxRef: React.RefObject<HTMLElement | null>) {
  const [index, setIndex] = useState<number | null>(null);
  const touch = useRef(false);

  useEffect(() => {
    if (index === null) return;
    const close = (e: PointerEvent) => {
      if (touch.current && boxRef.current && !boxRef.current.contains(e.target as Node)) setIndex(null);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [index, boxRef]);

  const at = (e: React.PointerEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return Math.max(0, Math.min(count - 1, indexAt(e.clientX - rect.left)));
  };

  const handlers = {
    onPointerMove: (e: React.PointerEvent) => {
      touch.current = e.pointerType === "touch";
      setIndex(at(e));
    },
    onPointerDown: (e: React.PointerEvent) => {
      touch.current = e.pointerType === "touch";
      setIndex(at(e));
    },
    onPointerLeave: () => {
      if (!touch.current) setIndex(null);
    },
    onFocus: () => setIndex((i) => i ?? count - 1),
    onBlur: () => setIndex(null),
    onKeyDown: (e: React.KeyboardEvent) => {
      const move: Record<string, (i: number) => number> = {
        ArrowLeft: (i) => i - 1,
        ArrowRight: (i) => i + 1,
        Home: () => 0,
        End: () => count - 1,
      };
      if (e.key === "Escape") return setIndex(null);
      if (!move[e.key]) return;
      e.preventDefault();
      setIndex((i) => Math.max(0, Math.min(count - 1, move[e.key](i ?? count - 1))));
    },
  };
  return { index, handlers };
}
