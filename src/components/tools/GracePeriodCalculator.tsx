"use client";

import { useId, useState } from "react";
import { gracePeriod } from "@/lib/h1b-dates";
import { isDate } from "@/lib/opt-dates";
import { card } from "@/lib/ui";
import { BigDate, DateField, Facts, Points, days, longDate, useToday } from "./ToolBits";

/** The 60-day grace period after an H-1B, L-1 or O-1 job ends (8 CFR 214.1(l)(2)). */
export function GracePeriodCalculator() {
  const endId = useId();
  const i94Id = useId();
  const today = useToday();
  const [ended, setEnded] = useState("");
  const [i94, setI94] = useState("");

  const g = isDate(ended) ? gracePeriod(ended, isDate(i94) ? i94 : undefined) : null;

  return (
    <div className={`${card} @container overflow-hidden`}>
      <div className="grid gap-4 p-5 sm:p-6 @lg:grid-cols-2">
        <DateField
          id={endId}
          label="Last day of your job"
          value={ended}
          onChange={setEnded}
          help="Usually your last paid day. Ask your employer in writing."
        />
        <DateField id={i94Id} label="Date on your I-94" optional value={i94} onChange={setI94} help="Your grace period can't go past it." />
      </div>

      <div className="grid gap-6 border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
        {g ? (
          <>
            <BigDate label="Last day of your grace period" date={g.lastDay} today={today} />
            <Facts
              items={[
                { term: "Grace period starts", value: longDate(g.starts) },
                { term: "Length", value: g.cutByI94 ? `${days(g.length)}, cut short by your I-94` : days(g.length) },
              ]}
            />
            <Points
              title={`Before ${longDate(g.lastDay)}, one of these needs to happen`}
              items={[
                "A new employer files an H-1B petition for you. You can start the new job once it's properly filed.",
                "You file to change to another status, such as H-4, F-1 or B-2 visitor.",
                "You file for a green card (Form I-485), if you're eligible to.",
                "You leave the United States.",
              ]}
            />
            <Points
              title="Good to know"
              items={[
                "You can't work during the grace period.",
                "It covers your H-4 spouse and children too.",
                "You get it once for each approved H-1B period, not once per job.",
              ]}
            />
          </>
        ) : (
          <p className="text-body text-slate">Enter the last day of your job to see your grace period.</p>
        )}
      </div>
    </div>
  );
}
