"use client";

import { useId, useState } from "react";
import { familyCategory, type Petitioner, type Relative } from "@/lib/status-checks";
import { card } from "@/lib/ui";
import { cutoffAt, cutoffText, getCategory, monthName, VB_LATEST } from "@/lib/visa-bulletin";
import { Facts, Points, Segmented, Verdict, YesNo } from "./ToolBits";

/** Which family green card category applies, and whether there's a line to wait in. */
export function FamilyCategoryFinder() {
  const id = useId();
  const [petitioner, setPetitioner] = useState<Petitioner>("citizen");
  const [relative, setRelative] = useState<Relative>("spouse");
  const [under21, setUnder21] = useState<boolean | null>(null);
  const [married, setMarried] = useState<boolean | null>(null);
  const [adult, setAdult] = useState<boolean | null>(null);

  const needsChild = relative === "child";
  const needsAdult = petitioner === "citizen" && (relative === "parent" || relative === "sibling");
  const ready = (!needsChild || (married !== null && (married || under21 !== null))) && (!needsAdult || adult !== null);
  const a = ready
    ? familyCategory(petitioner, relative, {
        relativeUnder21: under21 ?? false,
        relativeMarried: married ?? false,
        petitionerAdult: adult ?? true,
      })
    : null;

  return (
    <div className={`${card} @container overflow-hidden`}>
      <div className="grid gap-5 p-5 sm:p-6">
        <Segmented
          name={`${id}-who`}
          legend="Who is filing?"
          value={petitioner}
          onChange={setPetitioner}
          options={[
            { value: "citizen", label: "A U.S. citizen" },
            { value: "resident", label: "A green card holder" },
          ]}
        />
        <Segmented
          name={`${id}-rel`}
          legend="For their"
          value={relative}
          onChange={setRelative}
          options={[
            { value: "spouse", label: "Spouse" },
            { value: "child", label: "Son or daughter" },
            { value: "parent", label: "Parent" },
            { value: "sibling", label: "Brother or sister" },
          ]}
        />
        {needsChild && (
          <>
            <YesNo name={`${id}-married`} question="Is the son or daughter married?" value={married} onChange={setMarried} />
            {married === false && <YesNo name={`${id}-u21`} question="Are they under 21?" value={under21} onChange={setUnder21} />}
          </>
        )}
        {needsAdult && <YesNo name={`${id}-adult`} question="Is the citizen 21 or older?" value={adult} onChange={setAdult} />}
      </div>

      <div className="grid gap-6 border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
        {!a ? (
          <p className="text-body text-slate">Answer the questions to see the category.</p>
        ) : a.kind === "immediate" ? (
          <Verdict
            tone="success"
            badge="Immediate relative"
            text="No waiting line: a visa is always available in this category. The wait is only USCIS's processing time."
          />
        ) : a.kind === "preference" ? (
          <>
            <Verdict
              tone="info"
              badge={a.category}
              text={`${getCategory(a.category)?.name}. This category has a yearly limit, so there's a line: the priority date has to be current in the Visa Bulletin.`}
            />
            <Facts
              items={[
                {
                  term: `${a.category} cut-off in ${monthName(VB_LATEST)} (most countries)`,
                  value: cutoffText(cutoffAt("final", a.category, "row", VB_LATEST)),
                },
                { term: "Form to file", value: "Form I-130" },
              ]}
            />
          </>
        ) : (
          <Verdict tone="warning" badge={a.kind === "not-yet" ? "Not yet" : "Not possible"} text={a.reason} />
        )}
        {a && a.kind !== "none" && a.kind !== "not-yet" && (
          <Points
            title="Good to know"
            items={[
              "A cut-off date means people who filed before it can move ahead now. Countries with long lines (India, China, Mexico, the Philippines) can have earlier dates.",
              "Grandparents, cousins, aunts, uncles and in-laws can't be petitioned for.",
            ]}
          />
        )}
      </div>
    </div>
  );
}
