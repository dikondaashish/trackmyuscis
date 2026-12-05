"use client";

import { useId, useState } from "react";
import { isDate } from "@/lib/opt-dates";
import { travelCheck } from "@/lib/status-checks";
import { card } from "@/lib/ui";
import { DateField, Facts, Points, Verdict, days, longDate } from "./ToolBits";

/** How a trip abroad affects a green card and the citizenship clock. */
export function TravelCheck() {
  const id = useId();
  const [left, setLeft] = useState("");
  const [back, setBack] = useState("");

  const t = isDate(left) && isDate(back) && back > left ? travelCheck(left, back) : null;

  return (
    <div className={`${card} @container overflow-hidden`}>
      <div className="grid gap-4 p-5 sm:p-6 @lg:grid-cols-2">
        <DateField id={`${id}-left`} label="You leave (or left) on" value={left} onChange={setLeft} />
        <DateField id={`${id}-back`} label="You come back on" value={back} onChange={setBack} help="Planned or actual." />
      </div>

      <div className="grid gap-6 border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
        {!t ? (
          <p className="text-body text-slate">Enter when you leave and when you come back.</p>
        ) : (
          <>
            {t.risk === "short" && (
              <Verdict
                tone="success"
                badge={`${days(t.days)} abroad`}
                text="Under 6 months. Your green card works to come back, and your citizenship clock keeps running."
              />
            )}
            {t.risk === "long" && (
              <Verdict
                tone="warning"
                badge={`${days(t.days)} abroad`}
                text="Over 6 months. Your green card still works to come back, but USCIS presumes a break in your citizenship clock unless you can show you kept your life here (job, home, taxes)."
              />
            )}
            {t.risk === "year" && (
              <Verdict
                tone="warning"
                badge={`${days(t.days)} abroad`}
                text="1 year or more. Your green card alone won't get you back in: get a re-entry permit before you leave. The trip also breaks your citizenship clock."
              />
            )}
            <Facts
              items={[
                { term: "Come back by this day to stay under 6 months", value: longDate(t.sixMonthsOn) },
                { term: "Come back by this day to stay under 1 year", value: longDate(t.yearOn) },
              ]}
            />
            <Points
              title="Good to know"
              items={[
                "Days you leave and come back don't count as days abroad.",
                "A re-entry permit (Form I-131) is valid for up to 2 years. You have to be in the U.S. when you file it.",
                "Even a shorter trip can raise questions if you seem to have moved abroad, such as a job or home there.",
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}
