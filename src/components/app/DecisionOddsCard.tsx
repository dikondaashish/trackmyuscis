import type { DecisionOdds } from "@/lib/case-charts";
import { ChartCard } from "@/components/app/charts/ChartCard";
import { LineChart } from "@/components/app/charts/LineChart";
import { CountUp } from "@/components/app/charts/Pieces";
import { Ghost, Locked } from "@/components/app/Locked";

const count = new Intl.NumberFormat("en-US");
const pct = (part: number) => `${Math.round(part * 100)}%`;

/**
 * The chance of a decision soon: of the real cases that had waited as long as this one, the
 * share approved within the next 30 and 90 days (7 and 30 on premium), and the build-up day by
 * day, which answers on hover.
 *
 * `decided` is for the kinds of case we only hold decided cases of (cases tracked here and
 * timelines people shared publicly): nobody still waiting is counted, and the card says so.
 */
export function DecisionOddsCard({
  odds,
  premium,
  name,
  decided,
}: {
  odds: DecisionOdds;
  /** The odds run on the premium clock (7 and 30 days). */
  premium: boolean;
  name: string;
  decided?: { premium: boolean };
}) {
  const last = odds.horizons.at(-1)!.days;
  // One value per day from today: the share approved by then (it only moves on days a case was approved).
  const daily = Array.from({ length: last + 1 }, (_, d) => odds.line.filter((p) => p.day <= d).at(-1)?.approved ?? 0);
  const top = Math.min(1, Math.max(0.25, Math.ceil(Math.max(...daily) * 4 + 0.001) / 4));
  const ticks = (premium ? [0, 7, 14, 21, 30] : [0, 15, 30, 45, 60, 75, 90]).filter((t) => t <= last);

  return (
    <ChartCard
      id="odds"
      title="Chance of a decision soon"
      sub={
        decided ? (
          <>
            Of <span className="font-semibold text-midnight tabular-nums">{count.format(odds.cases)}</span> decided {name} cases
            {decided.premium ? " on premium processing" : ""} that took longer than {odds.waited} days, how many were approved in the days after.
          </>
        ) : (
          <>
            Of <span className="font-semibold text-midnight tabular-nums">{count.format(odds.cases)}</span> real {name} cases that had also waited{" "}
            {odds.waited} days{premium ? " on premium processing" : ""}, how many were approved in the days after.
          </>
        )
      }
      note={
        decided
          ? "From cases decided in the last 12 months: timelines people shared publicly and cases tracked here. Cases still waiting aren't counted, so the real chance is lower. This is what happened to other cases, not a promise about yours."
          : "Cases still waiting at the end count as not approved. This is what happened to other cases, not a promise about yours."
      }
    >
      <dl className="grid grid-cols-2 gap-3">
        {odds.horizons.map((h, i) => (
          <div key={h.days} className={`rounded-xl border p-3 sm:p-4 ${i === 0 ? "border-blue/20 bg-ice" : "border-border bg-white"}`}>
            <dt className="text-caption text-slate">Approved within {h.days} days</dt>
            <dd className="mt-1 text-h3 text-midnight">
              <CountUp value={h.approved} format="pct" />
            </dd>
            {h.other >= 0.005 && (
              <dd className="text-caption text-slate">
                {pct(h.other)} {decided ? "were denied" : "left another way, such as switching to premium"}
              </dd>
            )}
          </div>
        ))}
      </dl>
      <div className="mt-5">
        <LineChart
          label={`Share approved over the next ${last} days, rising to ${pct(odds.horizons.at(-1)!.approved)}.`}
          titles={daily.map((_, d) => (d === 0 ? "Today" : `In ${d} ${d === 1 ? "day" : "days"}`))}
          ticks={ticks.map((t) => ({ i: t, label: t === 0 ? "Today" : `+${t}d` }))}
          format="pct"
          yMin={0}
          yMax={top}
          yStep={top <= 0.25 ? 0.05 : top <= 0.5 ? 0.1 : 0.25}
          height={200}
          marks={odds.horizons.map((h) => ({ i: h.days, label: `${pct(h.approved)} by +${h.days}d` }))}
          series={[{ key: "approved", label: "Approved by then", color: "#285AC7", area: true, values: daily }]}
          notes={daily.map((v) => `${Math.round(v * 100)} in 100 ${decided ? "decided" : "similar"} cases`)}
        />
      </div>
    </ChartCard>
  );
}

/**
 * The same card for a case with no plan: its title and what it counts, with the numbers and the
 * chart blurred out. None of the odds are in the page.
 */
export function DecisionOddsLocked({ days, name, premium, decided }: { days: number[]; name: string; premium: boolean; decided?: { premium: boolean } }) {
  const spans = days.join(" and ");
  return (
    <ChartCard
      id="odds"
      title="Chance of a decision soon"
      sub={
        decided
          ? `Of decided ${name} cases${decided.premium ? " on premium processing" : ""} that took longer than yours has, how many were approved in the days after.`
          : `Of real ${name} cases that had waited as long as yours${premium ? " on premium processing" : ""}, how many were approved in the days after.`
      }
    >
      <Locked what="Chance of a decision soon" text={`See how likely a decision on your case is in the next ${spans} days.`}>
        <Ghost shape="tiles" n={2} />
        <div className="mt-5">
          <Ghost shape="line" />
        </div>
      </Locked>
    </ChartCard>
  );
}
