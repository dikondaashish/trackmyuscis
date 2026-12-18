"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { displayedQuote, PASS_MONTHS, PLANS, PREMIUM_CASE, REFUND_DAYS, planPrice, premiumCasePrice, type PlanId } from "@/lib/billing/plans";
import { appBtnPrimary, appBtnSecondary, focusRing } from "@/lib/ui";
import { Spinner } from "@/components/ui/Spinner";
import { PlanOptions } from "./PlanOptions";
import { welcomePrice } from "@/lib/billing/welcome";
import { WelcomePriceNote } from "./WelcomePriceNote";
import { planEvent } from "@/lib/plan-events";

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
 * The same list for a case whose prediction is ready: that comes first, and nothing here
 * depends on "enough real cases" any more, because the decided cases were found.
 */
const BENEFITS_WITH_PREDICTION = [
  "Our prediction for when USCIS will decide this case, ready now",
  "The latest decisions on cases like yours: how long each took, and the outcome",
  "An email as soon as we see USCIS change this case's status",
  "If the case runs late: what to do, step by step, with letters to copy",
  `Full refund on a pass if you ask within ${REFUND_DAYS} days`,
];

/**
 * Last step of "Add a case": email alerts for the case just saved. With Family Pass cases left,
 * the person uses one or keeps the case free. With none, they choose a plan (paid on Stripe's
 * page) or keep it free. Nothing is pre-paid here and skipping is always possible.
 */
export function AlertsStep({
  caseId,
  familyCasesLeft,
  welcomeUntil,
  prediction = null,
  premiumPrice = false,
  onDone,
  onSeeCase,
}: {
  caseId: string;
  familyCasesLeft: number;
  welcomeUntil: string | null;
  /** Our prediction for this case is ready (never the prediction itself); the offer then leads with it. */
  prediction?: { cases: number } | null;
  /** A work permit case on premium processing: its Case Pass has the lower price and shorter cover. */
  premiumPrice?: boolean;
  onDone: () => void;
  /** Opens the new case's own page, where the person sees what is free and what a plan opens. */
  onSeeCase?: () => void;
}) {
  const [plan, setPlan] = useState<PlanId>("pass");
  const [busy, setBusy] = useState(false);
  const [on, setOn] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const welcome = Boolean(welcomeUntil);
  const hasPrediction = Boolean(prediction);

  // The step is keyed by case, so this counts once for each case the plans are shown for.
  useEffect(() => {
    planEvent({ name: "Plans shown", place: "after_adding", welcome, prediction: hasPrediction });
  }, [welcome, hasPrediction]);

  async function send(body: Record<string, unknown>) {
    planEvent({
      name: "Payment opened",
      place: "after_adding",
      plan: body.useFamilyCase ? "family_case" : plan,
      welcome: welcome && !body.useFamilyCase,
    });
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
          <button
            type="button"
            onClick={() => {
              planEvent({ name: "Plans put aside", place: "after_adding" });
              onDone();
            }}
            disabled={busy}
            className={appBtnSecondary}
          >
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
        {(prediction ? BENEFITS_WITH_PREDICTION : BENEFITS).map((benefit) => (
          <li key={benefit} className="flex items-start gap-2 text-small text-midnight">
            <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-teal" strokeWidth={2.5} />
            {benefit}
          </li>
        ))}
      </ul>
      {!prediction && <p className="mt-2 text-caption text-slate">{REAL_CASES_NOTE}</p>}
      {welcomeUntil && <WelcomePriceNote until={welcomeUntil} />}
      <PlanOptions name="new-case-plan" value={plan} onChange={setPlan} disabled={busy} welcome={Boolean(welcomeUntil)} premium={premiumPrice} />
      {message}
      <button type="button" disabled={busy} onClick={() => send({ caseId, plan, quote: displayedQuote(plan, premiumPrice, welcomeUntil) })} className={`${appBtnPrimary} mt-4 w-full`}>
        {busy && <Spinner />}
        {busy ? "Opening payment…" : `${prediction ? "See my prediction" : "Turn on alerts"} · ${plan !== "pass" ? planPrice(plan) : premiumPrice ? premiumCasePrice : welcomeUntil ? welcomePrice : planPrice(plan)}`}
      </button>
      <p className="mt-2 text-center text-caption text-slate">
        You pay on Stripe&apos;s secure page. A pass covers up to {premiumPrice && plan === "pass" ? PREMIUM_CASE.months : PASS_MONTHS} months.
      </p>
      <div className="mt-3 border-t border-border pt-2 text-center">
        <button
          type="button"
          onClick={() => {
            planEvent({ name: "Plans put aside", place: "after_adding" });
            if (!onSeeCase) return onDone();
            setLeaving(true);
            onSeeCase();
          }}
          disabled={busy || leaving}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1.5 text-caption text-slate underline underline-offset-2 hover:text-midnight ${focusRing}`}
        >
          {leaving && <Spinner />}
          {onSeeCase ? "See my case first" : "Skip"}
        </button>
        <p className="text-caption text-slate">
          The case stays in your list for free, but you&apos;ll have to check it yourself.{onSeeCase ? " You can unlock it from its page any time." : ""}
        </p>
      </div>
    </div>
  );
}
