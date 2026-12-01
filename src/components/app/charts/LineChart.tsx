"use client";

import { useId } from "react";
import { ChartTip, EASE, fmt, niceScale, useHoverIndex, useReducedMotion, useShown, useWidth, type Fmt } from "./chart-core";

export type LineSeries = {
  key: string;
  label: string;
  color: string;
  /** One value per column; null where there is none (a day still to come). */
  values: (number | null)[];
  dashed?: boolean;
  /** A soft fill under the line. */
  area?: boolean;
};

const FONT = 11;

/**
 * A line chart that fits its box and answers on hover: a crosshair over the nearest column, a
 * dot on every line there and a card with each series' value. Lines draw in from the left the
 * first time the chart scrolls into view (still where motion is reduced). Arrow keys step
 * through the columns once the chart has focus.
 */
export function LineChart({
  series,
  titles,
  ticks,
  format,
  axisFormat = format,
  yMin,
  yMax,
  yStep,
  height = 220,
  label,
  notes,
  marks = [],
  dots = false,
  pulse,
}: {
  series: LineSeries[];
  /** The hover card's heading for each column ("Day 16", "Apr–Jun 2026"). */
  titles: string[];
  /** Columns to label on the x axis. */
  ticks: { i: number; label: string }[];
  format: Fmt;
  axisFormat?: Fmt;
  yMin?: number;
  yMax?: number;
  /** Gridline step when yMin and yMax are given. */
  yStep?: number;
  height?: number;
  /** What the chart shows, for screen readers. */
  label: string;
  /** An extra line at the foot of the hover card, per column. */
  notes?: (string | null)[];
  /** Dashed reference lines with a label, such as the 30- and 90-day marks. */
  marks?: { i: number; label: string }[];
  /** A dot on every point (for a few points, like quarters). */
  dots?: boolean;
  /** The series whose last point gets a soft pulse: "where we are now". */
  pulse?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const [boxRef, width] = useWidth<HTMLDivElement>();
  const [seen, shown] = useShown<HTMLDivElement>();
  const reduced = useReducedMotion();
  const n = titles.length;

  const all = series.flatMap((s) => s.values.filter((v): v is number => v !== null));
  const scale = yMax === undefined ? niceScale(Math.max(...all, 0)) : null;
  const lo = yMin ?? 0;
  const hi = yMax ?? scale!.top;
  const yTicks = scale ? scale.ticks : yStep ? Array.from({ length: Math.round((hi - lo) / yStep) + 1 }, (_, k) => lo + k * yStep) : [lo, (lo + hi) / 2, hi];

  const w = width ?? 0;
  const left = Math.max(...yTicks.map((t) => fmt(t, axisFormat).length)) * 6.6 + 12;
  const pad = { left, right: 12, top: 14, bottom: 28 };
  const innerW = Math.max(1, w - pad.left - pad.right);
  const innerH = height - pad.top - pad.bottom;
  const x = (i: number) => pad.left + (n > 1 ? (i / (n - 1)) * innerW : innerW / 2);
  const y = (v: number) => pad.top + (1 - (v - lo) / (hi - lo || 1)) * innerH;
  const { index, handlers } = useHoverIndex(n, (px) => Math.round(((px - pad.left) / innerW) * (n - 1)), boxRef);

  const paths = series.map((s) => {
    let d = "";
    let started = false;
    s.values.forEach((v, i) => {
      if (v === null) {
        started = false;
        return;
      }
      d += `${started ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
      started = true;
    });
    const lastI = s.values.findLastIndex((v) => v !== null);
    const firstI = s.values.findIndex((v) => v !== null);
    const area = s.area && lastI > firstI ? `${d}L${x(lastI)},${y(lo)}L${x(firstI)},${y(lo)}Z` : null;
    return { s, d, area, lastI };
  });

  const draw = reduced ? "none" : `transform 1200ms ${EASE}`;
  const shownNow = shown || reduced;

  return (
    <div ref={seen} className="relative">
      <div
        ref={boxRef}
        role="group"
        aria-label={`${label} Use the arrow keys to read each point.`}
        tabIndex={0}
        className="relative cursor-crosshair touch-pan-y rounded-lg outline-none select-none focus-visible:ring-2 focus-visible:ring-blue/40"
        style={{ height }}
        {...handlers}
      >
        {width !== null && (
          <svg width={w} height={height} className="block overflow-visible" aria-hidden>
            <defs>
              <clipPath id={`${uid}-reveal`}>
                <rect
                  x={0}
                  y={-10}
                  width={w}
                  height={height + 20}
                  style={{ transform: `scaleX(${shownNow ? 1 : 0})`, transformOrigin: "0 0", transition: draw }}
                />
              </clipPath>
              {series
                .filter((s) => s.area)
                .map((s) => (
                  <linearGradient key={s.key} id={`${uid}-fill-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={s.color} stopOpacity={0.2} />
                    <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
                  </linearGradient>
                ))}
            </defs>

            {yTicks.map((t) => (
              <g key={t}>
                <line x1={pad.left} x2={w - pad.right} y1={y(t)} y2={y(t)} stroke="#DDE6F0" strokeDasharray={t === lo ? undefined : "3 4"} />
                <text x={pad.left - 8} y={y(t) + 4} textAnchor="end" fontSize={FONT} fill="#516176" className="tabular-nums">
                  {fmt(t, axisFormat)}
                </text>
              </g>
            ))}
            {ticks.map((t) => (
              <text
                key={t.i}
                x={x(t.i)}
                y={height - 8}
                textAnchor={t.i === 0 && n > 1 ? "start" : t.i === n - 1 && n > 1 ? "end" : "middle"}
                fontSize={FONT}
                fill="#516176"
                opacity={index === null ? 1 : 0.35}
              >
                {t.label}
              </text>
            ))}

            {marks.map((m) => (
              <g key={m.i}>
                <line x1={x(m.i)} x2={x(m.i)} y1={pad.top} y2={y(lo)} stroke="#10223D" strokeOpacity={0.35} strokeDasharray="3 3" />
                <text x={x(m.i) - 5} y={pad.top + 10} textAnchor="end" fontSize={FONT} fontWeight={600} fill="#10223D">
                  {m.label}
                </text>
              </g>
            ))}

            <g clipPath={`url(#${uid}-reveal)`}>
              {paths.map(({ s, area }) => area && <path key={`a-${s.key}`} d={area} fill={`url(#${uid}-fill-${s.key})`} />)}
              {paths.map(({ s, d }) => (
                <path
                  key={s.key}
                  d={d}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={s.dashed ? 2 : 2.5}
                  strokeDasharray={s.dashed ? "5 5" : undefined}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              ))}
              {dots &&
                paths.flatMap(({ s }) =>
                  s.values.map(
                    (v, i) => v !== null && <circle key={`${s.key}-${i}`} cx={x(i)} cy={y(v)} r={3.5} fill={s.color} stroke="#FFFFFF" strokeWidth={2} />,
                  ),
                )}
            </g>

            {pulse &&
              paths
                .filter(({ s, lastI }) => s.key === pulse && lastI >= 0)
                .map(({ s, lastI }) => (
                  <g key="pulse" style={{ opacity: shownNow ? 1 : 0, transition: reduced ? "none" : "opacity 300ms ease 1100ms" }}>
                    {!reduced && (
                      <circle
                        cx={x(lastI)}
                        cy={y(s.values[lastI]!)}
                        r={5}
                        fill={s.color}
                        className="ping"
                        style={{ transformBox: "fill-box", transformOrigin: "center" }}
                      />
                    )}
                    <circle cx={x(lastI)} cy={y(s.values[lastI]!)} r={5} fill="#10223D" stroke="#FFFFFF" strokeWidth={2} />
                  </g>
                ))}

            {index !== null && (
              <g>
                <line x1={x(index)} x2={x(index)} y1={pad.top} y2={y(lo)} stroke="#516176" strokeOpacity={0.55} strokeDasharray="4 3" />
                {series.map((s) => {
                  const v = s.values[index];
                  return v === null || v === undefined ? null : (
                    <circle key={s.key} cx={x(index)} cy={y(v)} r={5} fill={s.color} stroke="#FFFFFF" strokeWidth={2.5} />
                  );
                })}
                <AxisChip x={x(index)} y={height - 22} text={ticks.find((t) => t.i === index)?.label ?? titles[index]} min={pad.left} max={w - pad.right} />
              </g>
            )}
          </svg>
        )}
        {width === null && <div aria-hidden className="skeleton h-full w-full opacity-40" />}
        {index !== null && width !== null && (
          <ChartTip
            x={x(index)}
            y={Math.min(...series.map((s) => (s.values[index] == null ? height : y(s.values[index]!)))) - 24}
            width={w}
            title={titles[index]}
            rows={series
              .filter((s) => s.values[index] !== null && s.values[index] !== undefined)
              .map((s) => ({ label: s.label, value: fmt(s.values[index]!, format), color: s.color, dashed: s.dashed }))}
            note={notes?.[index]}
          />
        )}
      </div>
      {/* sr-only on a <table> doesn't clip it (tables ignore its height), so the wrapper hides it. */}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">Point</th>
              {series.map((s) => (
                <th key={s.key} scope="col">
                  {s.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {titles.map((t, i) => (
              <tr key={t}>
                <th scope="row">{t}</th>
                {series.map((s) => (
                  <td key={s.key}>{s.values[i] == null ? "–" : fmt(s.values[i]!, format)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** The x-axis label under the crosshair, as a small chip (like the hover card's heading). */
export function AxisChip({ x, y, text, min, max }: { x: number; y: number; text: string; min: number; max: number }) {
  const w = text.length * 6.4 + 16;
  const left = Math.max(min - 8, Math.min(max + 8 - w, x - w / 2));
  return (
    <g>
      <rect x={left} y={y} width={w} height={20} rx={6} fill="#10223D" />
      <text x={left + w / 2} y={y + 14} textAnchor="middle" fontSize={FONT} fontWeight={600} fill="#FFFFFF">
        {text}
      </text>
    </g>
  );
}
