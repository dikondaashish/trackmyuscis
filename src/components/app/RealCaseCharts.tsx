import type { Band, CaseCharts, outcomes } from "@/lib/case-charts";
import { ChartCard, Chip } from "@/components/app/charts/ChartCard";
import { BarChart } from "@/components/app/charts/BarChart";
import { CountUp, Donut, InView } from "@/components/app/charts/Pieces";
import { LockedChart, type GhostShape } from "@/components/app/Locked";

const count = new Intl.NumberFormat("en-US");
const monthName = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
const pct = (part: number) => `${Math.round(part * 100)}%`;

/** Light to dark blue, one step per speed band (fast to slow). Text on the two darkest is white. */
const SHADES = ["#C9D8F4", "#93B2EA", "#5D88DB", "#285AC7", "#10223D"];
const shadeFor = (i: number, n: number) => SHADES[Math.round((i / Math.max(1, n - 1)) * (SHADES.length - 1))];

type Grid = { bands: Band[]; rows: { month: string; cases: number; approved: number; switched: number; waiting: number; cells: number[] }[] };
type Outcomes = NonNullable<ReturnType<typeof outcomes>>;

/** Where a chart's decided cases came from, for the kinds of case we only hold decided cases of. */
export type DecidedFrom = { shared: number; tracked: number };

/**
 * Charts from real tracked cases of the same kind, as cards for the chart grid: the summary
 * numbers, how long approved cases took (ring, and bars with the person's own day marked), and
 * how each receipt month's approvals were spread.
 *
 * With `decided`, the cases are decided ones from the last 12 months (timelines people shared
 * publicly and cases tracked here) and every day counts from the day USCIS received the case.
 */
export function RealCaseCharts({
  name,
  premium,
  charts,
  grid,
  status,
  waited,
  decided,
}: {
  name: string;
  premium: boolean;
  charts: CaseCharts | null;
  grid: Grid | null;
  status: Outcomes | null;
  waited: number | null;
  decided?: DecidedFrom;
}) {
  const clock =
    premium && !decided
      ? "after premium processing started"
      : `after USCIS received the case${premium ? ", including any time before premium processing started" : ""}`;
  const from = decided
    ? [decided.shared > 0 && `${count.format(decided.shared)} community-reported`, decided.tracked > 0 && `${count.format(decided.tracked)} tracked here`]
        .filter(Boolean)
        .join(" and ")
    : "";
  return (
    <>
      {(charts || status) && (
        <ChartCard
          id="charts"
          wide
          title="How long real cases took"
          right={<Chip tone="info">{premium ? "Premium processing" : "Regular processing"}</Chip>}
          sub={
            decided
              ? `Approved ${name} cases decided in the last 12 months. Days count ${clock}.`
              : `${charts ? "Approved " : ""}${name} cases we track. Days count ${clock}.`
          }
          note={
            charts && decided
              ? `From ${count.format(charts.approved)} approved cases, of ${count.format(decided.shared + decided.tracked)} decided (${from}). Cases still waiting aren't in these charts, so they lean toward the faster ones. It shows what happened to other cases, not your chances.`
              : charts
                ? `From ${count.format(charts.approved)} approved cases. Cases still waiting aren't in the time charts, so they lean toward the faster ones. It shows what happened to other cases, not your chances.`
                : `Too few of these cases are approved yet to chart how long approval takes. That shows here once ${count.format(30)} are.`
          }
        >
          <dl className="grid gap-3 sm:grid-cols-3">
            {charts ? (
              <>
                <Tile label="Half were approved by" tone>
                  <CountUp value={charts.median} suffix=" days" />
                </Tile>
                <Tile label="Middle half took">
                  {charts.middle[0]}–{charts.middle[1]} days
                </Tile>
                <Tile label={charts.waited === null ? "Approved cases" : "Your case so far"}>
                  {charts.waited === null ? <CountUp value={charts.approved} /> : <CountUp value={charts.waited} suffix=" days" />}
                </Tile>
              </>
            ) : (
              status && (
                <>
                  <Tile label="Cases we track">
                    <CountUp value={status.total} />
                  </Tile>
                  <Tile label="Approved so far" tone>
                    <CountUp value={status.approved} />
                  </Tile>
                  {waited !== null && (
                    <Tile label="Your case so far">
                      <CountUp value={waited} suffix=" days" />
                    </Tile>
                  )}
                </>
              )
            )}
          </dl>
          {!charts && status && (
            <div className="mt-5">
              <p className="text-small font-semibold text-midnight">Where these cases are now</p>
              <Donut
                total={status.total}
                totalLabel="cases"
                caption="Tracked cases by where they are now"
                head="Now"
                slices={[
                  { label: "Approved", value: status.approved, color: "#087F79" },
                  { label: premium ? "Ended another way" : "Switched to premium or closed", value: status.ended, color: "#285AC7" },
                  { label: "Still waiting", value: status.waiting, color: "#C9D8F4" },
                ]}
              />
            </div>
          )}
        </ChartCard>
      )}

      {charts && (
        <>
          <ChartCard id="ring" title="By time to approval" sub="Approved cases, split by how long they took. Point at a slice.">
            <Donut
              total={charts.approved}
              totalLabel="approved"
              caption="Approved cases by time to approval"
              head="Took"
              slices={charts.ring.map((slice, i) => ({ label: slice.band.label, value: slice.cases, color: shadeFor(i, charts.ring.length) }))}
            />
          </ChartCard>
          <Spread charts={charts} />
        </>
      )}
      {grid && <MonthGrid grid={grid} premium={premium} />}
    </>
  );
}

function Tile({ label, tone, children }: { label: string; tone?: boolean; children: React.ReactNode }) {
  return (
    <div className={`rounded-xl border p-3 ${tone ? "border-blue/20 bg-ice" : "border-border bg-cloud"}`}>
      <dt className="text-caption text-slate">{label}</dt>
      <dd className="mt-0.5 text-h3 text-midnight tabular-nums">{children}</dd>
    </div>
  );
}

/** Bars: approvals per few days, with the bar holding the person's own day marked. */
function Spread({ charts }: { charts: CaseCharts }) {
  const tail = charts.tailFrom;
  const mine = charts.waited === null ? null : tail !== null && charts.waited >= tail ? tail : Math.floor(charts.waited / charts.binDays) * charts.binDays;
  const first = charts.bins[0].from;
  const every = Math.max(1, Math.ceil(charts.bins.length / 5));
  const lastBar = charts.bins.length - 1;
  return (
    <ChartCard
      id="spread"
      title="Approvals by day"
      sub={`Each bar is ${charts.binDays} days${tail !== null ? `, and the last one is day ${tail} or later` : ""}${mine !== null ? "; the dark one holds your day" : ""}.`}
      note={
        charts.byYourDay !== null ? (
          <>
            You are on day {charts.waited}. <span className="font-semibold text-midnight">{pct(charts.byYourDay)}</span> of approved cases took this long or
            less.
          </>
        ) : undefined
      }
    >
      <BarChart
        label={`Approvals by day, from day ${first} to ${tail !== null ? `day ${tail} or later` : `day ${charts.bins.at(-1)!.from + charts.binDays - 1}`}${mine !== null ? `; your case is at day ${charts.waited}` : ""}.`}
        height={200}
        layers={[{ key: "cases", label: "Approved", color: "#5D88DB" }]}
        columns={charts.bins.map((b, i) => ({
          title: b.from === tail ? `Day ${b.from} or later` : `Days ${b.from}–${b.from + charts.binDays - 1}`,
          // The last bar of a chart with an "or later" bar always says so; a tick too close to it steps aside.
          tick: b.from === tail ? `${b.from}+` : i % every === 0 && (tail === null || i <= lastBar - every) ? `Day ${b.from}` : undefined,
          values: [b.cases],
          mark: b.from === mine ? "You" : undefined,
          note: b.from === mine ? `Your case is on day ${charts.waited}` : null,
        }))}
      />
    </ChartCard>
  );
}

/** Rows are the months USCIS received the cases; each cell counts approvals in one speed band, shaded by count. */
function MonthGrid({ grid, premium }: { grid: Grid; premium: boolean }) {
  const max = Math.max(1, ...grid.rows.flatMap((r) => r.cells));
  const level = (v: number) => (v === 0 ? -1 : Math.min(SHADES.length - 1, Math.floor((v / max) * SHADES.length)));
  const cols = grid.bands.length;
  return (
    <ChartCard
      id="month-grid"
      wide
      title={`Approvals by month ${premium ? "premium started" : "received"}`}
      right={
        <div aria-hidden className="flex items-center gap-1.5 text-caption text-slate">
          Fewer
          {SHADES.map((s) => (
            <span key={s} className="h-2.5 w-4 rounded-sm" style={{ background: s }} />
          ))}
          More
        </div>
      }
      sub="How each month's cases were approved, by speed. Darker means more cases, not slower. Point at a cell for its count."
    >
      <div className="overflow-x-auto">
        <InView className="min-w-[34rem]">
          <table className="w-full table-fixed border-separate border-spacing-1 text-small">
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
                {!premium && (
                  <th scope="col" className="font-normal">
                    Switched
                  </th>
                )}
                <th scope="col" className="font-normal">
                  Waiting
                </th>
              </tr>
            </thead>
            <tbody>
              {grid.rows.map((r, ri) => (
                <tr key={r.month} className="rise-on-view" style={{ "--d": `${ri * 60}ms` } as React.CSSProperties}>
                  <th scope="row" className="pr-2 text-left font-medium whitespace-nowrap text-midnight">
                    {monthName.format(Date.parse(`${r.month}-01T00:00:00Z`))}
                  </th>
                  {r.approved === 0 ? (
                    <td colSpan={cols} className="h-9 rounded-md border border-dashed border-border text-center text-caption text-slate">
                      None approved yet
                    </td>
                  ) : (
                    r.cells.map((v, i) => {
                      const l = level(v);
                      return (
                        <Cell
                          key={grid.bands[i].label}
                          tip={`${grid.bands[i].label}: ${count.format(v)} of ${count.format(r.approved)} approved (${pct(v / r.approved)})`}
                          className={l < 0 ? "bg-cloud text-slate" : l >= 3 ? "font-semibold text-white" : "font-medium text-midnight"}
                          style={l >= 0 ? { background: SHADES[l] } : undefined}
                        >
                          {count.format(v)}
                        </Cell>
                      );
                    })
                  )}
                  {!premium && (
                    <Cell
                      tip={`Switched to premium: ${count.format(r.switched)} of ${count.format(r.cases)} cases`}
                      className="border border-border text-slate"
                    >
                      {count.format(r.switched)}
                    </Cell>
                  )}
                  <Cell tip={`Still waiting: ${count.format(r.waiting)} of ${count.format(r.cases)} cases`} className="border border-border text-slate">
                    {count.format(r.waiting)}
                  </Cell>
                </tr>
              ))}
            </tbody>
          </table>
        </InView>
      </div>
    </ChartCard>
  );
}

/** A grid cell that lifts and shows its sentence on hover. */
function Cell({ tip, className, style, children }: { tip: string; className: string; style?: React.CSSProperties; children: React.ReactNode }) {
  return (
    <td
      className={`group relative h-9 rounded-md text-center tabular-nums transition-[box-shadow,transform] duration-150 hover:z-10 hover:shadow-[0_0_0_2px_#10223D] ${className}`}
      style={style}
    >
      {children}
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1.5 hidden w-max max-w-56 -translate-x-1/2 rounded-md bg-midnight px-2 py-1 text-caption font-medium text-white shadow-lg group-hover:block"
      >
        {tip}
      </span>
    </td>
  );
}

/** The real-case charts a plan would show for this case, by the cards they are. */
export type LockedRealCard = "pace" | "outcomes" | "months" | "took" | "spread";

/**
 * For a case with no plan: the charts it would get, each as its own card with the real title and
 * a blurred outline in place of the chart. Only the cards this case has data for are listed, and
 * nothing from the charts themselves is in the page.
 */
export function RealCasesLocked({ name, cards, premium, decided }: { name: string; cards: LockedRealCard[]; premium: boolean; decided?: boolean }) {
  const kind = premium ? "premium" : "regular";
  const spec: Record<LockedRealCard, { title: string; sub: string; text: string; shape: GhostShape; wide?: boolean }> = {
    pace: {
      title: "This month's pace",
      sub: `Approvals of ${name} cases so far this month, against last month on the same day.`,
      text: "See whether USCIS is approving these cases faster or slower than last month.",
      shape: "line",
    },
    outcomes: {
      title: "How recent decisions went",
      sub: `What USCIS decided on ${name} cases lately.`,
      text: "See how many recent decisions were approvals, denials and withdrawals.",
      shape: "ring",
    },
    months: {
      title: "How far USCIS has got",
      sub: `The months of ${name} cases USCIS is approving now, with your month marked.`,
      text: "See how much of each month USCIS has approved, and where your month stands.",
      shape: "rows",
    },
    took: {
      title: "How long real cases took",
      sub: decided ? `Approved ${name} cases decided in the last 12 months.` : `Approved ${name} cases we track, on ${kind} processing.`,
      text: "See the middle wait and the fastest and slowest cases, with your case marked.",
      shape: "tiles",
      wide: true,
    },
    spread: {
      title: "Approvals by day",
      sub: "How many cases were approved after each number of days.",
      text: "See the days most approvals came on, and the bar that holds your day.",
      shape: "bars",
    },
  };
  return (
    <>
      {cards.map((card) => (
        <LockedChart key={card} id={`locked-${card}`} n={card === "took" ? 4 : undefined} {...spec[card]} />
      ))}
    </>
  );
}
