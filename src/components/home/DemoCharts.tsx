"use client";

import { useState } from "react";
import { delay } from "@/components/home/delay";

/*
 * Charts for the homepage demo, drawn like the case page's own charts and fed with made-up
 * cases. They grow in when seen (mo-* classes) and answer the mouse like the real ones.
 */

/** When 119 made-up decided cases like the example were decided, in 10-day groups from day 90. */
export const DECIDED = [3, 6, 10, 15, 22, 19, 15, 11, 8, 5, 3, 2];
const FIRST_DAY = 90;
const STEP = 10;
const LIKELY = 4; // days 130-139: the example's predicted day 138 (Jan 14)
const YOUR_DAY = 96;

const tip =
  "pointer-events-none absolute z-20 -translate-x-1/2 rounded-lg bg-midnight px-2.5 py-1.5 text-caption whitespace-nowrap text-white shadow-lg";

/** Bars of decided cases by day, with the example case's own day marked. Hover a bar for its count. */
export function DecisionBars({ height = "h-28" }: { height?: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const top = Math.max(...DECIDED);
  const span = DECIDED.length * STEP;
  const active = hover ?? LIKELY;
  return (
    <div className="relative">
      <div className={`relative flex ${height} items-end gap-1`} onMouseLeave={() => setHover(null)}>
        {/* The example case's day so far. */}
        <div className="pointer-events-none absolute inset-y-0 z-10 border-l-2 border-dashed border-teal" style={{ left: `${((YOUR_DAY - FIRST_DAY) / span) * 100}%` }}>
          <span className="absolute -top-1 left-1 rounded bg-teal px-1.5 py-0.5 text-caption font-semibold whitespace-nowrap text-white">You · day {YOUR_DAY}</span>
        </div>
        {DECIDED.map((n, i) => {
          const on = i === active;
          return (
            <div
              key={i}
              onMouseEnter={() => setHover(i)}
              className="relative flex h-full flex-1 cursor-crosshair items-end"
            >
              <span
                style={{ height: `${(n / top) * 100}%`, ...delay(i * 45) }}
                className={`mo-grow-y block w-full rounded-t-md transition-[background-color,opacity] duration-200 ${
                  on ? "bg-blue" : hover !== null ? "bg-blue/15" : "bg-blue/30"
                }`}
              />
              {hover === i && (
                <span className={`${tip} left-1/2`} style={{ bottom: `calc(${(n / top) * 100}% + 8px)` }}>
                  Day {FIRST_DAY + i * STEP}–{FIRST_DAY + i * STEP + STEP - 1}: <span className="font-semibold">{n} cases</span>
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex justify-between border-t border-border pt-1.5 text-caption text-slate">
        <span>Day {FIRST_DAY}</span>
        <span className={hover === null ? "font-semibold text-blue" : ""}>
          {hover === null ? "Most decided by day 130–139" : `${DECIDED[hover]} of ${DECIDED.reduce((a, b) => a + b, 0)} cases`}
        </span>
        <span>Day {FIRST_DAY + span}</span>
      </div>
    </div>
  );
}

/** Made-up approvals so far this month against last month, day by day. Hover to read a day. */
const LAST = [14, 31, 52, 70, 88, 109, 131, 150, 167, 189, 210, 228, 247, 265, 284, 301, 322, 340, 356, 378, 396, 415, 433, 452, 470, 488, 503, 521, 538, 552];
const THIS = [18, 39, 61, 84, 107, 131, 152, 176, 201, 224, 246, 270];

export function PaceChart() {
  const [day, setDay] = useState<number | null>(null);
  const W = 300;
  const H = 110;
  const max = 560;
  const x = (i: number) => (i / (LAST.length - 1)) * W;
  const y = (v: number) => H - (v / max) * H;
  const line = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = `${line(THIS)} L${x(THIS.length - 1)},${H} L0,${H} Z`;
  const shown = day ?? THIS.length - 1;

  return (
    <div className="relative">
      <div className="relative h-28">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="absolute inset-0 size-full cursor-crosshair overflow-visible"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setDay(Math.max(0, Math.min(LAST.length - 1, Math.round(((e.clientX - r.left) / r.width) * (LAST.length - 1)))));
        }}
        onMouseLeave={() => setDay(null)}
      >
        <defs>
          <linearGradient id="pace-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--brand-blue)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--brand-blue)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="var(--border)" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
        ))}
        <path d={line(LAST)} pathLength={1} fill="none" stroke="var(--text-muted)" strokeOpacity="0.45" strokeWidth="1.5" vectorEffect="non-scaling-stroke" className="mo-draw" />
        <path d={area} fill="url(#pace-fill)" className="mo-fade" style={delay(500)} />
        <path d={line(THIS)} pathLength={1} fill="none" stroke="var(--brand-blue)" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="mo-draw" style={delay(200)} />
        <line x1={x(shown)} x2={x(shown)} y1="0" y2={H} stroke="var(--brand-midnight)" strokeOpacity={day === null ? 0 : 0.25} vectorEffect="non-scaling-stroke" />
      </svg>
      {/* Dots in HTML so they stay round while the chart stretches. */}
      <span
        className="pointer-events-none absolute size-2.5 -translate-1/2 rounded-full border-2 border-slate/60 bg-white transition-[left,top] duration-150"
        style={{ left: `${(x(shown) / W) * 100}%`, top: `${(y(LAST[shown]) / H) * 100}%` }}
      />
      {shown < THIS.length && (
        <span
          className="pointer-events-none absolute size-3 -translate-1/2 rounded-full border-2 border-white bg-blue shadow transition-[left,top] duration-150"
          style={{ left: `${(x(shown) / W) * 100}%`, top: `${(y(THIS[shown]) / H) * 100}%` }}
        />
      )}
      </div>
      <div className="mt-1.5 flex items-center justify-between text-caption text-slate">
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 rounded bg-blue" /> This month
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-3 rounded bg-slate/45" /> Last month
          </span>
        </span>
        <span className="font-semibold text-midnight tabular-nums">
          Day {shown + 1}: {shown < THIS.length ? `${THIS[shown]} vs ${LAST[shown]}` : `${LAST[shown]} last month`}
        </span>
      </div>
    </div>
  );
}

/** How made-up recent decisions went. Hover a part of the ring. */
const OUTCOMES = [
  { label: "Approved", share: 91, color: "var(--brand-teal)", text: "text-teal" },
  { label: "Denied", share: 6, color: "var(--status-error)", text: "text-red" },
  { label: "Withdrawn", share: 3, color: "var(--text-muted)", text: "text-slate" },
];

export function OutcomeRing() {
  const [hover, setHover] = useState<number | null>(null);
  const active = OUTCOMES[hover ?? 0];
  const starts = OUTCOMES.map((_, i) => OUTCOMES.slice(0, i).reduce((a, o) => a + o.share, 0));
  return (
    <div className="flex items-center gap-5">
      <div className="relative size-28 shrink-0">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90">
          <circle cx="50" cy="50" r="38" fill="none" stroke="var(--brand-cloud)" strokeWidth="12" />
          {OUTCOMES.map((o, i) => {
            const dash = `${o.share - 1.2} ${100 - o.share + 1.2}`;
            const offset = -starts[i];
            return (
              <circle
                key={o.label}
                cx="50"
                cy="50"
                r="38"
                fill="none"
                pathLength={100}
                stroke={o.color}
                strokeWidth={hover === i ? 16 : 12}
                strokeDasharray={dash}
                strokeDashoffset={offset}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
                className="mo-fade cursor-pointer transition-[stroke-width] duration-200"
                style={{ ...delay(200 + i * 200), opacity: hover !== null && hover !== i ? 0.35 : undefined }}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-title tabular-nums ${active.text}`}>{active.share}%</span>
          <span className="text-caption text-slate">{active.label}</span>
        </div>
      </div>
      <ul className="space-y-1.5 text-caption">
        {OUTCOMES.map((o, i) => (
          <li
            key={o.label}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
            className={`flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-0.5 transition-colors ${hover === i ? "bg-cloud" : ""}`}
          >
            <span className="size-2 rounded-full" style={{ background: o.color }} />
            <span className="text-midnight">{o.label}</span>
            <span className="text-slate tabular-nums">{o.share}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
