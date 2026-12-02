import { Lock } from "lucide-react";
import type { EbPlace } from "@/lib/eb-inventory";
import { appBtnPrimary } from "@/lib/ui";
import { ChartCard, Chip } from "@/components/app/charts/ChartCard";
import { BarChart } from "@/components/app/charts/BarChart";
import { Legend } from "@/components/app/charts/chart-core";
import { StatusBadge } from "@/components/ui/StatusBadge";

const count = new Intl.NumberFormat("en-US");
const C = { available: "#087F79", waiting: "#93B2EA" };

/** "12,345", or "at least 12,345" when USCIS hid some small counts in it, or "a few" for only hidden ones. */
function amount(t: { n: number; hidden: boolean }) {
  if (t.hidden && t.n === 0) return "a few";
  return t.hidden ? `at least ${count.format(t.n)}` : count.format(t.n);
}

/**
 * Where an employment-based I-485 sits in USCIS's inventory of pending applications: how many in
 * the same category and country have an earlier priority date, the same month and a later one,
 * whether a visa number was available for the month, and (with a plan) the line by year.
 */
export function EbInventoryCard({ place, full, canBuy }: { place: EbPlace; full: boolean; canBuy: boolean }) {
  const tiles = [
    place.ahead ? { label: "Earlier priority date", value: place.ahead, tone: true } : null,
    place.same ? { label: `Also ${place.priority}`, value: place.same, tone: false } : null,
    { label: place.grouped ? `Priority date ${place.grouped.before} or later` : "Later priority date", value: place.behind, tone: false },
    { label: `All pending in ${place.line}`, value: place.total, tone: false },
  ].filter((t): t is { label: string; value: { n: number; hidden: boolean }; tone: boolean } => t !== null);

  return (
    <>
      <ChartCard
        id="eb-line"
        wide
        title="Your place in the green card line"
        right={<Chip tone="info">As of {place.asOf}</Chip>}
        sub={`Pending employment-based green card applications (Form I-485) in ${place.line}, by priority date. Yours is ${place.priority}.`}
        note="From USCIS's inventory of pending employment-based I-485s, as published. It counts only applications already filed in the U.S., not people waiting abroad or who haven't filed yet, and someone can have more than one. Small counts USCIS hides aren't added in."
      >
        {place.status && (
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone={place.status === "available" ? "success" : "info"}>
              {place.status === "available" ? "Visa number available" : place.status === "split" ? "Cut-off in your month" : "Waiting for a visa number"}
            </StatusBadge>
            <p className="text-small text-slate">
              {place.status === "available"
                ? `When USCIS counted, a visa number was available for ${place.priority} under the visa bulletin it used.`
                : place.status === "split"
                  ? `When USCIS counted, the visa bulletin's cut-off fell inside ${place.priority}: earlier days of the month had a visa number, later ones didn't.`
                  : `When USCIS counted, ${place.priority} was still waiting for a visa number under the visa bulletin it used.`}
            </p>
          </div>
        )}
        <dl className={`grid grid-cols-2 gap-3 lg:grid-cols-4 ${place.status ? "mt-4" : ""}`}>
          {tiles.map((t) => (
            <div key={t.label} className={`rounded-xl border p-3 ${t.tone ? "border-blue/20 bg-ice" : "border-border bg-white"}`}>
              <dt className="text-caption text-slate">{t.label}</dt>
              <dd className="mt-0.5 text-h3 text-midnight tabular-nums">{amount(t.value)}</dd>
            </div>
          ))}
        </dl>
        {place.grouped && (
          <p className="mt-3 text-small text-slate">
            USCIS groups every priority date before {place.grouped.before} together, so it can&apos;t say how many of those{" "}
            <span className="font-semibold text-midnight tabular-nums">{amount(place.grouped.count)}</span> are ahead of yours.
          </p>
        )}
        {!full && canBuy && (
          <div className="mt-4 flex flex-col gap-3 rounded-lg border border-border bg-cloud p-3 sm:flex-row sm:items-center">
            <p className="flex-1 text-small text-slate">
              <Lock aria-hidden className="mr-1 inline size-3.5 align-[-2px] text-slate" />
              The whole line by priority-date year, with your year marked and how many already have a visa number.
            </p>
            <a href="#alerts-title" className={`${appBtnPrimary} shrink-0`}>
              Unlock
            </a>
          </div>
        )}
      </ChartCard>

      {full && (
        <ChartCard
          id="eb-line-years"
          wide
          title="The line by priority-date year"
          right={
            <Legend
              items={[
                { label: "Visa available", color: C.available },
                { label: "Waiting for a visa", color: C.waiting },
              ]}
            />
          }
          sub={`Pending applications in ${place.line}, by the year of their priority date.`}
        >
          <BarChart
            label={`Pending employment-based I-485s in ${place.line} by priority-date year.`}
            format="count"
            axisFormat="compact"
            height={240}
            total="Pending"
            layers={[
              { key: "available", label: "Visa available", color: C.available },
              { key: "waiting", label: "Waiting for a visa", color: C.waiting },
            ]}
            columns={place.years.map((y) => ({
              title: y.label,
              tick: y.label.replace("Before ", "<"),
              values: [y.available, y.waiting],
              mark: y.you ? "You" : undefined,
            }))}
          />
        </ChartCard>
      )}
    </>
  );
}
