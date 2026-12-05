"use client";

import { useId, useState } from "react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { eadRenewFrom, h4EadEligible, H1B_RULES, type H4Answers } from "@/lib/h1b-dates";
import { isDate } from "@/lib/opt-dates";
import { card } from "@/lib/ui";
import { BigDate, DateField, Points, YesNo, useToday } from "./ToolBits";

/** Whether an H-4 spouse can get a work permit, and when to file the renewal. */
export function H4EadChecker() {
  const name = useId();
  const expId = useId();
  const today = useToday();
  const [a, setA] = useState<H4Answers>({ spouse: null, i140Approved: null, ac21Extended: null });
  const [expires, setExpires] = useState("");
  const set = (patch: Partial<H4Answers>) => setA((prev) => ({ ...prev, ...patch }));

  const result = h4EadEligible(a);

  return (
    <div className="grid gap-5">
      <div className={`${card} @container overflow-hidden`}>
        <div className="grid gap-5 p-5 sm:p-6">
          <YesNo name={`${name}-spouse`} question="Are you in H-4 status as the spouse of an H-1B worker?" value={a.spouse} onChange={(v) => set({ spouse: v })} />
          <YesNo
            name={`${name}-i140`}
            question="Does your H-1B spouse have an approved I-140?"
            value={a.i140Approved}
            onChange={(v) => set({ i140Approved: v })}
          />
          <YesNo
            name={`${name}-ac21`}
            question="Was your spouse's H-1B extended past six years because PERM or an I-140 was filed at least a year before?"
            value={a.ac21Extended}
            onChange={(v) => set({ ac21Extended: v })}
          />
        </div>
        <div className="border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
          {result === "yes" ? (
            <Verdict tone="success" badge="You can apply" text="File Form I-765 under category (c)(26), on its own or with your H-4 extension (Form I-539)." />
          ) : result === "no" ? (
            <Verdict
              tone="warning"
              badge="Not yet"
              text={
                a.spouse === false
                  ? "The H-4 work permit is only for spouses of H-1B workers. H-4 children can't get one."
                  : "You can apply once your spouse's I-140 is approved, or once their H-1B is extended past six years."
              }
            />
          ) : (
            <p className="text-body text-slate">Answer the questions to see whether you can get an H-4 work permit.</p>
          )}
        </div>
      </div>

      <div className={`${card} @container overflow-hidden`}>
        <div className="p-5 sm:p-6">
          <DateField id={expId} label="Your H-4 work permit expires on" optional value={expires} onChange={setExpires} help="For a renewal." />
        </div>
        {isDate(expires) && (
          <div className="grid gap-6 border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
            <BigDate label="File your renewal from" date={eadRenewFrom(expires)} today={today} opens />
            <Points
              title="Good to know"
              items={[
                `You can file up to ${H1B_RULES.eadRenewDays} days before the card expires, and not earlier.`,
                "Renewals filed on or after October 30, 2025 don't get an automatic extension, so file as early as you can.",
              ]}
            />
          </div>
        )}
      </div>
    </div>
  );
}

function Verdict({ tone, badge, text }: { tone: "success" | "warning"; badge: string; text: string }) {
  return (
    <div>
      <StatusBadge tone={tone}>{badge}</StatusBadge>
      <p className="mt-2 text-body text-midnight">{text}</p>
    </div>
  );
}
