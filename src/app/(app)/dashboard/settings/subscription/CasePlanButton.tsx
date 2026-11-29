"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { appField } from "@/lib/ui";
import { PlanChangeButton } from "./PlanChangeButton";

/**
 * Buys a one-case plan (Case Pass or Monthly) from the billing page: choose which case it is
 * for, then pay on Stripe. With one case there is nothing to choose, so only the button shows.
 */
export function CasePlanButton({
  plan,
  cases,
  primary = false,
  children,
}: {
  plan: "pass" | "monthly";
  /** Cases that can take a plan: no alerts yet, and USCIS is still working on them. */
  cases: { caseId: string; title: string }[];
  primary?: boolean;
  children: React.ReactNode;
}) {
  const id = useId();
  const [caseId, setCaseId] = useState(cases[0].caseId);
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
      {cases.length > 1 && (
        <div className="relative sm:w-44">
          <label htmlFor={id} className="sr-only">
            Case for this plan
          </label>
          <select id={id} value={caseId} onChange={(e) => setCaseId(e.target.value)} className={`${appField} cursor-pointer appearance-none pr-9`}>
            {cases.map((c) => (
              <option key={c.caseId} value={c.caseId}>
                {c.title}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate" />
        </div>
      )}
      <PlanChangeButton primary={primary} body={{ caseId, plan }}>
        {children}
      </PlanChangeButton>
    </div>
  );
}
