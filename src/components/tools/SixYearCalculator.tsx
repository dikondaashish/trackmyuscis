"use client";

import { useId, useState } from "react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { H1B_RULES, sixYearEnd } from "@/lib/h1b-dates";
import { addDays, isDate } from "@/lib/opt-dates";
import { card } from "@/lib/ui";
import { BigDate, DateField, Facts, NumberField, Points, days, longDate, useToday, whole } from "./ToolBits";

/** When six years in H-1B run out, and whether a green card case can take it further. */
export function SixYearCalculator() {
  const startId = useId();
  const outId = useId();
  const lId = useId();
  const filedId = useId();
  const approvedId = useId();
  const today = useToday();
  const [start, setStart] = useState("");
  const [outside, setOutside] = useState("");
  const [lDays, setLDays] = useState("");
  const [filed, setFiled] = useState("");
  const [approved, setApproved] = useState(false);

  const s = isDate(start) ? sixYearEnd(start, whole(outside), whole(lDays)) : null;

  return (
    <div className={`${card} @container overflow-hidden`}>
      <div className="grid gap-4 p-5 sm:p-6 @lg:grid-cols-2">
        <DateField
          id={startId}
          label="First day in H-1B status"
          value={start}
          onChange={setStart}
          help="The start date on your first H-1B approval, or the day you entered on it."
        />
        <NumberField
          id={outId}
          label="Days outside the U.S. while on H-1B"
          value={outside}
          onChange={setOutside}
          help="Count trips of more than 24 hours. These days can be added back."
        />
        <NumberField id={lId} label="Days already spent in L-1 status" value={lDays} onChange={setLDays} help="L-1 time counts toward the same six years." />
        <DateField
          id={filedId}
          label="PERM or I-140 filed on"
          optional
          value={filed}
          onChange={setFiled}
          help="The earliest of the two, if your employer has started your green card."
        />
        <label htmlFor={approvedId} className="flex min-h-11 w-fit cursor-pointer items-center gap-3 text-body text-midnight @lg:col-span-2">
          <input
            id={approvedId}
            type="checkbox"
            checked={approved}
            onChange={(e) => setApproved(e.target.checked)}
            className="size-5 shrink-0 cursor-pointer accent-blue"
          />
          My I-140 is approved
        </label>
      </div>

      <div className="grid gap-6 border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
        {s ? (
          <>
            <BigDate label="Your six years end on" date={s.maxOut} today={today} />
            <Facts
              items={[
                { term: "Six years without changes", value: longDate(s.plain) },
                { term: "Days added back", value: days(whole(outside)) },
                { term: "L-1 time taken off", value: days(whole(lDays)) },
                { term: "PERM or I-140 needed by", value: longDate(s.ac21FileBy) },
              ]}
            />
            <Extension approved={approved} filed={isDate(filed) ? filed : null} fileBy={s.ac21FileBy} />
            <Points
              title="Good to know"
              items={[
                "Your employer asks USCIS to add back days outside the U.S. in the extension petition, with proof such as passport stamps, I-94 records or tickets. USCIS can grant all, part or none of them.",
                "After a full year living outside the U.S., you can start a new six years.",
                `If your employer files the extension on time, you can keep working for them for up to ${H1B_RULES.pendingWorkDays} days after your current approval ends while USCIS decides.`,
              ]}
            />
          </>
        ) : (
          <p className="text-body text-slate">Enter your first day in H-1B status to see when your six years end.</p>
        )}
      </div>
    </div>
  );
}

/** Whether a green card case can take the H-1B past six years, and how. */
function Extension({ approved, filed, fileBy }: { approved: boolean; filed: string | null; fileBy: string }) {
  let tone: "success" | "warning" | "info";
  let badge: string;
  let text: string;
  if (approved) {
    tone = "success";
    badge = "3-year extensions";
    text = "With an approved I-140, you can extend past six years in steps of up to 3 years for as long as your priority date isn't current.";
  } else if (filed && filed <= fileBy) {
    tone = "success";
    badge = "1-year extensions";
    text = `Your PERM or I-140 was filed at least ${H1B_RULES.ac21Days} days before your six years end, so you can extend in steps of up to 1 year while it's pending.`;
  } else if (filed) {
    tone = "warning";
    badge = "Not in time";
    text = `It was filed less than ${H1B_RULES.ac21Days} days before your six years end. 365 days pass on ${longDate(addDays(filed, H1B_RULES.ac21Days))}; an approved I-140 before then also works.`;
  } else {
    tone = "info";
    badge = "Not started";
    text = `To go past six years, your employer needs to file PERM or an I-140 for you by ${longDate(fileBy)}, or get an I-140 approved before your six years end.`;
  }
  return (
    <div>
      <p className="text-small font-semibold text-midnight">Going past six years</p>
      <p className="mt-2">
        <StatusBadge tone={tone}>{badge}</StatusBadge>
      </p>
      <p className="mt-2 text-small text-slate">{text}</p>
    </div>
  );
}
