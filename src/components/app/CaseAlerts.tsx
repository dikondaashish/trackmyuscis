"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronDown } from "lucide-react";
import { displayedQuote, PASS_MONTHS, PLANS, PREMIUM_CASE, planPrice, premiumCasePrice, type CaseAlertState, type PlanId } from "@/lib/billing/plans";
import { welcomePrice } from "@/lib/billing/welcome";
import { planEvent, renewalReasons } from "@/lib/plan-events";
import { WelcomePriceNote } from "./WelcomePriceNote";
import type { UpgradePitch } from "./Upgrade";
import { appBtnPrimary, appBtnSecondary, appLink, appPanel, focusRing } from "@/lib/ui";
import { Spinner } from "@/components/ui/Spinner";

const subscribe = () => () => {};
const canAsk = () => !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;

/** Only after renewal is off. Never required for cancellation or account access. */
function RenewalFeedback() {
  const enabled = useSyncExternalStore(subscribe, canAsk, () => false);
  const [done, setDone] = useState(false);
  if (!enabled) return null;
  if (done) return <p role="status" className="mt-3 text-small text-slate">Thank you for the feedback.</p>;
  return (
    <details className="mt-3 border-t border-border pt-3 text-small">
      <summary className={`cursor-pointer rounded font-medium text-midnight ${focusRing}`}>Why did you turn off renewal? (Optional)</summary>
      <p className="mt-2 text-slate">Choose one answer to share feedback. This won’t change your plan.</p>
      <div className="mt-1 flex flex-col items-start">
        {renewalReasons.map(reason => (
          <button key={reason} type="button" className={`min-h-11 rounded text-left ${appLink} ${focusRing}`}
            onClick={() => { planEvent({ name: "Renewal feedback", reason }); setDone(true); }}>
            {reason}
          </button>
        ))}
      </div>
    </details>
  );
}

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const on = (iso: string | null) => (iso ? day.format(new Date(iso)) : null);

/** The Case Pass line while a welcome price is on. */
export const passWelcomeDetail = `${welcomePrice} once (normally ${planPrice("pass")}). No renewal. Until a decision, up to ${PASS_MONTHS} months`;

/** The Case Pass line for a premium-processing work permit case, which has its own lower price. */
export const passPremiumDetail = `${premiumCasePrice} once for premium processing. No renewal. Until a decision, up to ${PREMIUM_CASE.months} months`;

export const CHOICES: { id: Extract<PlanId, "monthly" | "pass">; label: string; detail: string }[] = [
  { id: "pass", label: PLANS.pass.name, detail: `${planPrice("pass")} once. No renewal. Until a decision, up to ${PASS_MONTHS} months` },
  { id: "monthly", label: PLANS.monthly.name, detail: `${planPrice("monthly")} per case each month. Renews until a decision or cancellation. Cancel anytime and keep the rest of your paid month.` },
];

/**
 * Email alerts for one case: what covers them, or the two ways to turn them on.
 * Paying happens on Stripe's page; the plan shows here once Stripe confirms it.
 */
export function CaseAlerts({
  caseId,
  state,
  emailsOff,
  justPaid,
  finished,
  welcomeUntil,
  premiumPrice = false,
  included = [],
  pitch = null,
}: {
  caseId: string;
  state: CaseAlertState;
  /** Case emails are switched off in Settings, so a plan would send nothing. */
  emailsOff: boolean;
  /** Back from Stripe: the payment went through but the plan may take a moment to show. */
  justPaid: boolean;
  /** USCIS has finished with the case (decided, or the card is made or mailed). */
  finished: boolean;
  /** A new account's welcome price on a Case Pass ends then; null when there is none. */
  welcomeUntil: string | null;
  /** A work permit case on premium processing: its Case Pass has the lower price and shorter cover. */
  premiumPrice?: boolean;
  /** What a plan gives on this case, in plain words; only the parts this case can actually show. */
  included?: string[];
  /** What is waiting behind the lock on this case, said first when there is no plan. */
  pitch?: UpgradePitch | null;
}) {
  const router = useRouter();
  const [plan, setPlan] = useState<PlanId>("pass");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(path: string, body: Record<string, unknown>) {
    if (path === "/api/billing/checkout") {
      const chosen = body.useFamilyCase ? "family_case" : (body.plan as PlanId);
      planEvent({ name: "Payment opened", place: "panel", plan: chosen, welcome: Boolean(welcomeUntil) && chosen === "pass" });
    }
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const data = (await response.json().catch(() => ({}))) as { url?: string; ok?: boolean; error?: string };
      if (data.url) return window.location.assign(data.url);
      if (data.ok) return router.refresh();
      setError(data.error ?? "Something went wrong. Please try again.");
    } catch {
      setError("We couldn't reach the server. Please try again.");
    }
    setBusy(false);
  }

  const title = (
    <h2 id="alerts-title" className="text-small font-semibold text-midnight">
      Plan for this case
    </h2>
  );

  const list = included.length > 0 && (
    <ul className="mt-3 flex flex-col gap-1.5">
      {included.map((item) => (
        <li key={item} className="flex items-start gap-2 text-small text-midnight">
          <Check aria-hidden className="mt-0.5 size-3.5 shrink-0 text-teal" strokeWidth={2.5} />
          {item}
        </li>
      ))}
    </ul>
  );

  if (state.kind === "on") {
    const detail =
      state.plan === "monthly"
        ? state.endsOn
          ? `Monthly plan. It ends on ${on(state.endsOn)} and won't renew.`
          : `Monthly plan${state.renewsOn ? `, renews ${on(state.renewsOn)}` : ""}.`
        : state.plan === "launch"
          ? `Free for this case, because you saved it before paid plans started${state.coveredUntil ? `. Covered until ${on(state.coveredUntil)}` : ""}.`
          : finished
            ? `${PLANS.pass.name}. USCIS has finished with this case; you still get any last updates, such as a card being mailed${state.coveredUntil ? `, until ${on(state.coveredUntil)}` : ""}.`
            : `${PLANS.pass.name}: covered until USCIS decides this case${state.coveredUntil ? `, up to ${on(state.coveredUntil)}` : ""}.`;
    return (
      <section aria-labelledby="alerts-title" className={appPanel}>
        {title}
        <p className="mt-2 flex items-center gap-1.5 text-small font-semibold text-midnight">
          <Check aria-hidden className="size-4 text-teal" strokeWidth={2.5} />
          On for this case
        </p>
        <p className="mt-1 text-small text-slate">{detail}</p>
        {/* Already paid for: the list is one click away instead of filling the panel. */}
        {list && (
          <details className="disclosure group mt-3 border-t border-border pt-1.5">
            <summary className={`flex min-h-8 cursor-pointer list-none items-center justify-between gap-2 rounded text-small font-medium text-midnight ${focusRing}`}>
              What it gives you on this case
              <ChevronDown aria-hidden className="size-4 shrink-0 text-slate transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="pb-1 [&>ul]:mt-1.5">{list}</div>
          </details>
        )}
        {emailsOff && (
          <p className="mt-2 text-small text-amber">
            Case emails are turned off in your settings, so nothing is sent.{" "}
            <Link href="/dashboard/settings/preferences" className={`underline underline-offset-2 ${focusRing}`}>
              Turn them on
            </Link>
          </p>
        )}
        {state.plan === "monthly" && (
          <button type="button" disabled={busy} onClick={() => send("/api/billing/portal", { caseId })} className={`${appBtnSecondary} mt-3 w-full`}>
            {busy && <Spinner />}
            {state.endsOn ? "Manage plan" : "Cancel or manage plan"}
          </button>
        )}
        {state.plan === "monthly" && state.endsOn && !finished && <RenewalFeedback />}
        {state.plan !== "launch" && (
          <Link href="/dashboard/settings/subscription" className={`${appLink} mt-2`}>
            Change plan or see receipts
          </Link>
        )}
        {error && <p role="alert" className="mt-2 text-small text-red">{error}</p>}
      </section>
    );
  }

  // Nothing is sold for a case with nothing left to watch.
  if (state.kind === "closed") {
    return (
      <section aria-labelledby="alerts-title" className={appPanel}>
        {title}
        <p className="mt-2 text-small font-semibold text-midnight">{state.why === "finished" ? "Not needed for this case" : "Not available yet"}</p>
        <p className="mt-1 text-small text-slate">
          {state.why === "finished"
            ? "USCIS has already finished with this case, so there is nothing left to pay for. Any last update, such as a card being mailed, still shows on this page."
            : "USCIS doesn't recognize this receipt number yet, so there is nothing to watch. Check the number, or try again once USCIS has it."}
        </p>
      </section>
    );
  }

  if (justPaid) {
    return (
      <section aria-labelledby="alerts-title" className={appPanel}>
        {title}
        <p className="mt-2 text-small font-semibold text-midnight">Payment received</p>
        <p className="mt-1 text-small text-slate">Your plan is being set up. This usually takes a few seconds.</p>
        <button type="button" onClick={() => router.refresh()} className={`${appBtnSecondary} mt-3 w-full`}>
          Refresh
        </button>
      </section>
    );
  }

  return (
    <section aria-labelledby="alerts-title" className={appPanel}>
      {title}
      {list ? (
        <>
          <p className="mt-2 text-small font-semibold text-midnight">{pitch?.title ?? "Unlock everything for this case"}</p>
          {pitch && <p className="mt-1 text-small text-slate">{pitch.text}</p>}
          {list}
        </>
      ) : (
        <p className="mt-2 text-small text-midnight">
          Get an email the moment USCIS changes this case&apos;s status.
        </p>
      )}

      {state.familyCasesLeft > 0 ? (
        <>
          <p className="mt-2 text-small text-slate">
            Your {PLANS.family.name} has {state.familyCasesLeft} {state.familyCasesLeft === 1 ? "case" : "cases"} left. Once used on this case, it stays with it.
          </p>
          <button type="button" disabled={busy} onClick={() => send("/api/billing/checkout", { caseId, useFamilyCase: true })} className={`${appBtnPrimary} mt-3 w-full`}>
            {busy && <Spinner />}
            Turn on alerts
          </button>
        </>
      ) : (
        <>
          {welcomeUntil && <WelcomePriceNote until={welcomeUntil} />}
          <fieldset className="mt-3 flex flex-col gap-2">
            <legend className="sr-only">Choose a plan</legend>
            {CHOICES.map((choice) => (
              <label
                key={choice.id}
                className={`flex cursor-pointer items-start gap-2.5 rounded-lg border p-3 transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue ${plan === choice.id ? "border-blue bg-ice" : "border-border bg-white hover:bg-cloud"}`}
              >
                <input type="radio" name="alert-plan" value={choice.id} checked={plan === choice.id} onChange={() => setPlan(choice.id)} className="mt-1 accent-blue" />
                <span className="min-w-0">
                  <span className="block text-small font-semibold text-midnight">{choice.label}</span>
                  <span className="block text-caption text-slate">
                    {choice.id !== "pass" ? choice.detail : premiumPrice ? passPremiumDetail : welcomeUntil ? passWelcomeDetail : choice.detail}
                  </span>
                </span>
              </label>
            ))}
          </fieldset>
          <button type="button" disabled={busy} onClick={() => send("/api/billing/checkout", { caseId, plan, quote: displayedQuote(plan, premiumPrice, welcomeUntil) })} className={`${appBtnPrimary} mt-3 w-full`}>
            {busy && <Spinner />}
            {busy ? "Opening payment…" : `${list ? "Unlock this case" : "Turn on alerts"} · ${plan !== "pass" ? planPrice(plan) : premiumPrice ? premiumCasePrice : welcomeUntil ? welcomePrice : planPrice(plan)}`}
          </button>
          <p className="mt-2 text-caption text-slate">
            You pay on Stripe&apos;s secure page. A pass covers up to {premiumPrice ? PREMIUM_CASE.months : PASS_MONTHS} months.
          </p>
          <button type="button" disabled={busy} onClick={() => send("/api/billing/checkout", { caseId, plan: "family" })} className={`${appLink} mt-1 cursor-pointer text-left`}>
            Several cases? {PLANS.family.name}: {PLANS.family.cases} cases for {planPrice("family")}
          </button>
        </>
      )}
      {error && <p role="alert" className="mt-2 text-small text-red">{error}</p>}
    </section>
  );
}
