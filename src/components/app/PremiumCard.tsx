import { Lock } from "lucide-react";
import type { PremiumUse } from "@/lib/uscis-premium";
import { appBtnPrimary } from "@/lib/ui";
import { ChartCard, Chip, Headline } from "@/components/app/charts/ChartCard";
import { BarChart } from "@/components/app/charts/BarChart";
import { Legend } from "@/components/app/charts/chart-core";
import { CountUp } from "@/components/app/charts/Pieces";

const count = new Intl.NumberFormat("en-US");
const C = { withFiling: "#285AC7", upgrades: "#93B2EA" };
/** "Apr–Jun 2026" as "Apr–Jun ’26". */
const short = (label: string) => label.replace(/ \d{2}(\d{2})$/, " ’$1");

/**
 * How much premium processing is used for this form across the U.S.: requests in the newest
 * quarter, filed with a new petition (or application) or as an upgrade, and about how many new
 * filings came with it; with a plan, the same by quarter.
 */
export function PremiumCard({ use, kind, yours, full, canBuy }: { use: PremiumUse; kind: string | null; yours: boolean; full: boolean; canBuy: boolean }) {
  const { form, noun, quarters } = use;
  const latest = quarters.at(-1)!;
  const per100 = latest.share === null ? null : Math.round(latest.share * 100);
  const tiles = [
    { label: "Premium requests", value: latest.withFiling + latest.upgrades },
    { label: `Filed with a new ${noun}`, value: latest.withFiling },
    { label: `Upgrades of a pending ${noun}`, value: latest.upgrades },
  ];

  return (
    <>
      <ChartCard
        id="uscis-premium"
        wide
        title="Premium processing"
        right={<Chip tone="info">Latest: {latest.label}</Chip>}
        headline={per100 === null ? undefined : <Headline>About {per100} in 100</Headline>}
        sub={`${per100 === null ? `Premium processing requests for Form ${form} in ${latest.label}` : `${use.filedWhat} came with premium processing in ${latest.label}`}.${
          kind ? ` USCIS's premium report counts every Form ${form} together, not only ${kind}.` : use.note ? ` ${use.note}` : ""
        }${yours ? " Your case is on premium processing too." : ""}`}
        note={`From USCIS's quarterly report of premium processing requests (Form I-907), as published.${
          per100 === null
            ? ""
            : ` "About ${per100} in 100" compares requests filed with a new ${noun} to ${use.filedWhat} in the same quarter, so it is close, not exact.`
        }`}
      >
        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {tiles.map((t, i) => (
            <div key={t.label} className={`rounded-xl border p-3 ${i === 0 ? "border-blue/20 bg-ice" : "border-border bg-white"}`}>
              <dt className="text-caption text-slate">{t.label}</dt>
              <dd className="mt-0.5 text-h3 text-midnight tabular-nums">
                <CountUp value={t.value} />
              </dd>
            </div>
          ))}
        </dl>
        {!full && canBuy && quarters.length >= 2 && (
          <div className="mt-4 flex flex-col gap-3 rounded-lg border border-border bg-cloud p-3 sm:flex-row sm:items-center">
            <p className="flex-1 text-small text-slate">
              <Lock aria-hidden className="mr-1 inline size-3.5 align-[-2px] text-slate" />
              {quarters.length} quarters of premium processing requests as a chart
              {per100 === null ? "." : `, with how many new ${noun}s came with it each quarter.`}
            </p>
            <a href="#alerts-title" className={`${appBtnPrimary} shrink-0`}>
              Unlock
            </a>
          </div>
        )}
      </ChartCard>

      {full && quarters.length >= 2 && (
        <ChartCard
          id="uscis-premium-quarters"
          wide
          title="Premium processing, by quarter"
          right={
            <Legend
              items={[
                { label: `With a new ${noun}`, color: C.withFiling },
                { label: "Upgrade", color: C.upgrades },
              ]}
            />
          }
          sub={`Premium processing requests for Form ${form}, filed with a new ${noun} or as an upgrade of one already pending.`}
        >
          <BarChart
            label={`Premium processing requests for Form ${form} by quarter.`}
            format="count"
            axisFormat="compact"
            height={220}
            total="Requests"
            layers={[
              { key: "withFiling", label: `With a new ${noun}`, color: C.withFiling },
              { key: "upgrades", label: "Upgrade", color: C.upgrades },
            ]}
            columns={quarters.map((q) => ({
              title: q.label,
              tick: short(q.label),
              values: [q.withFiling, q.upgrades],
              note:
                q.share === null || q.filed === null
                  ? null
                  : `About ${Math.round(q.share * 100)} in 100 of ${count.format(q.filed)} ${use.filedWhat.replace(/ \(.*\)$/, "")}`,
            }))}
          />
        </ChartCard>
      )}
    </>
  );
}
