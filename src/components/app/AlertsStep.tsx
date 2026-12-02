"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { PASS_MONTHS, PLANS, REFUND_DAYS, planPrice, type PlanId } from "@/lib/billing/plans";
import { appBtnPrimary, appBtnSecondary, focusRing } from "@/lib/ui";
import { Spinner } from "@/components/ui/Spinner";
import { CHOICES, passWelcomeDetail } from "./CaseAlerts";
import { welcomePrice } from "@/lib/billing/welcome";
import { WelcomePriceNote } from "./WelcomePriceNote";

const perCase = (PLANS.family.cents / PLANS.family.cases / 100).toFixed(2);

const OPTIONS: { id: PlanId; label: string; detail: string; tag?: string }[] = [
  { ...CHOICES[0], tag: "Recommended" },
  ...CHOICES.slice(1),
  { id: "family", label: PLANS.family.name, detail: `${planPrice("family")} once, covers ${PLANS.family.cases} cases`, tag: `$${perCase} a case` },
];

/**
 * What a plan gives, said before the prices. Only what is true today: keep it in step with the
 * list the case page builds for one case (`included` in dashboard/cases/[id]/page.tsx). Here the
 * case was saved a moment ago and we don't know yet which parts it can show, so REAL_CASES_NOTE
 * says which ones depend on having enough real cases.
 */
const BENEFITS = [
  "An email as soon as we see USCIS change this case's status",
  "Our predicted decision date, and your chance of a decision soon",
  "The latest decisions on cases like yours: how long each took, and the outcome",
  "If the case runs late: what to do, step by step, with letters to copy",
  `Full refund on a pass if you ask within ${REFUND_DAYS} days`,
];
const REAL_CASES_NOTE = "Predictions and recent decisions show where we have enough real cases like yours.";

/**
 * Last step of "Add a case": email alerts for the case just saved. With Family Pass cases left,
 * the person uses one or keeps the case free. With none, they choose a plan (paid on Stripe's
 * page) or keep it free. Nothing is pre-paid here and skipping is always possible.
 */
export function AlertsStep({
  caseId,
  familyCasesLeft,
  welcomeUntil,
  onDone,
}: {
  caseId: string;
  familyCasesLeft: number;
  welcomeUntil: string | null;
  onDone: () => void;
}) {
  const [plan, setPlan] = useState<PlanId>("pass");
  const [busy, setBusy] = useState(false);
  const [on, setOn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(body: Record<string, unknown>) {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/billing/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const data = (await response.json().catch(() => ({}))) as { url?: string; ok?: boolean; error?: string };
      if (data.url) return window.location.assign(data.url);
      if (data.ok) setOn(true);
      else setError(data.error ?? "Something went wrong. Please try again.");
    } catch {
      setError("We couldn't reach the server. Please try again.");
    }
    setBusy(false);
  }

  if (on) {
    const left = familyCasesLeft - 1;
    return (
      <div>
        <p role="status" className="flex items-center gap-1.5 text-small font-semibold text-midnight">
          <Check aria-hidden className="size-4 text-teal" strokeWidth={2.5} />
          Email alerts are on for this case
        </p>
        <p className="mt-1 text-small text-slate">
          Your {PLANS.family.name} has {left} {left === 1 ? "case" : "cases"} left.
        </p>
        <div className="mt-4 flex justify-end">
          <button type="button" data-autofocus onClick={onDone} className={`${appBtnPrimary} w-full sm:w-auto`}>
            Done
          </button>
        </div>
      </div>
    );
  }

  const message = error && (
    <p role="alert" className="mt-3 text-small text-red">
      {error}
    </p>
  );

  if (familyCasesLeft > 0) {
    return (
      <div>
        <div className="rounded-lg border border-border bg-cloud p-3">
          <p className="text-small font-semibold text-midnight">
            Your {PLANS.family.name} has {familyCasesLeft} {familyCasesLeft === 1 ? "case" : "cases"} left
          </p>
          <p className="mt-0.5 text-caption text-slate">
            Use one here and this case is covered until USCIS decides it. Once used, it stays with this case.
          </p>
        </div>
        <p className="mt-3 text-caption text-slate">Or keep it free: the case stays in your list with its latest status, without emails.</p>
        {message}
        <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" onClick={onDone} disabled={busy} className={appBtnSecondary}>
            Keep it free
          </button>
          <button type="button" data-autofocus disabled={busy} onClick={() => send({ caseId, useFamilyCase: true })} className={appBtnPrimary}>
            {busy && <Spinner />}
            {busy ? "Turning on…" : "Use 1 pass case"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <ul className="flex flex-col gap-1.5">
        {BENEFITS.map((benefit) => (
          <li key={benefit} className="flex items-start gap-2 text-small text-midnight">
            <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-teal" strokeWidth={2.5} />
            {benefit}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-caption text-slate">{REAL_CASES_NOTE}</p>
      {welcomeUntil && <WelcomePriceNote until={welcomeUntil} />}
      <fieldset className="mt-4 flex flex-col gap-2">
        <legend className="sr-only">Choose a plan</legend>
        {OPTIONS.map((option) => (
          <label
            key={option.id}
            className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue ${plan === option.id ? "border-blue bg-ice" : "border-border bg-white hover:bg-cloud"}`}
          >
            <input
              type="radio"
              name="new-case-plan"
              value={option.id}
              checked={plan === option.id}
              onChange={() => setPlan(option.id)}
              disabled={busy}
              data-autofocus={option.id === "pass" ? true : undefined}
              className="mt-1 accent-blue"
            />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center justify-between gap-x-2">
                <span className="text-small font-semibold text-midnight">{option.label}</span>
                {option.tag && (
                  <span className={`rounded-full px-2 text-caption leading-5 font-medium ${option.id === "pass" ? "bg-blue text-white" : "bg-teal/10 text-teal"}`}>
                    {option.tag}
                  </span>
                )}
              </span>
              <span className="block text-caption text-slate">{welcomeUntil && option.id === "pass" ? passWelcomeDetail : option.detail}</span>
            </span>
          </label>
        ))}
      </fieldset>
      {message}
      <button type="button" disabled={busy} onClick={() => send({ caseId, plan })} className={`${appBtnPrimary} mt-4 w-full`}>
        {busy && <Spinner />}
        {busy ? "Opening payment…" : `Turn on alerts · ${welcomeUntil && plan === "pass" ? welcomePrice : planPrice(plan)}`}
      </button>
      <p className="mt-2 text-center text-caption text-slate">
        You pay on Stripe&apos;s secure page. A pass covers up to {PASS_MONTHS} months.
      </p>
      <div className="mt-3 border-t border-border pt-2 text-center">
        <button type="button" onClick={onDone} disabled={busy} className={`cursor-pointer rounded-md px-2 py-1.5 text-caption text-slate underline underline-offset-2 hover:text-midnight ${focusRing}`}>
          Skip
        </button>
        <p className="text-caption text-slate">The case stays in your list for free, but you&apos;ll have to check it yourself.</p>
      </div>
    </div>
  );
}
