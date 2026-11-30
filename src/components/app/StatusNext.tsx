import { ArrowRight } from "lucide-react";
import type { EngineNext } from "@/lib/case-engine/client";
import { appLink, appPanel } from "@/lib/ui";

const NAMES: Record<string, string> = { "Premium processing": "Switched to premium processing" };
const count = new Intl.NumberFormat("en-US");

/**
 * What happened after this status: where real cases of the same kind went next, and how
 * long after USCIS received them. Everyone sees the most common outcome; a plan shows the rest.
 */
export function StatusNext({ status, kind, next, all }: { status: string; kind: string; next: EngineNext; all: boolean }) {
  const shown = all ? next.destinations.slice(0, 3) : next.destinations.slice(0, 1);
  const more = next.destinations.length - shown.length;
  return (
    <section aria-labelledby="next-title" className={appPanel}>
      <h2 id="next-title" className="text-caption font-medium text-slate">
        What happened after this status
      </h2>
      <p className="mt-2 max-w-prose text-small text-slate">
        {count.format(next.total)} real {kind} cases moved on from <span className="font-medium text-midnight">{status}</span> in the last{" "}
        {next.windowDays} days.
      </p>
      <ul className={`mt-3 grid gap-3 ${shown.length > 1 ? "sm:grid-cols-2 lg:grid-cols-3" : ""}`}>
        {shown.map((d) => (
          <li key={d.to} className="rounded-xl border border-border bg-cloud p-4">
            <p className="text-small font-semibold text-midnight">{NAMES[d.to] ?? d.to}</p>
            <div className="mt-2 flex flex-wrap gap-x-8 gap-y-2">
              <p>
                <span className="block text-body font-semibold text-midnight tabular-nums">{Math.round((d.cases / next.total) * 100)}%</span>
                <span className="block text-caption text-slate">of those cases</span>
              </p>
              {d.days && (
                <p>
                  <span className="block text-body font-semibold text-midnight tabular-nums">{d.days[1]} days</span>
                  <span className="block text-caption text-slate">after USCIS got the case, for half of them</span>
                </p>
              )}
            </div>
            <p className="mt-2 text-caption text-slate">
              {count.format(d.cases)} cases{d.days ? ` · middle half: ${d.days[0]} to ${d.days[2]} days` : ""}
            </p>
          </li>
        ))}
      </ul>
      {!all && more > 0 && (
        <a href="#alerts-title" className={`${appLink} mt-2`}>
          Turn on alerts to see {more === 1 ? "the other outcome" : `${more} more outcomes`}
          <ArrowRight aria-hidden className="size-3.5" />
        </a>
      )}
      <p className="mt-3 text-caption text-slate">
        This is the next status we recorded, which can skip steps in between. It shows what happened to other cases, not your chances.
      </p>
    </section>
  );
}
