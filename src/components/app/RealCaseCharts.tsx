import type { Band, CaseCharts } from "@/lib/case-charts";
import { appPanel } from "@/lib/ui";

const count = new Intl.NumberFormat("en-US");
const monthName = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
const pct = (part: number) => `${Math.round(part * 100)}%`;

/** Light to dark blue, one step per speed band (fast to slow). Text on the two darkest is white. */
const SHADES = ["#C9D8F4", "#93B2EA", "#5D88DB", "#285AC7", "#10223D"];
const shadeFor = (i: number, n: number) => SHADES[Math.round((i / Math.max(1, n - 1)) * (SHADES.length - 1))];

type Grid = { bands: Band[]; rows: { month: string; cases: number; approved: number; cells: number[] }[] };

/**
 * Charts from real tracked cases of the same kind: how long approved cases took (ring and
 * spread, with the person's own day marked) and how each receipt month's approvals were spread.
 */
export function RealCaseCharts({ name, premium, charts, grid }: { name: string; premium: boolean; charts: CaseCharts | null; grid: Grid | null }) {
  const clock = premium ? "after premium processing started" : "after USCIS received the case";
  return (
    <section aria-labelledby="charts-title" className={appPanel}>
      <h2 id="charts-title" className="text-caption font-medium text-slate">
        How long real cases took
      </h2>
      <p className="mt-2 max-w-prose text-small text-slate">
        Approved {name} cases on {premium ? "premium" : "regular"} processing that we track. Days count {clock}.
      </p>

      {charts && (
        <>
          <dl className="mt-4 grid gap-3 sm:grid-cols-3">
            <Tile label="Half were approved by" value={`${charts.median} days`} tone />
            <Tile label="Middle half" value={`${charts.middle[0]}–${charts.middle[1]} days`} />
            <Tile label={charts.waited === null ? "Approved cases" : "Your case so far"} value={charts.waited === null ? count.format(charts.approved) : `${charts.waited} days`} />
          </dl>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Ring charts={charts} />
            <Spread charts={charts} />
          </div>
        </>
      )}
      {grid && <MonthGrid grid={grid} premium={premium} />}

      <p className="mt-4 text-caption text-slate">
        {charts ? `From ${count.format(charts.approved)} approved cases. ` : ""}Cases still waiting aren&apos;t in these charts, so they lean toward the faster
        ones. They show what happened to other cases, not your chances.
      </p>
    </section>
  );
}

function Tile({ label, value, tone }: { label: string; value: string; tone?: boolean }) {
  return (
    <div className={`rounded-xl border p-3 ${tone ? "border-ice bg-ice" : "border-border bg-cloud"}`}>
      <dt className="text-caption text-slate">{label}</dt>
      <dd className="mt-0.5 text-title text-midnight tabular-nums">{value}</dd>
    </div>
  );
}

/** Round chart: approved cases split by how long they took, with the same numbers as a list beside it. */
function Ring({ charts }: { charts: CaseCharts }) {
  const r = 52;
  const length = 2 * Math.PI * r;
  const gap = 2;
  const n = charts.ring.length;
  const shares = charts.ring.map((slice) => slice.cases / charts.approved);
  const arcs = charts.ring.map((slice, i) => ({
    ...slice,
    i,
    share: shares[i],
    dash: Math.max(0, shares[i] * length - gap),
    offset: shares.slice(0, i).reduce((sum, x) => sum + x * length, 0),
  }));
  return (
    <div className="rounded-xl border border-border p-4">
      <h3 className="text-small font-semibold text-midnight">By time to approval</h3>
      <div className="mt-3 flex flex-col items-center gap-4 sm:flex-row sm:items-center">
        <svg viewBox="0 0 128 128" className="size-36 shrink-0 -rotate-90" role="img" aria-label={arcs.map((a) => `${a.band.label}: ${pct(a.share)}`).join(", ")}>
          <circle cx="64" cy="64" r={r} fill="none" stroke="#EAF1FC" strokeWidth="14" />
          {arcs
            .filter((a) => a.cases > 0)
            .map((a) => (
              <circle
                key={a.band.label}
                cx="64"
                cy="64"
                r={r}
                fill="none"
                stroke={shadeFor(a.i, n)}
                strokeWidth="14"
                strokeDasharray={`${a.dash} ${length}`}
                strokeDashoffset={-a.offset}
              >
                <title>{`${a.band.label}: ${count.format(a.cases)} cases (${pct(a.share)})`}</title>
              </circle>
            ))}
          <text x="64" y="62" textAnchor="middle" className="rotate-90 fill-midnight text-[20px] font-semibold" style={{ transformOrigin: "64px 64px" }}>
            {count.format(charts.approved)}
          </text>
          <text x="64" y="78" textAnchor="middle" className="rotate-90 fill-slate text-[10px]" style={{ transformOrigin: "64px 64px" }}>
            approved
          </text>
        </svg>
        <table className="w-full text-small">
          <caption className="sr-only">Approved cases by time to approval</caption>
          <thead>
            <tr className="text-caption text-slate">
              <th scope="col" className="pb-1 text-left font-normal">
                Took
              </th>
              <th scope="col" className="pb-1 text-right font-normal">
                Cases
              </th>
              <th scope="col" className="pb-1 text-right font-normal">
                Share
              </th>
            </tr>
          </thead>
          <tbody>
            {arcs.map((a) => (
              <tr key={a.band.label}>
                <th scope="row" className="py-1 text-left font-normal text-midnight">
                  <span className="inline-flex items-center gap-2">
                    <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: shadeFor(a.i, n) }} />
                    {a.band.label}
                  </span>
                </th>
                <td className="py-1 text-right font-medium text-midnight tabular-nums">{count.format(a.cases)}</td>
                <td className="py-1 text-right text-slate tabular-nums">{pct(a.share)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** Bars: approvals per few days, with the bar holding the person's own day marked. */
function Spread({ charts }: { charts: CaseCharts }) {
  const max = Math.max(...charts.bins.map((b) => b.cases), 1);
  const mine = charts.waited === null ? null : Math.floor(charts.waited / charts.binDays) * charts.binDays;
  const first = charts.bins[0].from;
  const last = charts.bins.at(-1)!.from + charts.binDays - 1;
  return (
    <div className="rounded-xl border border-border p-4">
      <h3 className="text-small font-semibold text-midnight">Approvals by day</h3>
      <p className="text-caption text-slate">Each bar is {charts.binDays} days.</p>
      <div className="relative mt-3">
        <div className="flex h-32 items-end gap-0.5 border-b border-border" role="img" aria-label={`Approvals by day, from day ${first} to day ${last}${mine !== null ? `; your case is at day ${charts.waited}` : ""}`}>
          {charts.bins.map((b) => {
            const you = b.from === mine;
            return (
              <div key={b.from} className="group relative flex h-full flex-1 items-end">
                <div
                  className={`w-full rounded-t-[3px] ${you ? "bg-midnight" : "bg-blue/45 group-hover:bg-blue"}`}
                  style={{ height: `${Math.max(b.cases ? 3 : 0, (b.cases / max) * 100)}%` }}
                />
                <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-md bg-midnight px-2 py-1 text-caption whitespace-nowrap text-white group-hover:block">
                  Days {b.from}–{b.from + charts.binDays - 1}: {count.format(b.cases)}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-1 flex justify-between text-caption text-slate tabular-nums">
          <span>Day {first}</span>
          <span>Day {last}</span>
        </div>
      </div>
      {charts.byYourDay !== null && (
        <p className="mt-2 flex items-start gap-2 text-small text-midnight">
          <span aria-hidden className="mt-1.5 size-2.5 shrink-0 rounded-full bg-midnight" />
          <span>
            You: day {charts.waited}. <span className="font-semibold">{pct(charts.byYourDay)}</span> of approved cases took this long or less.
          </span>
        </p>
      )}
    </div>
  );
}

/** Rows are the months USCIS received the cases; each cell counts approvals in one speed band, shaded by count. */
function MonthGrid({ grid, premium }: { grid: Grid; premium: boolean }) {
  const max = Math.max(1, ...grid.rows.flatMap((r) => r.cells));
  const level = (v: number) => (v === 0 ? -1 : Math.min(SHADES.length - 1, Math.floor((v / max) * SHADES.length)));
  return (
    <div className="mt-4 rounded-xl border border-border p-4">
      <h3 className="text-small font-semibold text-midnight">Approvals by month {premium ? "premium started" : "received"}</h3>
      <p className="text-caption text-slate">How each month&apos;s approvals were spread across speeds. Darker means more cases, not slower.</p>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[28rem] table-fixed border-separate border-spacing-1 text-small">
          <caption className="sr-only">Approved cases by month and time to approval</caption>
          <thead>
            <tr className="text-caption text-slate">
              <th scope="col" className="w-20 text-left font-normal">
                Month
              </th>
              {grid.bands.map((b) => (
                <th key={b.label} scope="col" className="font-normal">
                  {b.label.replace(" days", "")}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.rows.map((r) => (
              <tr key={r.month}>
                <th scope="row" className="pr-2 text-left font-medium whitespace-nowrap text-midnight">
                  {monthName.format(Date.parse(`${r.month}-01T00:00:00Z`))}
                </th>
                {r.cells.map((v, i) => {
                  const l = level(v);
                  return (
                    <td
                      key={grid.bands[i].label}
                      title={`${grid.bands[i].label}: ${count.format(v)} of ${count.format(r.approved)} approved`}
                      className={`h-8 rounded-md text-center tabular-nums ${l < 0 ? "bg-cloud text-slate" : l >= 3 ? "font-semibold text-white" : "font-medium text-midnight"}`}
                      style={l >= 0 ? { background: SHADES[l] } : undefined}
                    >
                      {count.format(v)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-caption text-slate">
        Fewer
        {SHADES.map((s) => (
          <span key={s} aria-hidden className="h-2.5 w-5 rounded-sm" style={{ background: s }} />
        ))}
        More cases
      </div>
    </div>
  );
}
