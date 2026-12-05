"use client";

import { useId, useState } from "react";
import { isDate } from "@/lib/opt-dates";
import { cspa, yearsBetween } from "@/lib/more-tools";
import { card } from "@/lib/ui";
import { DateField, Facts, Points, Segmented, Verdict, days, longDate, useToday } from "./ToolBits";

/** Whether a child stays under 21 for the green card under the Child Status Protection Act. */
export function CspaCheck() {
  const id = useId();
  const today = useToday();
  const [mode, setMode] = useState<"preference" | "citizen">("preference");
  const [birth, setBirth] = useState("");
  const [filed, setFiled] = useState("");
  const [approved, setApproved] = useState("");
  const [current, setCurrent] = useState("");

  const ready = today && isDate(birth) && isDate(filed);

  return (
    <div className={`${card} @container overflow-hidden`}>
      <div className="grid gap-5 p-5 sm:p-6">
        <Segmented
          name={`${id}-mode`}
          legend="How is the child immigrating?"
          value={mode}
          onChange={setMode}
          options={[
            { value: "preference", label: "Family or employment preference" },
            { value: "citizen", label: "Child of a U.S. citizen" },
          ]}
        />
        <div className="grid gap-4 @lg:grid-cols-2">
          <DateField id={`${id}-birth`} label="Child's date of birth" value={birth} onChange={setBirth} />
          <DateField
            id={`${id}-filed`}
            label={mode === "citizen" ? "Form I-130 filed on" : "Petition filed on"}
            value={filed}
            onChange={setFiled}
            help={mode === "citizen" ? undefined : "The receipt date of the I-130 or I-140, not the priority date."}
          />
          {mode === "preference" && (
            <>
              <DateField
                id={`${id}-approved`}
                label="Petition approved on"
                optional
                value={approved}
                onChange={setApproved}
                help="Leave empty while it's pending."
              />
              <DateField
                id={`${id}-current`}
                label="Priority date became current on"
                optional
                value={current}
                onChange={setCurrent}
                help="The first day of the month it was current in Final Action Dates. Leave empty if not yet."
              />
            </>
          )}
        </div>
      </div>

      <div className="grid gap-6 border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
        {!ready ? (
          <p className="text-body text-slate">Enter the child&apos;s date of birth and the filing date.</p>
        ) : mode === "citizen" ? (
          <Citizen birth={birth} filed={filed} />
        ) : (
          <Preference
            birth={birth}
            filed={filed}
            approved={isDate(approved) ? approved : null}
            current={isDate(current) ? current : null}
            today={today}
          />
        )}
      </div>
    </div>
  );
}

function Citizen({ birth, filed }: { birth: string; filed: string }) {
  const age = yearsBetween(birth, filed);
  return (
    <>
      {age < 21 ? (
        <Verdict
          tone="success"
          badge="Age frozen under 21"
          text={`The child was ${age} when the I-130 was filed, so their age is frozen there. They stay a child for this case as long as they stay unmarried.`}
        />
      ) : (
        <Verdict
          tone="warning"
          badge="21 or older at filing"
          text="The child was already 21 when the I-130 was filed, so CSPA doesn't keep them in the child category."
        />
      )}
      <Points
        title="Good to know"
        items={["Getting married ends the protection.", "There's no 1-year deadline to apply in this category."]}
      />
    </>
  );
}

function Preference({
  birth,
  filed,
  approved,
  current,
  today,
}: {
  birth: string;
  filed: string;
  approved: string | null;
  current: string | null;
  today: string;
}) {
  const r = cspa({ birth, filed, approved, current }, today);
  return (
    <>
      {r.under21 === null ? (
        <Verdict
          tone={r.ageOutDay > today ? "info" : "warning"}
          badge="Not available yet"
          text={
            r.ageOutDay > today
              ? `To stay under 21, a visa needs to become available before ${longDate(r.ageOutDay)}${approved ? "" : ", and that day moves later while the petition is pending"}.`
              : `A visa would have needed to become available before ${longDate(r.ageOutDay)}. Ask a lawyer whether another category (like F2B) can help.`
          }
        />
      ) : r.under21 ? (
        <Verdict
          tone="success"
          badge={`CSPA age ${r.cspaAge}`}
          text={`Under 21, so the child can immigrate with the family. Apply by ${longDate(r.seekBy!)}.`}
        />
      ) : (
        <Verdict
          tone="warning"
          badge={`CSPA age ${r.cspaAge}`}
          text="21 or older, so the child ages out of this case. Ask a lawyer whether another category can help."
        />
      )}
      <Facts
        items={[
          { term: "21st birthday", value: longDate(r.turns21) },
          {
            term: approved ? "Petition was pending" : "Pending so far",
            value: days(r.pendingDays),
          },
          ...(r.available ? [{ term: "Visa became available", value: longDate(r.available) }] : []),
          { term: "Must be available before", value: longDate(r.ageOutDay) },
        ]}
      />
      <Points
        title="Good to know"
        items={[
          `Apply within 1 year of the visa becoming available: file Form I-485, or submit the DS-260 or pay the visa fee if applying abroad.${r.seekBy ? ` Here that's by ${longDate(r.seekBy)}.` : ""}`,
          "The child must stay unmarried until they get the green card.",
          "Applications filed before August 15, 2025 may use an older rule (the Dates for Filing chart). Check with a lawyer.",
        ]}
      />
    </>
  );
}
