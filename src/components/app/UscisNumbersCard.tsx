import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { approvalRate, type QuarterRow, type UscisNumbers } from "@/lib/uscis-quarterly";
import type { UscisMonth } from "@/lib/uscis-monthly";
import { ChartCard, Chip } from "@/components/app/charts/ChartCard";
import { BarChart } from "@/components/app/charts/BarChart";
import { LineChart } from "@/components/app/charts/LineChart";
import { Legend } from "@/components/app/charts/chart-core";
import { CountUp } from "@/components/app/charts/Pieces";
import { LockedChart } from "@/components/app/Locked";

const count = new Intl.NumberFormat("en-US");
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const pct1 = (part: number) => `${(part * 100).toFixed(1)}%`;

const C = { received: "#93B2EA", approved: "#087F79", denied: "#A85D11", line: "#285AC7" };
/** "Apr–Jun 2026" as "Apr–Jun ’26". */
const short = (q: QuarterRow) => q.label.replace(/ \d{2}(\d{2})$/, " ’$1");

/**
 * USCIS's own quarterly counts for this kind of case across the U.S., as cards for the chart
 * grid: the headline numbers (for everyone), then with a plan the filed-and-decided bars, the
 * waiting line and the approval rate, each answering on hover, with the full table.
 */
export function UscisNumbersCard({ numbers, month, full, canBuy }: { numbers: UscisNumbers; month: UscisMonth | null; full: boolean; canBuy: boolean }) {
  const quarters = numbers.quarters;
  const latest = quarters.at(-1)!;
  const before = quarters.at(-2);
  const rate = approvalRate(latest);
  const rateBefore = before ? approvalRate(before) : null;
  const decided = latest.approved !== null && latest.denied !== null ? latest.approved + latest.denied : null;
  const keepUp = decided !== null && latest.received ? decided / latest.received : null;
  const pending = quarters.map((q) => q.pending);
  const rates = quarters.map(approvalRate);
  const known = rates.filter((r): r is number => r !== null);
  const rateLo = Math.max(0, Math.floor((Math.min(...known) - 0.03) * 20) / 20);
  const rateHi = Math.min(1, Math.ceil((Math.max(...known) + 0.03) * 20) / 20);
  const showWaiting = pending.filter((p) => p !== null).length >= 2;
  const showRate = known.length >= 2;
  const rfeShares = quarters.map((q) => (q.rfe ? q.rfe.withRfe / q.rfe.decided : null));
  const knownRfe = rfeShares.filter((r): r is number => r !== null);
  const rfeTop = Math.min(1, Math.max(0.1, Math.ceil((Math.max(0, ...knownRfe) + 0.02) * 20) / 20));
  const showRfe = knownRfe.length >= 2;

  return (
    <>
      <ChartCard
        id="uscis-numbers"
        wide
        title="USCIS's own numbers"
        right={<Chip tone="info">Latest: {latest.label}</Chip>}
        sub={`${numbers.covers}, across the U.S., from the data USCIS publishes each quarter.${numbers.note ? ` ${numbers.note}` : ""}`}
        note={`Counts from USCIS's quarterly reports${month ? " and its monthly report" : ""}, as published. They cover everyone who filed this kind of case, not only cases we track.`}
      >
        <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Tile label="Approval rate" tone value={rate === null ? null : <CountUp value={rate} format="pct1" />}>
            {rate !== null && rateBefore !== null && Math.abs(rate - rateBefore) >= 0.001 && (
              <Change up={rate > rateBefore} text={`${((rate - rateBefore) * 100).toFixed(1).replace("-", "")} pts vs last quarter`} />
            )}
          </Tile>
          <Tile label="Decided in the quarter" value={decided === null ? null : <CountUp value={decided} />}>
            {latest.denied !== null && <span className="text-caption text-slate">{count.format(latest.denied)} denied</span>}
          </Tile>
          <Tile label="Waiting at USCIS" value={latest.pending === null ? null : <CountUp value={latest.pending} />}>
            {latest.pending !== null && before?.pending != null && (
              <Change up={latest.pending > before.pending} bad text={`${compact.format(Math.abs(latest.pending - before.pending))} vs last quarter`} />
            )}
          </Tile>
          <Tile label="Decided per 100 filed" value={keepUp === null ? null : <CountUp value={Math.round(keepUp * 100)} />}>
            {keepUp !== null && <span className="text-caption text-slate">{keepUp >= 1 ? "Catching up on the line" : "The line is growing"}</span>}
          </Tile>
        </dl>
        {latest.rfe && <RfeFacts q={latest} kind={numbers.kind ?? "petitions"} />}
        {month && <NewestMonth month={month} />}
      </ChartCard>

      {/* The charts, for a case with no plan: each card with its real title over a blurred outline. */}
      {!full && canBuy && (
        <>
          <LockedChart
            id="uscis-bars"
            wide
            title="Filed and decided, by quarter"
            sub="New cases filed and cases decided each quarter, split into approved and denied."
            text={`See ${quarters.length} quarters of filings and decisions as a chart, with the full table.`}
            shape="bars"
          />
          {showWaiting && (
            <LockedChart
              id="uscis-waiting"
              wide={!showRate}
              title="Waiting at USCIS"
              sub="Cases not yet decided at the end of each quarter."
              text="See whether the line at USCIS is growing or shrinking."
              shape="line"
            />
          )}
          {showRate && (
            <LockedChart
              id="uscis-rate"
              wide={!showWaiting}
              title="Approval rate"
              sub="Approved out of everything decided in the quarter."
              text="See how the approval rate has moved, quarter by quarter."
              shape="line"
            />
          )}
          {showRfe && (
            <LockedChart
              id="uscis-rfe"
              wide
              title="Requests for evidence, by quarter"
              sub={`Share of decided ${numbers.kind ?? "petitions"} where USCIS first asked for more documents.`}
              text="See how often USCIS asked for more documents before deciding."
              shape="bars"
            />
          )}
        </>
      )}

      {full && (
        <>
          <ChartCard
            id="uscis-bars"
            wide
            title="Filed and decided, by quarter"
            right={
              <Legend
                items={[
                  { label: "Filed", color: C.received },
                  { label: "Approved", color: C.approved },
                  { label: "Denied", color: C.denied },
                ]}
              />
            }
            sub="Left bar: new cases filed. Right bar: cases decided, split into approved and denied."
          >
            <BarChart
              label="Filed, approved and denied cases by quarter."
              format="count"
              axisFormat="compact"
              height={240}
              layers={[
                { key: "received", label: "Filed", color: C.received, bar: 0 },
                { key: "approved", label: "Approved", color: C.approved, bar: 1 },
                { key: "denied", label: "Denied", color: C.denied, bar: 1 },
              ]}
              columns={quarters.map((q) => {
                const r = approvalRate(q);
                return {
                  title: q.label,
                  tick: short(q),
                  values: [q.received ?? 0, q.approved ?? 0, q.denied ?? 0],
                  note: r === null ? null : `${pct1(r)} of decisions were approvals`,
                };
              })}
            />
            <details className="group mt-3">
              <summary className="inline-flex min-h-8 cursor-pointer list-none items-center rounded text-small font-medium text-blue underline-offset-2 hover:underline [&::-webkit-details-marker]:hidden">
                <span className="group-open:hidden">See the numbers</span>
                <span className="hidden group-open:inline">Hide the numbers</span>
              </summary>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full min-w-[32rem] text-small tabular-nums">
                  <thead>
                    <tr className="text-caption text-slate">
                      {["Quarter", "Filed", "Approved", "Denied", "Waiting at end"].map((h, i) => (
                        <th key={h} scope="col" className={`py-1.5 font-medium ${i ? "text-right" : "text-left"}`}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border border-t border-border">
                    {quarters.map((q) => (
                      <tr key={q.id} className="transition-colors hover:bg-cloud">
                        <th scope="row" className="py-1.5 text-left font-medium text-midnight">
                          {q.label}
                        </th>
                        {[q.received, q.approved, q.denied, q.pending].map((n, i) => (
                          <td key={i} className="py-1.5 text-right text-midnight">
                            {n === null ? "–" : count.format(n)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </ChartCard>

          {showWaiting && (
            <ChartCard id="uscis-waiting" wide={!showRate} title="Waiting at USCIS" sub="Cases not yet decided at the end of each quarter.">
              <LineChart
                label="Cases waiting at USCIS at the end of each quarter."
                titles={quarters.map((q) => q.label)}
                ticks={[0, quarters.length - 1].map((i) => ({ i, label: short(quarters[i]) }))}
                format="count"
                axisFormat="compact"
                height={180}
                dots
                series={[{ key: "pending", label: "Waiting", color: C.line, area: true, values: pending }]}
                notes={pending.map((p, i) => {
                  const prev = pending[i - 1];
                  if (p === null || prev == null) return null;
                  return `${p >= prev ? "Up" : "Down"} ${count.format(Math.abs(p - prev))} from the quarter before`;
                })}
              />
            </ChartCard>
          )}
          {showRate && (
            <ChartCard id="uscis-rate" wide={!showWaiting} title="Approval rate" sub="Approved out of everything decided in the quarter.">
              <LineChart
                label="Approval rate by quarter."
                titles={quarters.map((q) => q.label)}
                ticks={[0, quarters.length - 1].map((i) => ({ i, label: short(quarters[i]) }))}
                format="pct1"
                axisFormat="pct"
                yMin={rateLo}
                yMax={rateHi}
                yStep={rateHi - rateLo > 0.3 ? 0.1 : 0.05}
                height={180}
                dots
                series={[{ key: "rate", label: "Approved", color: C.approved, values: rates }]}
                notes={quarters.map((q) =>
                  q.approved !== null && q.denied !== null ? `${count.format(q.approved)} approved, ${count.format(q.denied)} denied` : null,
                )}
              />
            </ChartCard>
          )}
          {showRfe && (
            <ChartCard
              id="uscis-rfe"
              wide
              title="Requests for evidence, by quarter"
              sub={`Share of decided ${numbers.kind ?? "petitions"} where USCIS first asked for more documents.`}
            >
              <LineChart
                label="Share of decided petitions that had a request for evidence, by quarter."
                titles={quarters.map((q) => q.label)}
                ticks={[0, quarters.length - 1].map((i) => ({ i, label: short(quarters[i]) }))}
                format="pct1"
                axisFormat="pct"
                yMin={0}
                yMax={rfeTop}
                yStep={rfeTop > 0.3 ? 0.1 : 0.05}
                height={180}
                dots
                series={[{ key: "rfe", label: "Had an RFE", color: C.line, area: true, values: rfeShares }]}
                notes={quarters.map((q) =>
                  q.rfe
                    ? `${count.format(q.rfe.withRfe)} of ${count.format(q.rfe.decided)} decisions; ${q.rfe.withRfe ? pct1(q.rfe.approvedAfterRfe / q.rfe.withRfe) : "–"} of those approved`
                    : null,
                )}
              />
            </ChartCard>
          )}
        </>
      )}
    </>
  );
}

/**
 * Requests for evidence in the newest quarter, from USCIS's nonimmigrant worker file: how often
 * USCIS asked for more documents before deciding, and how those cases ended.
 */
function RfeFacts({ q, kind }: { q: QuarterRow; kind: string }) {
  const r = q.rfe!;
  const share = r.withRfe / r.decided;
  const after = r.withRfe ? r.approvedAfterRfe / r.withRfe : null;
  const without = r.decided - r.withRfe;
  const approvedWithout = q.approved !== null && without > 0 ? (q.approved - r.approvedAfterRfe) / without : null;
  const facts = [
    { label: "Had an RFE", value: `${Math.round(share * 100)}%`, sub: `${count.format(r.withRfe)} of ${count.format(r.decided)} decided` },
    after === null
      ? null
      : { label: "Approved after an RFE", value: `${Math.round(after * 100)}%`, sub: `${count.format(r.approvedAfterRfe)} of ${count.format(r.withRfe)}` },
    approvedWithout === null
      ? null
      : {
          label: "Approved with no RFE",
          value: `${Math.round(approvedWithout * 100)}%`,
          sub: `${count.format(q.approved! - r.approvedAfterRfe)} of ${count.format(without)}`,
        },
  ].filter((f): f is { label: string; value: string; sub: string } => f !== null);
  return (
    <div className="mt-4 rounded-xl border border-border p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-small font-semibold text-midnight">Requests for evidence (RFE)</p>
        <Chip tone="info">{q.label}</Chip>
      </div>
      <p className="mt-0.5 text-caption text-slate">
        An RFE is a letter asking for more documents before USCIS decides. These are {kind} decided in the quarter.
      </p>
      <dl className="mt-3 grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-3">
        {facts.map((f) => (
          <div key={f.label}>
            <dt className="text-caption text-slate">{f.label}</dt>
            <dd className="text-h3 text-midnight tabular-nums">{f.value}</dd>
            <dd className="text-caption text-slate tabular-nums">{f.sub}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Tile({ label, value, tone, children }: { label: string; value: React.ReactNode; tone?: boolean; children?: React.ReactNode }) {
  return (
    <div className={`rounded-xl border p-3 ${tone ? "border-blue/20 bg-ice" : "border-border bg-white"}`}>
      <dt className="text-caption text-slate">{label}</dt>
      <dd className="mt-0.5 text-h3 text-midnight tabular-nums">{value ?? "–"}</dd>
      {children && <dd className="mt-0.5">{children}</dd>}
    </div>
  );
}

/** A change from last quarter. `bad` when going up is worse (a longer line). */
function Change({ up, bad, text }: { up: boolean; bad?: boolean; text: string }) {
  const good = bad ? !up : up;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`inline-flex items-center gap-0.5 text-caption font-medium ${good ? "text-teal" : "text-amber"}`}>
      <Icon aria-hidden className="size-3" />
      <span>
        <span className="sr-only">{up ? "Up " : "Down "}</span>
        {text}
      </span>
    </span>
  );
}

/**
 * USCIS's newest month, from the report it posts each month: the same counts for one month,
 * kept apart from the quarters (a month is about a third of a quarter, so it can't sit in the
 * same bars). Says so when the report covers more than this case's own category.
 */
function NewestMonth({ month }: { month: UscisMonth }) {
  const m = month.counts;
  const decided = m.approved !== null && m.denied !== null ? m.approved + m.denied : null;
  const rate = decided ? m.approved! / decided : null;
  const stuck = m.pending && m.pendingOver6 !== null ? m.pendingOver6 / m.pending : null;
  const facts = [
    { label: "Filed", value: m.received === null ? null : count.format(m.received) },
    { label: "Approved", value: m.approved === null ? null : count.format(m.approved) },
    { label: "Denied", value: m.denied === null ? null : count.format(m.denied) },
    { label: "Approval rate", value: rate === null ? null : pct1(rate) },
    { label: "Waiting at month end", value: m.pending === null ? null : compact.format(m.pending) },
    { label: "Average time to decide", value: m.avgMonths === null ? null : `${m.avgMonths} months` },
  ].filter((f): f is { label: string; value: string } => f.value !== null);
  return (
    <div className="mt-4 rounded-xl border border-border p-3 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-small font-semibold text-midnight">Newest month: {month.label}</p>
        <Chip tone="info">USCIS monthly report</Chip>
      </div>
      <p className="mt-0.5 text-caption text-slate">
        {month.covers}
        {month.broader ? ". USCIS's monthly report doesn't split it by category, so these are for all of them." : "."}
      </p>
      <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 xl:grid-cols-6">
        {facts.map((f) => (
          <div key={f.label}>
            <dt className="text-caption text-slate">{f.label}</dt>
            <dd className="text-small font-semibold text-midnight tabular-nums">{f.value}</dd>
          </div>
        ))}
      </dl>
      {stuck !== null && (
        <p className="mt-3 text-caption text-slate">
          <span className="font-semibold text-midnight tabular-nums">{Math.round(stuck * 100)}%</span> of the cases waiting at the end of {month.label} had
          waited more than six months. The average time counts every case USCIS finished that month.
        </p>
      )}
    </div>
  );
}
