"use client";

import { useId, useState } from "react";
import { isDate } from "@/lib/opt-dates";
import { jobChange, PORT_DAYS, type I140State } from "@/lib/status-checks";
import { card } from "@/lib/ui";
import { DateField, Facts, Points, Segmented, Verdict, YesNo, days, longDate, useToday } from "./ToolBits";

/** Whether someone with a pending employment-based I-485 can change jobs and keep the case (AC21). */
export function JobChangeCheck() {
  const id = useId();
  const today = useToday();
  const [filed, setFiled] = useState("");
  const [i140, setI140] = useState<I140State>("approved");
  const [similar, setSimilar] = useState<boolean | null>(null);

  const r = today && isDate(filed) && similar !== null ? jobChange(filed, today, i140, similar) : null;

  return (
    <div className={`${card} @container overflow-hidden`}>
      <div className="grid gap-5 p-5 sm:p-6">
        <DateField
          id={`${id}-filed`}
          label="Your I-485 was filed on"
          value={filed}
          onChange={setFiled}
          help="The received date on your I-485 receipt notice."
        />
        <Segmented
          name={`${id}-i140`}
          legend="Your I-140 is"
          value={i140}
          onChange={setI140}
          options={[
            { value: "approved", label: "Approved" },
            { value: "pending", label: "Still pending" },
            { value: "revoked", label: "Revoked" },
          ]}
        />
        <YesNo
          name={`${id}-similar`}
          question="Is the new job in the same or a similar line of work as the one on your I-140?"
          value={similar}
          onChange={setSimilar}
        />
      </div>

      <div className="grid gap-6 border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
        {!r ? (
          <p className="text-body text-slate">Enter your I-485 filing date and answer the questions.</p>
        ) : (
          <>
            {r.kind === "ready" && (
              <Verdict
                tone="success"
                badge="You can change jobs"
                text="Your I-485 has been pending 180 days and your I-140 is approved, so you can move to the new job and keep your green card case. Tell USCIS with Form I-485 Supplement J."
              />
            )}
            {r.kind === "wait" && (
              <Verdict
                tone="info"
                badge={`${days(r.daysLeft)} to go`}
                text={`You can change jobs and keep your case from ${longDate(r.from)}, when your I-485 has been pending ${PORT_DAYS} days.`}
              />
            )}
            {r.kind === "pending-i140" && (
              <Verdict
                tone="warning"
                badge="Only if the I-140 is approved"
                text="Your I-485 has been pending 180 days, so you can move, but it only works if USCIS approves your I-140. If it's denied, your green card case fails too."
              />
            )}
            {r.kind === "no" && (
              <Verdict
                tone="warning"
                badge="Not under this rule"
                text={
                  r.reason === "revoked"
                    ? "A revoked I-140 can't carry your case to a new job. Talk to an immigration lawyer before you move."
                    : "The new job has to be in the same or a similar line of work. A different kind of job usually needs a new PERM and I-140."
                }
              />
            )}
            {r.kind !== "no" && (
              <Facts
                items={[
                  { term: "I-485 filed", value: longDate(filed) },
                  { term: `${PORT_DAYS} days pending on`, value: longDate("from" in r ? r.from : r.since) },
                ]}
              />
            )}
            <Points
              title="Good to know"
              items={[
                "The new job has to be a permanent, full-time job offer. Your new employer signs Supplement J.",
                "Similar means the jobs share essential duties, not just the same title.",
                "On H-1B too? The new employer also needs to file an H-1B petition for you.",
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}
