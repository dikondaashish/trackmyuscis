"use client";

import { useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { PASS_MONTHS, PLANS, PREMIUM_CASE_NOTE, planPrice } from "@/lib/billing/plans";
import { btnPrimary, btnSecondary, card, focusRing } from "@/lib/ui";

type Billing = "pass" | "monthly";

const TABS: { id: Billing; label: string }[] = [
  { id: "monthly", label: "Monthly" },
  { id: "pass", label: PLANS.pass.name },
];

const INCLUDED = [
  "An email as soon as USCIS changes the case's status",
  "The new status with USCIS's own description, and a link to your case",
  "If your case runs late: the steps that usually help, in order, with letters to copy",
  "Where we have enough real cases like yours: a predicted decision date, your chance of a decision soon, and charts",
  "Everything in Free",
];

/** The two ways to pay for email alerts, behind a Monthly / Case Pass switch. Case Pass is shown first. */
export function PricingPlans() {
  const [billing, setBilling] = useState<Billing>("pass");
  const pass = billing === "pass";

  return (
    <div>
      <div role="group" aria-label="How you pay" className="mx-auto flex w-fit rounded-xl border border-border bg-white p-1">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={billing === tab.id}
            onClick={() => setBilling(tab.id)}
            className={`min-h-11 cursor-pointer rounded-lg px-5 text-small font-semibold transition-colors duration-200 ${focusRing} ${billing === tab.id ? "bg-midnight text-white" : "text-slate hover:text-midnight"}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div key={billing} className={`swap mt-6 grid gap-4 ${pass ? "sm:grid-cols-2" : ""}`}>
        <div className={`${card} flex flex-col p-5 sm:p-6 ${pass ? "border-blue" : "mx-auto w-full max-w-md"}`}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-title text-midnight">{pass ? PLANS.pass.name : PLANS.monthly.name}</h3>
            {pass && <span className="rounded-full bg-ice px-2.5 py-0.5 text-caption font-medium text-blue">Best value</span>}
          </div>
          <p className="mt-3 text-h1 text-midnight tabular-nums">
            {planPrice(pass ? "pass" : "monthly")}
            <span className="ml-1.5 text-small font-normal text-slate">{pass ? "once" : "a month"}</span>
          </p>
          <p className="mt-2 text-body text-slate">
            {pass
              ? `One case, covered until USCIS decides it, for up to ${PASS_MONTHS} months. Costs less than three months of Monthly. ${PREMIUM_CASE_NOTE}`
              : "One case. Cancel any time and it stops at the end of the month you paid for."}
          </p>
          <ul className="mt-5 grow space-y-3">
            {INCLUDED.map((item) => (
              <li key={item} className="flex items-start gap-3 text-body text-midnight">
                <Check aria-hidden className="mt-1 size-4 shrink-0 text-teal" strokeWidth={2.5} />
                {item}
              </li>
            ))}
          </ul>
          <Link href="/dashboard" className={`mt-8 ${btnPrimary}`}>
            {pass ? `Get a ${PLANS.pass.name}` : "Start Monthly"}
          </Link>
        </div>

        {pass && (
          <div className={`${card} flex flex-col p-5 sm:p-6`}>
            <h3 className="text-title text-midnight">{PLANS.family.name}</h3>
            <p className="mt-3 text-h1 text-midnight tabular-nums">
              {planPrice("family")}
              <span className="ml-1.5 text-small font-normal text-slate">once</span>
            </p>
            <p className="mt-2 text-body text-slate">
              {PLANS.family.cases} cases, each covered until USCIS decides it, for up to {PASS_MONTHS} months. For households filing several forms.
            </p>
            <ul className="mt-5 grow space-y-3">
              {[`Alerts for ${PLANS.family.cases} cases in one account`, "Use the cases now or as you file later", "The late-case steps and real-case estimates for each of those cases", "Everything in Free"].map((item) => (
                <li key={item} className="flex items-start gap-3 text-body text-midnight">
                  <Check aria-hidden className="mt-1 size-4 shrink-0 text-teal" strokeWidth={2.5} />
                  {item}
                </li>
              ))}
            </ul>
            <Link href="/dashboard" className={`mt-8 ${btnSecondary}`}>
              Get a {PLANS.family.name}
            </Link>
          </div>
        )}
      </div>
      <p className="mt-4 text-center text-small text-slate">You choose the case after you sign in. Payment is on Stripe&apos;s secure page.</p>
    </div>
  );
}
