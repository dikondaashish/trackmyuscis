"use client";

import { useId, useState } from "react";
import { aboutMonths, greenCardWait, rangeText } from "@/lib/green-card-wait";
import { isDate } from "@/lib/opt-dates";
import { card } from "@/lib/ui";
import { cutoffText, monthName, VB_CATEGORIES, VB_COUNTRIES, VB_FIRST, type CategoryId, type CountryId } from "@/lib/visa-bulletin";
import { DateField, Facts, Points, Select, Verdict } from "./ToolBits";

/** A rough wait for a priority date, from how fast its Visa Bulletin line has moved since 2023. */
export function GreenCardWait() {
  const id = useId();
  const [category, setCategory] = useState<CategoryId>("EB2");
  const [country, setCountry] = useState<CountryId>("india");
  const [pd, setPd] = useState("");

  const w = isDate(pd) ? greenCardWait(category, country, pd) : null;
  const perYear = (d: number) => `${aboutMonths(Math.max(1, Math.round((d * 12) / 30.44))).replace("about ", "")} a year`;

  return (
    <div className={`${card} @container overflow-hidden`}>
      <div className="grid gap-4 p-5 sm:p-6 @lg:grid-cols-3">
        <Select
          id={`${id}-cat`}
          label="Category"
          value={category}
          onChange={setCategory}
          options={VB_CATEGORIES.map((c) => ({ value: c.id, label: c.code }))}
        />
        <Select
          id={`${id}-country`}
          label="Country of chargeability"
          value={country}
          onChange={setCountry}
          options={VB_COUNTRIES.map((c) => ({ value: c.id, label: c.label }))}
        />
        <DateField id={`${id}-pd`} label="Priority date" value={pd} onChange={setPd} help="On your I-797 for the I-140 or I-130." />
      </div>

      <div className="grid gap-6 border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
        {!w ? (
          <p className="text-body text-slate">Enter your priority date to see a rough wait.</p>
        ) : w.kind === "current" ? (
          <Verdict
            tone="success"
            badge="Current now"
            text={`Your priority date is current in the ${monthName(w.latest)} Visa Bulletin (Final Action Dates).`}
          />
        ) : w.kind === "unavailable" ? (
          <Verdict
            tone="warning"
            badge="Unavailable"
            text={`No visas are available in this category in the ${monthName(w.latest)} bulletin, so there's no wait to estimate.`}
          />
        ) : w.kind === "stalled" ? (
          <Verdict
            tone="warning"
            badge="Not moving"
            text={`The cut-off (${cutoffText(w.cutoff)}) hasn't moved forward since ${VB_FIRST.slice(0, 4)}, so there's no pace to estimate from.`}
          />
        ) : (
          <>
            <div>
              <p className="text-small text-slate">Rough wait from today</p>
              <p className="mt-1 text-h3 text-midnight">{rangeText(w.soonest, w.latestEstimate)}</p>
              <p className="mt-1 text-small text-slate">
                Around {monthName(w.soonestMonth)}
                {w.soonestMonth !== w.latestMonth && ` to ${monthName(w.latestMonth)}`}, if the line keeps its past pace.
              </p>
            </div>
            <Facts
              items={[
                {
                  term: `Cut-off in ${monthName(w.latest)}`,
                  value: cutoffText(w.cutoff),
                },
                ...w.paces.map((p) => ({
                  term: `Moved ${p.label.toLowerCase()}`,
                  value: perYear(p.daysPerMonth),
                })),
              ]}
            />
            <Points
              title="This is an estimate, not a date"
              items={[
                "It only uses how far the cut-off moved in past bulletins. Lines can stop or move back.",
                "Once your date is current, your I-485 can be approved; the case still takes processing time.",
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}
