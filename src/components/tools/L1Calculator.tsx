"use client";

import { useId, useState } from "react";
import { isDate } from "@/lib/opt-dates";
import { L1_YEARS, l1End } from "@/lib/more-tools";
import { card } from "@/lib/ui";
import { BigDate, DateField, Facts, NumberField, Points, Segmented, days, longDate, useToday, whole } from "./ToolBits";

/** When L-1 time runs out: 7 years for L-1A, 5 for L-1B, with H time counted against it. */
export function L1Calculator() {
  const id = useId();
  const today = useToday();
  const [kind, setKind] = useState<"a" | "b">("a");
  const [start, setStart] = useState("");
  const [hDays, setHDays] = useState("");

  const r = isDate(start) ? l1End(start, kind, whole(hDays)) : null;

  return (
    <div className={`${card} @container overflow-hidden`}>
      <div className="grid gap-5 p-5 sm:p-6">
        <Segmented
          name={`${id}-kind`}
          legend="Which L-1?"
          value={kind}
          onChange={setKind}
          options={[
            {
              value: "a",
              label: `L-1A manager or executive (${L1_YEARS.a} years)`,
            },
            {
              value: "b",
              label: `L-1B specialized knowledge (${L1_YEARS.b} years)`,
            },
          ]}
        />
        <div className="grid gap-4 @lg:grid-cols-2">
          <DateField
            id={`${id}-start`}
            label="First day in L-1 status"
            value={start}
            onChange={setStart}
            help="The start date on your first L-1 approval."
          />
          <NumberField
            id={`${id}-h`}
            label="Days already spent in H status"
            value={hDays}
            onChange={setHDays}
            help="H-1B time counts toward the L-1 limit."
          />
        </div>
      </div>

      <div className="grid gap-6 border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
        {r ? (
          <>
            <BigDate label="Your L-1 time ends on" date={r.maxOut} today={today} />
            <Facts
              items={[
                {
                  term: `${L1_YEARS[kind]} years without changes`,
                  value: longDate(r.plain),
                },
                { term: "H time taken off", value: days(whole(hDays)) },
              ]}
            />
            <Points
              title="Good to know"
              items={[
                "Moving from L-1B to L-1A? The 7 years count your L-1B time too, and USCIS expects at least 6 months in the managerial or executive role before the extra time.",
                "Time spent outside the U.S. may be added back to your L-1 time. Your employer asks USCIS for it, with proof of each trip.",
                "After the limit, you need a full year living outside the U.S. before a new L-1 or H-1B.",
                "If your job doesn't keep you in the U.S. most of the year (6 months a year or less, or seasonal), the limit may not apply.",
              ]}
            />
          </>
        ) : (
          <p className="text-body text-slate">Enter your first day in L-1 status to see when your time ends.</p>
        )}
      </div>
    </div>
  );
}
