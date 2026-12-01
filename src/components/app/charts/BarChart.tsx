"use client";

import { ChartTip, EASE, fmt, niceScale, useHoverIndex, useReducedMotion, useShown, useWidth, type Fmt, type TipRow } from "./chart-core";
import { AxisChip } from "./LineChart";

export type BarLayer = {
  key: string;
  label: string;
  color: string;
  /** Which bar in the column this layer stacks on (0 = first). Layers on the same bar stack in order. */
  bar?: number;
};

export type BarColumn = {
  /** The hover card's heading ("Nov 12", "Apr–Jun 2026", "Days 60–69"). */
  title: string;
  /** Label under the column, when it gets one. */
  tick?: string;
  /** One value per layer. */
  values: number[];
  /** Draws this column dark with a chip above it, such as "You". */
  mark?: string;
  note?: string | null;
};

const FONT = 11;
const MARK = "#10223D";

/** A bar with its top corners rounded (only the top of a stack is rounded). */
function bar(x: number, y: number, w: number, h: number, r: number) {
  if (h <= 0) return "";
  const k = Math.min(r, w / 2, h);
  return `M${x},${y + h}V${y + k}Q${x},${y} ${x + k},${y}H${x + w - k}Q${x + w},${y} ${x + w},${y + k}V${y + h}Z`;
}

/**
 * Columns of bars, stacked or side by side, that fit their box and answer on hover: the column
 * under the pointer lights up, the others dim, and a card lists every layer's count. Bars rise
 * from the axis one after another the first time the chart scrolls into view.
 */
export function BarChart({
  layers,
  columns,
  format = "count",
  axisFormat = format,
  height = 220,
  label,
  total,
}: {
  layers: BarLayer[];
  columns: BarColumn[];
  format?: Fmt;
  axisFormat?: Fmt;
  height?: number;
  label: string;
  /** Adds a total row to the hover card, with this label. */
  total?: string;
}) {
  const [boxRef, width] = useWidth<HTMLDivElement>();
  const [seen, shown] = useShown<HTMLDivElement>();
  const reduced = useReducedMotion();
  const n = columns.length;
  const bars = Math.max(...layers.map((l) => (l.bar ?? 0) + 1));

  const stackTop = (c: BarColumn, b: number) => layers.reduce((sum, l, i) => ((l.bar ?? 0) === b ? sum + (c.values[i] ?? 0) : sum), 0);
  const max = Math.max(0, ...columns.flatMap((c) => Array.from({ length: bars }, (_, b) => stackTop(c, b))));
  const { top, ticks } = niceScale(max);

  const w = width ?? 0;
  const pad = { left: Math.max(...ticks.map((t) => fmt(t, axisFormat).length)) * 6.6 + 12, right: 4, top: 22, bottom: 28 };
  const innerW = Math.max(1, w - pad.left - pad.right);
  const innerH = height - pad.top - pad.bottom;
  const slot = innerW / Math.max(1, n);
  const gap = 2;
  const barW = Math.max(2, Math.min(bars === 1 ? 40 : 30, (slot * (n > 20 ? 0.78 : 0.62) - gap * (bars - 1)) / bars));
  const y = (v: number) => pad.top + (1 - v / (top || 1)) * innerH;
  const base = y(0);
  const { index, handlers } = useHoverIndex(n, (px) => Math.floor((px - pad.left) / slot), boxRef);
  const shownNow = shown || reduced;
  const stagger = Math.min(40, 700 / Math.max(1, n));

  const tipRows = (c: BarColumn): TipRow[] => {
    const rows: TipRow[] = layers.map((l, i) => ({
      label: l.label,
      value: fmt(c.values[i] ?? 0, format),
      color: c.mark && layers.length === 1 ? MARK : l.color,
    }));
    if (total)
      rows.push({
        label: total,
        value: fmt(
          c.values.reduce((s, v) => s + (v ?? 0), 0),
          format,
        ),
        muted: true,
      });
    return rows;
  };

  return (
    <div ref={seen} className="relative">
      <div
        ref={boxRef}
        role="group"
        aria-label={`${label} Use the arrow keys to read each bar.`}
        tabIndex={0}
        className="relative touch-pan-y rounded-lg outline-none select-none focus-visible:ring-2 focus-visible:ring-blue/40"
        style={{ height }}
        {...handlers}
      >
        {width !== null && (
          <svg width={w} height={height} className="block overflow-visible" aria-hidden>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={pad.left} x2={w - pad.right} y1={y(t)} y2={y(t)} stroke="#DDE6F0" strokeDasharray={t === 0 ? undefined : "3 4"} />
                <text x={pad.left - 8} y={y(t) + 4} textAnchor="end" fontSize={FONT} fill="#516176" className="tabular-nums">
                  {fmt(t, axisFormat)}
                </text>
              </g>
            ))}
            {index !== null && <rect x={pad.left + slot * index + 1} y={pad.top - 8} width={slot - 2} height={base - pad.top + 8} rx={6} fill="#EAF1FC" />}

            {columns.map((c, ci) => {
              const groupW = barW * bars + gap * (bars - 1);
              const x0 = pad.left + slot * ci + (slot - groupW) / 2;
              const dim = index !== null && index !== ci;
              const shapes = Array.from({ length: bars }, (_, b) => {
                const own = layers.map((l, li) => ({ l, li })).filter(({ l }) => (l.bar ?? 0) === b);
                let sum = 0;
                const stackSum = stackTop(c, b);
                return own.map(({ l, li }) => {
                  const v = c.values[li] ?? 0;
                  if (v <= 0) return null;
                  const prev = sum;
                  sum += v;
                  const isTop = sum >= stackSum - 1e-9;
                  // A 2px gap of white between stacked parts, taken from the part above.
                  const bottom = y(prev) - (prev > 0 ? gap : 0);
                  const h = Math.max(1.5, bottom - y(sum));
                  const bx = x0 + b * (barW + gap);
                  return <path key={l.key} d={bar(bx, bottom - h, barW, h, isTop ? Math.min(4, barW / 3) : 0)} fill={c.mark ? MARK : l.color} />;
                });
              });
              return (
                <g
                  key={ci}
                  style={{
                    opacity: dim ? 0.45 : 1,
                    transform: `scaleY(${shownNow ? 1 : 0})`,
                    transformOrigin: `0 ${base}px`,
                    transition: reduced ? "opacity 150ms" : `opacity 150ms, transform 800ms ${EASE} ${ci * stagger}ms`,
                  }}
                >
                  {shapes}
                </g>
              );
            })}

            {columns.map((c, ci) => {
              if (!c.mark) return null;
              const cx = pad.left + slot * ci + slot / 2;
              const top = Math.min(...Array.from({ length: bars }, (_, b) => y(stackTop(c, b))));
              const chipW = c.mark.length * 6.6 + 14;
              return (
                <g key={`mark-${ci}`} style={{ opacity: shownNow ? 1 : 0, transition: reduced ? "none" : "opacity 300ms ease 700ms" }}>
                  <rect x={cx - chipW / 2} y={top - 24} width={chipW} height={18} rx={9} fill={MARK} />
                  <text x={cx} y={top - 11} textAnchor="middle" fontSize={FONT} fontWeight={600} fill="#FFFFFF">
                    {c.mark}
                  </text>
                </g>
              );
            })}

            {columns.map(
              (c, ci) =>
                c.tick && (
                  <text
                    key={`t-${ci}`}
                    x={pad.left + slot * ci + slot / 2}
                    y={height - 8}
                    textAnchor="middle"
                    fontSize={FONT}
                    fill="#516176"
                    opacity={index === null ? 1 : 0.35}
                  >
                    {c.tick}
                  </text>
                ),
            )}
            {index !== null && (
              <AxisChip
                x={pad.left + slot * index + slot / 2}
                y={height - 22}
                text={columns[index].tick ?? columns[index].title}
                min={pad.left}
                max={w - pad.right}
              />
            )}
          </svg>
        )}
        {width === null && <div aria-hidden className="skeleton h-full w-full opacity-40" />}
        {index !== null && width !== null && (
          <ChartTip
            x={pad.left + slot * index + slot / 2 + (slot > 60 ? slot / 4 : 0)}
            y={Math.min(...Array.from({ length: bars }, (_, b) => y(stackTop(columns[index], b)))) - 30}
            width={w}
            title={columns[index].title}
            rows={tipRows(columns[index])}
            note={columns[index].note}
          />
        )}
      </div>
      {/* sr-only on a <table> doesn't clip it (tables ignore its height), so the wrapper hides it. */}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">Column</th>
              {layers.map((l) => (
                <th key={l.key} scope="col">
                  {l.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {columns.map((c, ci) => (
              <tr key={ci}>
                <th scope="row">
                  {c.title}
                  {c.mark ? ` (${c.mark})` : ""}
                </th>
                {layers.map((l, li) => (
                  <td key={l.key}>{fmt(c.values[li] ?? 0, format)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
