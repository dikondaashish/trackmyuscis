"use client";

import { useId, useState } from "react";
import { isDate } from "@/lib/opt-dates";
import { decisionAround, eadRenewFrom, fileByForDecision } from "@/lib/more-tools";
import { card } from "@/lib/ui";
import { BigDate, DateField, Facts, Points, Segmented, Verdict, longDate, useToday } from "./ToolBits";

export type PostedTime = { months: number; checked: string };

/**
 * When to renew a work permit ((c)(9)) and advance parole while an I-485 is pending. `ead` and `ap`
 * are USCIS's posted processing times (the slowest office), read on the server.
 */
export function RenewalPlanner({ ead, ap }: { ead: PostedTime | null; ap: PostedTime | null }) {
  const id = useId();
  const today = useToday();
  const [cards, setCards] = useState<"combo" | "separate">("combo");
  const [eadExp, setEadExp] = useState("");
  const [apExp, setApExp] = useState("");

  const eadDate = isDate(eadExp) ? eadExp : null;
  const apDate = cards === "combo" ? eadDate : isDate(apExp) ? apExp : null;

  return (
    <div className={`${card} @container overflow-hidden`}>
      <div className="grid gap-5 p-5 sm:p-6">
        <Segmented
          name={`${id}-cards`}
          legend="What do you have now?"
          value={cards}
          onChange={setCards}
          options={[
            { value: "combo", label: "One combo card" },
            { value: "separate", label: "Separate documents" },
          ]}
        />
        <div className="grid gap-4 @lg:grid-cols-2">
          <DateField
            id={`${id}-ead`}
            label={cards === "combo" ? "Combo card expires on" : "Work permit expires on"}
            value={eadExp}
            onChange={setEadExp}
          />
          {cards === "separate" && (
            <DateField id={`${id}-ap`} label="Advance parole expires on" optional value={apExp} onChange={setApExp} />
          )}
        </div>
      </div>

      <div className="grid gap-6 border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
        {eadDate ? (
          <>
            <BigDate label="File your work permit renewal from" date={eadRenewFrom(eadDate)} today={today} opens />
            {ead && (
              <Facts
                items={[
                  {
                    term: "USCIS's posted time",
                    value: `${ead.months} months (checked ${longDate(ead.checked)})`,
                  },
                  {
                    term: "Filed on the first day, a decision around",
                    value: longDate(decisionAround(eadRenewFrom(eadDate), ead.months)),
                  },
                ]}
              />
            )}
            {ead && decisionAround(eadRenewFrom(eadDate), ead.months) > eadDate && (
              <Verdict
                tone="warning"
                badge="Expect a gap"
                text={`At USCIS's posted time, a renewal filed on the first day would be decided after your card expires on ${longDate(eadDate)}. Renewals filed now don't get an automatic extension, so plan for time without a work permit.`}
              />
            )}
            {apDate && ap && (
              <div className="grid gap-3">
                <p className="text-small font-semibold text-midnight">Travel document (advance parole)</p>
                <Facts
                  items={[
                    {
                      term: "Earliest filing date",
                      value: "None set by USCIS",
                    },
                    {
                      term: `To have it before ${longDate(apDate)}, file by`,
                      value:
                        today && fileByForDecision(apDate, ap.months) < today
                          ? "As soon as you can"
                          : longDate(fileByForDecision(apDate, ap.months)),
                    },
                  ]}
                />
                <p className="text-small text-slate">Based on USCIS&apos;s posted time of {ap.months} months for advance parole.</p>
              </div>
            )}
            <Points
              title="Good to know"
              items={[
                "File both on the same day (Form I-765 and Form I-131) to get one combo card back.",
                "Don't leave the U.S. while your I-485 is pending without valid advance parole: USCIS will deny the green card application in most cases.",
                "Keep working only while your card is valid. There's no automatic extension for renewals filed now.",
              ]}
            />
          </>
        ) : (
          <p className="text-body text-slate">Enter when your card expires to see when to renew.</p>
        )}
      </div>
    </div>
  );
}
