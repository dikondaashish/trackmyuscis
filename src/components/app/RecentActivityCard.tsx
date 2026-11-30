import type { EngineActivity } from "@/lib/case-engine/client";
import { appPanel } from "@/lib/ui";

const count = new Intl.NumberFormat("en-US");
const pct1 = (part: number) => `${(part * 100).toFixed(1)}%`;
const monthLong = new Intl.DateTimeFormat("en-US", {
  month: "long",
  timeZone: "UTC",
});
const monthShort = new Intl.DateTimeFormat("en-US", {
  month: "short",
  timeZone: "UTC",
});
const dayShort = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});
const nameOf = (month: string, f = monthLong) => f.format(Date.parse(`${month}-01T00:00:00Z`));

const C = {
  now: "#285AC7",
  before: "#93B2EA",
  grid: "#DDE6F0",
  text: "#516176",
  approved: "#087F79",
  denied: "#A85D11",
  withdrawn: "#516176",
};
const TYPES = [
  { key: "approved", label: "Approved", color: "#087F79" },
  { key: "evidence", label: "Evidence requests", color: "#A85D11" },
  { key: "premium", label: "Premium processing", color: "#285AC7" },
  { key: "other", label: "Other updates", color: "#C9D8F4" },
] as const;

const finite = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n) && n >= 0;

/** The engine's activity, checked field by field; anything malformed is dropped rather than drawn. */
export function validActivity(a: unknown): EngineActivity | null {
  if (!a || typeof a !== "object") return null;
  const x = a as EngineActivity;
  const pace = Array.isArray(x.pace) ? x.pace.filter((p) => p && /^\d{4}-\d{2}$/.test(p.month) && Array.isArray(p.days) && p.days.every(finite)) : [];
  const o = x.outcomes;
  const outcomes =
    o && finite(o.approved) && finite(o.denied) && finite(o.withdrawn) && finite(o.windowDays)
      ? {
          ...o,
          statuses: Array.isArray(o.statuses) ? o.statuses.filter((s) => s && typeof s.status === "string" && finite(s.cases)) : [],
        }
      : { windowDays: 0, approved: 0, denied: 0, withdrawn: 0, statuses: [] };
  const d = x.daily;
  const daily =
    d && Array.isArray(d.days)
      ? {
          windowDays: finite(d.windowDays) ? d.windowDays : d.days.length,
          days: d.days.filter((day) => day && /^\d{4}-\d{2}-\d{2}$/.test(day.date) && TYPES.every((t) => finite(day[t.key]))),
        }
      : { windowDays: 0, days: [] };
  return { pace, outcomes, daily };
}

/**
 * What USCIS has been doing lately with this kind of case, among the cases we track: approvals
 * this month against last month, how the recent decisions went, and status updates per day.
 */
export function RecentActivityCard({ activity, name }: { activity: EngineActivity; name: string }) {
  const [before, now] = activity.pace.length === 2 ? activity.pace : [undefined, undefined];
  const showPace = Boolean(before && now && sum(before.days) + sum(now.days) >= 10);
  const decided = activity.outcomes.approved + activity.outcomes.denied + activity.outcomes.withdrawn;
  const showOutcomes = decided >= 20;
  const updates = activity.daily.days.reduce((n, d) => n + TYPES.reduce((m, t) => m + d[t.key], 0), 0);
  const showDaily = activity.daily.days.length >= 7 && updates >= 20;
  if (!showPace && !showOutcomes && !showDaily) return null;

  return (
    <section aria-labelledby="activity-title" className={appPanel}>
      <h3 id="activity-title" className="text-caption font-medium text-slate">
        What USCIS has been doing lately
      </h3>
      <p className="mt-2 max-w-prose text-small text-slate">Real {name} cases we track, dated by USCIS&apos;s own case history.</p>
      <div className="mt-4 grid gap-4 lg:grid-cols-2 [&>*]:min-w-0">
        {showPace && before && now && <Pace before={before} now={now} />}
        {showOutcomes && <Outcomes outcomes={activity.outcomes} decided={decided} />}
        {showDaily && (
          <div className="lg:col-span-2">
            <Daily days={activity.daily.days} />
          </div>
        )}
      </div>
    </section>
  );
}

const sum = (days: number[]) => days.reduce((n, d) => n + d, 0);
const running = (days: number[]) => days.reduce<number[]>((out, d) => [...out, (out.at(-1) ?? 0) + d], []);

const PW = 320;
const PH = 150;
const PP = { left: 34, right: 10, top: 10, bottom: 22 };

function niceMax(n: number) {
  if (n <= 5) return 5;
  const step = 10 ** Math.floor(Math.log10(n)) / 2;
  return Math.ceil(n / step) * step;
}

function Pace({ before, now }: { before: { month: string; days: number[] }; now: { month: string; days: number[] } }) {
  const a = running(before.days);
  const b = running(now.days);
  const day = b.length;
  const sameDay = a[Math.min(day, a.length) - 1] ?? 0;
  const lead = (b.at(-1) ?? 0) - sameDay;
  const top = niceMax(Math.max(a.at(-1) ?? 0, b.at(-1) ?? 0));
  const x = (i: number) => PP.left + (i / 30) * (PW - PP.left - PP.right);
  const y = (n: number) => PP.top + (1 - n / top) * (PH - PP.top - PP.bottom);
  const path = (s: number[]) => s.map((v, i) => `${i ? "L" : "M"}${x(i)},${y(v)}`).join(" ");
  return (
    <div className="rounded-xl border border-border p-4">
      <h4 className="text-small font-semibold text-midnight">This month&apos;s pace</h4>
      <p className="mt-1 text-small text-slate">
        <span className="font-semibold text-midnight tabular-nums">{count.format(b.at(-1) ?? 0)}</span> approved so far in {nameOf(now.month)},{" "}
        {lead === 0 ? (
          <>the same as {nameOf(before.month)} by this day.</>
        ) : (
          <>
            <span className={`font-semibold tabular-nums ${lead > 0 ? "text-teal" : "text-amber"}`}>{count.format(Math.abs(lead))}</span>{" "}
            {lead > 0 ? "ahead of" : "behind"} {nameOf(before.month)} on the same day.
          </>
        )}
      </p>
      <svg
        viewBox={`0 0 ${PW} ${PH}`}
        className="mt-2 h-auto w-full"
        role="img"
        aria-label={`Approvals added up day by day: ${count.format(b.at(-1) ?? 0)} by day ${day} of ${nameOf(now.month)}, against ${count.format(sameDay)} by the same day of ${nameOf(before.month)}.`}
      >
        {[0, top / 2, top].map((g) => (
          <g key={g}>
            <line x1={PP.left} x2={PW - PP.right} y1={y(g)} y2={y(g)} stroke={C.grid} />
            <text x={PP.left - 6} y={y(g) + 4} textAnchor="end" fontSize={10} fill={C.text}>
              {count.format(g)}
            </text>
          </g>
        ))}
        {[1, 8, 15, 22, 29].map((d) => (
          <text key={d} x={x(d - 1)} y={PH - 6} textAnchor="middle" fontSize={10} fill={C.text}>
            {d}
          </text>
        ))}
        <path d={path(a)} fill="none" stroke={C.before} strokeWidth={2} strokeDasharray="5 4" />
        <path d={path(b)} fill="none" stroke={C.now} strokeWidth={2} strokeLinejoin="round" />
        <circle cx={x(day - 1)} cy={y(b.at(-1) ?? 0)} r={4.5} fill="#10223D" stroke="#FFFFFF" strokeWidth={2}>
          <title>{`${count.format(b.at(-1) ?? 0)} approved by ${nameOf(now.month, monthShort)} ${day}`}</title>
        </circle>
      </svg>
      <ul className="mt-1 flex flex-wrap gap-x-4 text-caption text-slate">
        <li className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-0.5 w-4 rounded" style={{ background: C.now }} />
          {nameOf(now.month)}
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-0.5 w-4 rounded border-t-2 border-dashed" style={{ borderColor: C.before }} />
          {nameOf(before.month)}, {count.format(a.at(-1) ?? 0)} in all
        </li>
      </ul>
    </div>
  );
}

function Outcomes({ outcomes, decided }: { outcomes: EngineActivity["outcomes"]; decided: number }) {
  const parts = [
    { label: "Approved", n: outcomes.approved, color: C.approved },
    { label: "Denied", n: outcomes.denied, color: C.denied },
    { label: "Withdrawn", n: outcomes.withdrawn, color: C.withdrawn },
  ].filter((p) => p.n > 0);
  return (
    <div className="rounded-xl border border-border p-4">
      <h4 className="text-small font-semibold text-midnight">How recent decisions went</h4>
      <p className="mt-1 text-small text-slate">
        <span className="font-semibold text-midnight tabular-nums">{pct1(outcomes.approved / decided)}</span> of {count.format(decided)} cases decided in the
        last {outcomes.windowDays} days were approved.
      </p>
      <div aria-hidden className="mt-3 flex h-3 gap-0.5 overflow-hidden rounded-full">
        {parts.map((p) => (
          <span
            key={p.label}
            title={`${p.label}: ${count.format(p.n)}`}
            style={{ width: `${(p.n / decided) * 100}%`, background: p.color }}
            className="h-full"
          />
        ))}
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-4 text-caption text-slate">
        {parts.map((p) => (
          <li key={p.label} className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-sm" style={{ background: p.color }} />
            {p.label} {pct1(p.n / decided)}
          </li>
        ))}
      </ul>
      {outcomes.statuses.length > 0 && (
        <>
          <p className="mt-3 text-caption font-medium text-slate">Where those cases are now</p>
          <ul className="mt-1 divide-y divide-border">
            {outcomes.statuses.map((s) => (
              <li key={s.status} className="flex items-baseline justify-between gap-3 py-1.5 text-small">
                <span className="min-w-0 text-midnight">{s.status}</span>
                <span className="shrink-0 font-semibold text-midnight tabular-nums">{pct1(s.cases / decided)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

const DW = 640;
const DH = 160;
const DP = { left: 30, right: 6, top: 8, bottom: 22 };

function Daily({ days }: { days: EngineActivity["daily"]["days"] }) {
  const totals = days.map((d) => TYPES.reduce((n, t) => n + d[t.key], 0));
  const top = niceMax(Math.max(...totals));
  const slot = (DW - DP.left - DP.right) / days.length;
  const bar = Math.max(3, slot - 3);
  const y = (n: number) => DP.top + (1 - n / top) * (DH - DP.top - DP.bottom);
  const busiest = days[totals.indexOf(Math.max(...totals))];
  return (
    <div className="rounded-xl border border-border p-4">
      <h4 className="text-small font-semibold text-midnight">Status updates per day</h4>
      <p className="mt-1 text-small text-slate">
        {count.format(totals.reduce((n, t) => n + t, 0))} updates in the last {days.length} days. The busiest day was{" "}
        {dayShort.format(Date.parse(busiest.date))}.
      </p>
      <div className="mt-2 overflow-x-auto">
        <svg
          viewBox={`0 0 ${DW} ${DH}`}
          className="h-auto w-full min-w-[32rem]"
          role="img"
          aria-label={`Status updates per day for the last ${days.length} days, split by type.`}
        >
          {[0, top / 2, top].map((g) => (
            <g key={g}>
              <line x1={DP.left} x2={DW - DP.right} y1={y(g)} y2={y(g)} stroke={C.grid} />
              <text x={DP.left - 6} y={y(g) + 4} textAnchor="end" fontSize={10} fill={C.text}>
                {count.format(g)}
              </text>
            </g>
          ))}
          {days.map((d, i) => {
            let base = 0;
            const x = DP.left + i * slot + (slot - bar) / 2;
            return (
              <g key={d.date}>
                {TYPES.map((t) => {
                  const n = d[t.key];
                  if (!n) return null;
                  const y0 = y(base);
                  base += n;
                  return (
                    <rect key={t.key} x={x} y={y(base)} width={bar} height={Math.max(1, y0 - y(base) - (base > n ? 1 : 0))} rx={1.5} fill={t.color}>
                      <title>{`${dayShort.format(Date.parse(d.date))}: ${count.format(n)} ${t.label.toLowerCase()}`}</title>
                    </rect>
                  );
                })}
                {(days.length - 1 - i) % 7 === 0 && (
                  <text x={x + bar / 2} y={DH - 6} textAnchor="middle" fontSize={10} fill={C.text}>
                    {dayShort.format(Date.parse(d.date))}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
      <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-caption text-slate">
        {TYPES.map((t) => (
          <li key={t.key} className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-sm" style={{ background: t.color }} />
            {t.label}
          </li>
        ))}
      </ul>
    </div>
  );
}
