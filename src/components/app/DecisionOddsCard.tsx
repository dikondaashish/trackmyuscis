import type { DecisionOdds } from "@/lib/case-charts";
import { appPanel } from "@/lib/ui";

const count = new Intl.NumberFormat("en-US");
const pct = (part: number) => `${Math.round(part * 100)}%`;

const W = 600;
const H = 180;
const PAD = { left: 36, right: 12, top: 12, bottom: 26 };

/**
 * The chance of a decision soon: of the real cases that had waited as long as this one, the
 * share approved within the next 30 and 90 days (7 and 30 on premium), with the build-up as a line.
 */
export function DecisionOddsCard({ odds, premium, name }: { odds: DecisionOdds; premium: boolean; name: string }) {
  const last = odds.horizons.at(-1)!.days;
  const top = Math.max(0.25, Math.ceil(Math.max(...odds.line.map((p) => p.approved)) * 4) / 4);
  const x = (day: number) => PAD.left + (day / last) * (W - PAD.left - PAD.right);
  const y = (share: number) => PAD.top + (1 - share / top) * (H - PAD.top - PAD.bottom);
  // A step line: the share only moves on days a case was approved.
  const steps = odds.line.flatMap((p, i) =>
    i ? [`L${x(p.day)},${y(odds.line[i - 1].approved)}`, `L${x(p.day)},${y(p.approved)}`] : [`M${x(p.day)},${y(p.approved)}`],
  );
  const path = steps.join(" ");
  const area = `${path} L${x(odds.line.at(-1)!.day)},${y(0)} L${x(0)},${y(0)} Z`;
  const grid = [0, 0.25, 0.5, 0.75, 1].filter((g) => g <= top);
  const ticks = premium ? [0, 7, 14, 21, 30] : [0, 30, 60, 90];

  return (
    <section aria-labelledby="odds-title" className={appPanel}>
      <h3 id="odds-title" className="text-caption font-medium text-slate">
        Chance of a decision soon
      </h3>
      <p className="mt-2 max-w-prose text-small text-slate">
        Of {count.format(odds.cases)} real {name} cases that had also waited {odds.waited} days{premium ? " on premium processing" : ""}, how many were approved
        in the days after.
      </p>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        {odds.horizons.map((h, i) => (
          <div key={h.days} className={`rounded-xl border p-4 ${i === 0 ? "border-blue/20 bg-ice" : "border-border bg-white"}`}>
            <dt className="text-caption text-slate">Approved within the next {h.days} days</dt>
            <dd className="mt-1 text-h3 text-midnight tabular-nums">{pct(h.approved)}</dd>
            {h.other >= 0.005 && <dd className="text-caption text-slate">{pct(h.other)} left another way, such as switching to premium</dd>}
          </div>
        ))}
      </dl>

      <figure className="mt-4">
        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="h-auto w-full min-w-[28rem]"
            role="img"
            aria-label={`Share approved over the next ${last} days, rising to ${pct(odds.horizons.at(-1)!.approved)}.`}
          >
            {grid.map((g) => (
              <g key={g}>
                <line x1={PAD.left} x2={W - PAD.right} y1={y(g)} y2={y(g)} stroke="#DDE6F0" strokeWidth={1} />
                <text x={PAD.left - 6} y={y(g) + 4} textAnchor="end" fontSize={11} fill="#516176">
                  {pct(g)}
                </text>
              </g>
            ))}
            {ticks.map((t) => (
              <text key={t} x={x(t)} y={H - 8} textAnchor={t === 0 ? "start" : t === last ? "end" : "middle"} fontSize={11} fill="#516176">
                {t === 0 ? "Today" : `+${t} days`}
              </text>
            ))}
            <path d={area} fill="#EAF1FC" />
            <path d={path} fill="none" stroke="#285AC7" strokeWidth={2} strokeLinejoin="round" />
            {odds.horizons.map((h) => (
              <g key={h.days}>
                <line x1={x(h.days)} x2={x(h.days)} y1={y(h.approved)} y2={y(0)} stroke="#10223D" strokeDasharray="3 3" strokeWidth={1} />
                <circle cx={x(h.days)} cy={y(h.approved)} r={4.5} fill="#10223D" stroke="#FFFFFF" strokeWidth={2}>
                  <title>{`${pct(h.approved)} approved within ${h.days} days`}</title>
                </circle>
              </g>
            ))}
          </svg>
        </div>
        <figcaption className="mt-2 text-caption text-slate">
          Cases still waiting at the end count as not approved. This is what happened to other cases, not a promise about yours.
        </figcaption>
      </figure>
    </section>
  );
}
