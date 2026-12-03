import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import type { EngineActivity } from "@/lib/case-engine/client";
import { ChartCard, Chip, Headline } from "@/components/app/charts/ChartCard";
import { LineChart } from "@/components/app/charts/LineChart";
import { BarChart } from "@/components/app/charts/BarChart";
import { Legend } from "@/components/app/charts/chart-core";
import { CountUp, InView, SplitBar } from "@/components/app/charts/Pieces";

const count = new Intl.NumberFormat("en-US");
const pct1 = (part: number) => `${(part * 100).toFixed(1)}%`;
const monthLong = new Intl.DateTimeFormat("en-US", { month: "long", timeZone: "UTC" });
const monthShort = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const dayShort = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const dayLong = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
const nameOf = (month: string, f = monthLong) => f.format(Date.parse(`${month}-01T00:00:00Z`));

const C = {
  now: "#285AC7",
  before: "#8FA3BF",
  approved: "#087F79",
  denied: "#A85D11",
  withdrawn: "#516176",
};
const TYPES = [
  { key: "approved", label: "Approved", color: "#087F79" },
  { key: "evidence", label: "Evidence requests", color: "#A85D11" },
  { key: "premium", label: "Premium processing", color: "#285AC7" },
  { key: "other", label: "Other updates", color: "#B7C9EC" },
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
      ? { ...o, statuses: Array.isArray(o.statuses) ? o.statuses.filter((s) => s && typeof s.status === "string" && finite(s.cases)) : [] }
      : { windowDays: 0, approved: 0, denied: 0, withdrawn: 0, statuses: [] };
  const d = x.daily;
  const daily =
    d && Array.isArray(d.days)
      ? {
          windowDays: finite(d.windowDays) ? d.windowDays : d.days.length,
          days: d.days.filter((day) => day && /^\d{4}-\d{2}-\d{2}$/.test(day.date) && TYPES.every((t) => finite(day[t.key]))),
        }
      : { windowDays: 0, days: [] };
  const r = x.recent;
  const recent =
    r &&
    finite(r.windowDays) &&
    finite(r.cases) &&
    r.cases >= 20 &&
    Array.isArray(r.days) &&
    r.days.length === 3 &&
    r.days.every(finite) &&
    r.days[0] <= r.days[1] &&
    r.days[1] <= r.days[2]
      ? { windowDays: r.windowDays, cases: r.cases, days: [r.days[0], r.days[1], r.days[2]] as [number, number, number] }
      : null;
  return { pace, outcomes, daily, recent };
}

const sum = (days: number[]) => days.reduce((n, d) => n + d, 0);
const running = (days: number[]) => days.reduce<number[]>((out, d) => [...out, (out.at(-1) ?? 0) + d], []);

/**
 * What USCIS has been doing lately with this kind of case, among the cases we track, as up to
 * three cards for the chart grid: approvals this month against last month, how recent decisions
 * went, and status updates per day.
 */
export function RecentActivity({ activity, name }: { activity: EngineActivity; name: string }) {
  const [before, now] = activity.pace.length === 2 ? activity.pace : [undefined, undefined];
  const showPace = Boolean(before && now && sum(before.days) + sum(now.days) >= 10);
  const decided = activity.outcomes.approved + activity.outcomes.denied + activity.outcomes.withdrawn;
  const showOutcomes = decided >= 20;
  const updates = activity.daily.days.reduce((n, d) => n + TYPES.reduce((m, t) => m + d[t.key], 0), 0);
  const showDaily = activity.daily.days.length >= 7 && updates >= 20;
  if (!showPace && !showOutcomes && !showDaily) return null;
  return (
    <>
      {showPace && before && now && <Pace before={before} now={now} name={name} wide={!showOutcomes} />}
      {showOutcomes && <Outcomes outcomes={activity.outcomes} decided={decided} name={name} wide={!showPace} />}
      {showDaily && <Daily days={activity.daily.days} />}
    </>
  );
}

/** Which of the first two activity cards this data can fill, for the locked previews of a case with no plan. */
export function activityCards(activity: EngineActivity | null): ("pace" | "outcomes")[] {
  if (!activity) return [];
  const [before, now] = activity.pace;
  const decided = activity.outcomes.approved + activity.outcomes.denied + activity.outcomes.withdrawn;
  return [
    ...(activity.pace.length === 2 && sum(before.days) + sum(now.days) >= 10 ? (["pace"] as const) : []),
    ...(decided >= 20 ? (["outcomes"] as const) : []),
  ];
}

/** True when there is anything for RecentActivity to show. */
export function hasActivity(activity: EngineActivity | null) {
  if (!activity) return false;
  const [before, now] = activity.pace;
  const decided = activity.outcomes.approved + activity.outcomes.denied + activity.outcomes.withdrawn;
  const updates = activity.daily.days.reduce((n, d) => n + TYPES.reduce((m, t) => m + d[t.key], 0), 0);
  return (activity.pace.length === 2 && sum(before.days) + sum(now.days) >= 10) || decided >= 20 || (activity.daily.days.length >= 7 && updates >= 20);
}

function Pace({ before, now, name, wide }: { before: { month: string; days: number[] }; now: { month: string; days: number[] }; name: string; wide: boolean }) {
  const a = running(before.days);
  const b = running(now.days);
  const day = b.length;
  const sameDay = a[Math.min(day, a.length) - 1] ?? 0;
  const lead = (b.at(-1) ?? 0) - sameDay;
  const columns = Math.max(a.length, b.length, 28);
  const nowName = nameOf(now.month);
  const beforeName = nameOf(before.month);
  const at = (s: number[], i: number) => (i < s.length ? s[i] : null);

  return (
    <ChartCard
      id="pace"
      wide={wide}
      title="This month's pace"
      right={
        <Legend
          items={[
            { label: nameOf(now.month, monthShort), color: C.now, line: true },
            { label: nameOf(before.month, monthShort), color: C.before, dashed: true },
          ]}
        />
      }
      headline={
        <Headline
          chip={
            lead !== 0 && (
              <Chip tone={lead > 0 ? "good" : "bad"}>
                {lead > 0 ? <ArrowUpRight aria-hidden className="size-3" /> : <ArrowDownRight aria-hidden className="size-3" />}
                {count.format(Math.abs(lead))} {lead > 0 ? "ahead of" : "behind"} {nameOf(before.month, monthShort)}
              </Chip>
            )
          }
        >
          <CountUp value={b.at(-1) ?? 0} />
          <span className="ml-1.5 text-small font-normal text-slate">approved in {nowName} so far</span>
        </Headline>
      }
      sub={
        lead === 0
          ? `The same as ${beforeName} by day ${day}.`
          : `${count.format(Math.abs(lead))} ${lead > 0 ? "more" : "fewer"} than ${beforeName} had by day ${day}, among the ${name} cases we track.`
      }
      note={
        <>
          {beforeName} ended with <span className="font-semibold text-midnight tabular-nums">{count.format(a.at(-1) ?? 0)}</span> approvals. Point at the chart
          to compare any day.
        </>
      }
    >
      <LineChart
        label={`Approvals added up day by day: ${count.format(b.at(-1) ?? 0)} by day ${day} of ${nowName}, against ${count.format(sameDay)} by the same day of ${beforeName}.`}
        titles={Array.from({ length: columns }, (_, i) => `Day ${i + 1}`)}
        ticks={[1, 8, 15, 22, 29].filter((d) => d <= columns).map((d) => ({ i: d - 1, label: String(d) }))}
        format="count"
        axisFormat="compact"
        height={210}
        pulse="now"
        series={[
          { key: "before", label: beforeName, color: C.before, dashed: true, values: Array.from({ length: columns }, (_, i) => at(a, i)) },
          { key: "now", label: nowName, color: C.now, area: true, values: Array.from({ length: columns }, (_, i) => at(b, i)) },
        ]}
        notes={Array.from({ length: columns }, (_, i) => {
          const x = at(b, i);
          const y = at(a, i);
          if (x === null || y === null) return i >= day && y !== null ? `${nowName} hasn't reached this day yet.` : null;
          const d = x - y;
          return d === 0 ? "Level with last month" : `${count.format(Math.abs(d))} ${d > 0 ? "ahead of" : "behind"} ${beforeName}`;
        })}
      />
    </ChartCard>
  );
}

function Outcomes({ outcomes, decided, name, wide }: { outcomes: EngineActivity["outcomes"]; decided: number; name: string; wide: boolean }) {
  const parts = [
    { label: "Approved", value: outcomes.approved, color: C.approved },
    { label: "Denied", value: outcomes.denied, color: C.denied },
    { label: "Withdrawn", value: outcomes.withdrawn, color: C.withdrawn },
  ].filter((p) => p.value > 0);
  const top = Math.max(1, ...outcomes.statuses.map((s) => s.cases));
  return (
    <ChartCard
      id="outcomes"
      wide={wide}
      title="How recent decisions went"
      right={<Chip tone="info">Last {outcomes.windowDays} days</Chip>}
      headline={
        <Headline>
          <CountUp value={outcomes.approved / decided} format="pct1" />
          <span className="ml-1.5 text-small font-normal text-slate">approved</span>
        </Headline>
      }
      sub={`Of ${count.format(decided)} ${name} cases USCIS decided in the last ${outcomes.windowDays} days.`}
    >
      <SplitBar parts={parts} label="Decisions" />
      <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-caption text-slate">
        {parts.map((p) => (
          <li key={p.label} className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-2.5 rounded-sm" style={{ background: p.color }} />
            {p.label} <span className="font-semibold text-midnight tabular-nums">{pct1(p.value / decided)}</span>
          </li>
        ))}
      </ul>
      {outcomes.statuses.length > 0 && (
        <>
          <p className="mt-5 text-caption font-medium text-slate">Where those cases are now</p>
          <InView as="ul" className="mt-2 flex flex-col gap-2.5">
            {outcomes.statuses.map((s, i) => (
              <li key={s.status} className="group">
                <div className="flex items-baseline justify-between gap-3 text-small">
                  <span className="min-w-0 truncate text-midnight" title={s.status}>
                    {s.status}
                  </span>
                  <span className="shrink-0 text-slate tabular-nums">
                    <span className="hidden text-caption group-hover:inline">{count.format(s.cases)} cases · </span>
                    <span className="font-semibold text-midnight">{pct1(s.cases / decided)}</span>
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-cloud">
                  <div
                    className="grow-on-view h-full rounded-full bg-blue/70 transition-colors duration-150 group-hover:bg-blue"
                    style={{ width: `${Math.max(2, (s.cases / top) * 100)}%`, "--d": `${i * 70}ms` } as React.CSSProperties}
                  />
                </div>
              </li>
            ))}
          </InView>
        </>
      )}
    </ChartCard>
  );
}

function Daily({ days }: { days: EngineActivity["daily"]["days"] }) {
  const totals = days.map((d) => TYPES.reduce((n, t) => n + d[t.key], 0));
  const all = totals.reduce((n, t) => n + t, 0);
  const busiest = days[totals.indexOf(Math.max(...totals))];
  const approvals = days.reduce((n, d) => n + d.approved, 0);
  return (
    <ChartCard
      id="daily"
      wide
      title="Status updates per day"
      right={<Legend items={TYPES.map((t) => ({ label: t.label, color: t.color }))} />}
      headline={
        <Headline chip={<Chip tone="good">{count.format(approvals)} approvals</Chip>}>
          <CountUp value={all} />
          <span className="ml-1.5 text-small font-normal text-slate">updates in the last {days.length} days</span>
        </Headline>
      }
      sub={`The busiest day was ${dayLong.format(Date.parse(busiest.date))}, with ${count.format(Math.max(...totals))} updates.`}
      note="Each bar is one day, dated by USCIS's own case history. Point at a bar to see that day's updates by type."
    >
      <BarChart
        label={`Status updates per day for the last ${days.length} days, split by type.`}
        height={230}
        total="All updates"
        layers={TYPES.map((t) => ({ key: t.key, label: t.label, color: t.color }))}
        columns={days.map((d, i) => ({
          title: dayLong.format(Date.parse(d.date)),
          tick: (days.length - 1 - i) % 7 === 0 ? dayShort.format(Date.parse(d.date)) : undefined,
          values: TYPES.map((t) => d[t.key]),
        }))}
      />
    </ChartCard>
  );
}
