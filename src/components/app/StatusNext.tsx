import type { EngineNext } from "@/lib/case-engine/client";
import { ChartCard, Chip } from "@/components/app/charts/ChartCard";
import { InView } from "@/components/app/charts/Pieces";
import { Ghost, Locked } from "@/components/app/Locked";

const NAMES: Record<string, string> = { "Premium processing": "Switched to premium processing" };
const count = new Intl.NumberFormat("en-US");

/**
 * What happened after this status: where real cases of the same kind went next, and how
 * long after USCIS received them. Everyone sees the most common outcome; a plan shows the rest,
 * which a case without one sees as blurred outlines (nothing of them is in the page).
 */
export function StatusNext({ status, kind, next, all, canBuy }: { status: string; kind: string; next: EngineNext; all: boolean; canBuy: boolean }) {
  const shown = all ? next.destinations.slice(0, 3) : next.destinations.slice(0, 1);
  const more = next.destinations.length - shown.length;
  return (
    <ChartCard
      id="next"
      wide
      title="What happened after this status"
      right={<Chip tone="info">Last {next.windowDays} days</Chip>}
      sub={
        <>
          <span className="font-semibold text-midnight tabular-nums">{count.format(next.total)}</span> real {kind} cases moved on from{" "}
          <span className="font-medium text-midnight">{status}</span>.
        </>
      }
      note="This is the next status we recorded, which can skip steps in between. It shows what happened to other cases, not your chances."
    >
      <InView as="ul" className={`grid gap-3 ${shown.length > 1 ? "md:grid-cols-2 xl:grid-cols-3" : ""}`}>
        {shown.map((d, i) => {
          const share = d.cases / next.total;
          return (
            <li key={d.to} className="rise-on-view rounded-xl border border-border bg-cloud p-4" style={{ "--d": `${i * 90}ms` } as React.CSSProperties}>
              <p className="text-small font-semibold text-midnight">{NAMES[d.to] ?? d.to}</p>
              <p className="mt-2 flex items-baseline gap-1.5">
                <span className="text-h3 text-midnight tabular-nums">{Math.round(share * 100)}%</span>
                <span className="text-caption text-slate">of those cases</span>
              </p>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                <div
                  className="grow-on-view h-full rounded-full bg-blue"
                  style={{ width: `${Math.max(2, share * 100)}%`, "--d": `${150 + i * 90}ms` } as React.CSSProperties}
                />
              </div>
              {d.days && (
                <p className="mt-3 text-small text-midnight">
                  Half got there by <span className="font-semibold tabular-nums">day {d.days[1]}</span>
                  <span className="block text-caption text-slate">
                    after USCIS got the case · middle half {d.days[0]} to {d.days[2]} days
                  </span>
                </p>
              )}
              <p className="mt-2 text-caption text-slate">{count.format(d.cases)} cases</p>
            </li>
          );
        })}
      </InView>
      {!all && canBuy && more > 0 && (
        <Locked
          what="What happened after this status"
          text={`See ${more === 1 ? "the other status" : `the ${Math.min(more, 2)} other statuses`} these cases moved to, how many went there and when.`}
          className="mt-3"
        >
          <Ghost shape="cards" n={Math.min(more, 2)} />
        </Locked>
      )}
    </ChartCard>
  );
}
