"use client";

import { useEffect, useState } from "react";
import { ChartTip, EASE, fmt, useReducedMotion, useShown, useWidth, type Fmt } from "./chart-core";

const pctOf = (part: number, total: number) => (total ? part / total : 0);

/**
 * Marks its children with data-shown once they scroll into view, so CSS can play their entrance
 * (bars growing, rows rising). See .in-view in globals.css.
 */
export function InView({ children, className = "", as: Tag = "div" }: { children: React.ReactNode; className?: string; as?: "div" | "ul" | "ol" }) {
  const [ref, shown] = useShown<HTMLDivElement & HTMLUListElement & HTMLOListElement>();
  return (
    <Tag ref={ref} data-shown={shown ? "" : undefined} className={`in-view ${className}`}>
      {children}
    </Tag>
  );
}

/**
 * A number that counts up from zero the first time it scrolls into view. The real number is in
 * the page from the start (and stays put where motion is reduced).
 */
export function CountUp({ value, format = "count", suffix = "", className }: { value: number; format?: Fmt; suffix?: string; className?: string }) {
  const [ref, shown] = useShown<HTMLSpanElement>();
  const reduced = useReducedMotion();
  const [shownValue, setShownValue] = useState(value);
  useEffect(() => {
    if (!shown || reduced) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      setShownValue(value * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [shown, reduced, value]);
  return (
    <span ref={ref} className={`tabular-nums ${className ?? ""}`}>
      <span aria-hidden>
        {fmt(shownValue, format)}
        {suffix}
      </span>
      <span className="sr-only">
        {fmt(value, format)}
        {suffix}
      </span>
    </span>
  );
}

/**
 * One bar split into parts (approved, denied, still waiting). It grows in from the left; each
 * part shows its count and share on hover or tap.
 */
export function SplitBar({
  parts,
  label,
  format = "count",
  size = "md",
}: {
  parts: { label: string; value: number; color: string }[];
  label: string;
  format?: Fmt;
  size?: "sm" | "md";
}) {
  const [boxRef, width] = useWidth<HTMLDivElement>();
  const [seen, shown] = useShown<HTMLDivElement>();
  const reduced = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const total = parts.reduce((n, p) => n + p.value, 0);
  const visible = parts.map((p, i) => ({ ...p, i, share: pctOf(p.value, total) })).filter((p) => p.share >= 0.004);
  const starts = visible.map((_, k) => visible.slice(0, k).reduce((s, p) => s + p.share, 0));
  const shownNow = shown || reduced;
  const h = size === "sm" ? "h-2" : "h-3";

  return (
    <div ref={seen} className="relative">
      <div
        ref={boxRef}
        role="img"
        aria-label={`${label}: ${visible.map((p) => `${p.label} ${fmt(p.value, format)} (${fmt(p.share, "pct1")})`).join(", ")}`}
        className={`flex ${h} gap-0.5 overflow-hidden rounded-full`}
        style={{ transform: `scaleX(${shownNow ? 1 : 0})`, transformOrigin: "left", transition: reduced ? "none" : `transform 900ms ${EASE}` }}
        onPointerLeave={(e) => e.pointerType !== "touch" && setHover(null)}
      >
        {visible.map((p) => (
          <span
            key={p.label}
            className="h-full cursor-default transition-opacity duration-150 first:rounded-l-full last:rounded-r-full"
            style={{ width: `${p.share * 100}%`, minWidth: 3, background: p.color, opacity: hover !== null && hover !== p.i ? 0.4 : 1 }}
            onPointerEnter={() => setHover(p.i)}
            onPointerDown={() => setHover((x) => (x === p.i ? null : p.i))}
          />
        ))}
      </div>
      {hover !== null && width !== null && visible.some((p) => p.i === hover) && (
        <ChartTip
          x={(starts[visible.findIndex((p) => p.i === hover)] + visible.find((p) => p.i === hover)!.share / 2) * width}
          y={18}
          width={width}
          title={parts[hover].label}
          rows={
            format === "pct" || format === "pct1"
              ? [{ label: "Share", value: fmt(pctOf(parts[hover].value, total), format), color: parts[hover].color }]
              : [
                  { label: "Cases", value: fmt(parts[hover].value, format), color: parts[hover].color },
                  { label: "Share", value: fmt(pctOf(parts[hover].value, total), "pct1"), muted: true },
                ]
          }
        />
      )}
    </div>
  );
}

/**
 * A ring split into slices with the total in the middle. Pointing at a slice (or its row in the
 * list beside it) swaps the middle for that slice's count and share. Slices sweep in on view.
 */
export function Donut({
  slices,
  total,
  totalLabel,
  head,
  caption,
}: {
  slices: { label: string; value: number; color: string }[];
  total: number;
  totalLabel: string;
  head: string;
  caption: string;
}) {
  const [seen, shown] = useShown<HTMLDivElement>();
  const reduced = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);
  const r = 52;
  const length = 2 * Math.PI * r;
  const shares = slices.map((s) => pctOf(s.value, total));
  const shownNow = shown || reduced;
  const focus = hover === null ? null : slices[hover];

  return (
    <div ref={seen} className="mt-3 flex flex-col items-center gap-5 sm:flex-row sm:items-center">
      <div className="relative size-40 shrink-0">
        <svg viewBox="0 0 128 128" className="size-full -rotate-90" aria-hidden onPointerLeave={() => setHover(null)}>
          <circle cx="64" cy="64" r={r} fill="none" stroke="#EAF1FC" strokeWidth="14" />
          {slices.map((s, i) => {
            if (s.value <= 0) return null;
            const offset = shares.slice(0, i).reduce((sum, x) => sum + x * length, 0);
            const dash = Math.max(0, shares[i] * length - 2);
            return (
              <circle
                key={s.label}
                cx="64"
                cy="64"
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={hover === i ? 18 : 14}
                strokeDasharray={`${shownNow ? dash : 0} ${length}`}
                strokeDashoffset={-offset}
                opacity={hover !== null && hover !== i ? 0.45 : 1}
                className="cursor-default"
                style={{ transition: reduced ? "none" : `stroke-dasharray 900ms ${EASE} ${i * 120}ms, stroke-width 150ms, opacity 150ms` }}
                onPointerEnter={() => setHover(i)}
                onPointerDown={() => setHover((h) => (h === i ? null : i))}
              />
            );
          })}
        </svg>
        <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <span className="text-h3 text-midnight tabular-nums">{focus ? fmt(pctOf(focus.value, total), "pct") : fmt(total, "count")}</span>
          <span className="text-caption leading-4 text-slate">{focus ? focus.label : totalLabel}</span>
        </div>
      </div>
      <table className="w-full text-small">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="text-caption text-slate">
            <th scope="col" className="pb-1.5 text-left font-normal">
              {head}
            </th>
            <th scope="col" className="pb-1.5 text-right font-normal">
              Cases
            </th>
            <th scope="col" className="pb-1.5 text-right font-normal">
              Share
            </th>
          </tr>
        </thead>
        <tbody>
          {slices.map((s, i) => (
            <tr
              key={s.label}
              className={`transition-colors duration-150 ${hover === i ? "bg-ice" : ""}`}
              onPointerEnter={() => setHover(i)}
              onPointerLeave={() => setHover(null)}
            >
              <th scope="row" className="rounded-l-md py-1.5 pl-1.5 text-left font-normal text-midnight">
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: s.color }} />
                  {s.label}
                </span>
              </th>
              <td className="py-1.5 text-right font-medium text-midnight tabular-nums">{fmt(s.value, "count")}</td>
              <td className="rounded-r-md py-1.5 pr-1.5 text-right text-slate tabular-nums">{fmt(shares[i], "pct")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
