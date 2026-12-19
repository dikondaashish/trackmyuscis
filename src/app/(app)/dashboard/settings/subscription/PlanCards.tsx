"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AddCaseButton, AddCaseProvider } from "@/components/app/CaseActions";
import { planEvent } from "@/lib/plan-events";
import type { PlanCase } from "./PlanPanels";
import { Check, ChevronDown } from "lucide-react";
import { displayedQuote, PASS_MONTHS, PLANS, PREMIUM_CASE, REFUND_DAYS, planPrice, premiumCasePrice, type PlanId } from "@/lib/billing/plans";
import { appField, appTitle } from "@/lib/ui";
import { welcomeEnds, welcomePrice } from "@/lib/billing/welcome";
import { PlanChangeButton } from "./PlanChangeButton";

const perCase = (PLANS.family.cents / PLANS.family.cases / 100).toFixed(2);

const PASS_COVER = `Covered until USCIS decides, up to ${PASS_MONTHS} months`;
const PREMIUM_COVER = `Covered until USCIS decides, up to ${PREMIUM_CASE.months} months`;

const ESTIMATE = "A predicted decision date and recent decisions, where we have enough real cases like yours";

const CARDS: { id: PlanId; unit: string; points: string[]; action: string }[] = [
  {
    id: "pass",
    unit: "once for one case, no renewal",
    points: ["Email when a daily check detects a status change", ESTIMATE, "What to do if the case runs late, step by step", PASS_COVER, `Full refund within ${REFUND_DAYS} days`],
    action: `Get ${PLANS.pass.name}`,
  },
  {
    id: "monthly",
    unit: "a month, for one case",
    points: ["Email when a daily check detects a status change", ESTIMATE, "What to do if the case runs late, step by step", "Renews monthly until a decision or cancellation", "Cancel anytime and keep the rest of your paid month"],
    action: `Start ${PLANS.monthly.name}`,
  },
  {
    id: "family",
    unit: `once, for ${PLANS.family.cases} cases`,
    points: [`$${perCase} a case`, "Alerts and every paid part of the page for each case", `Each case covered until USCIS decides, up to ${PASS_MONTHS} months`, `Full refund within ${REFUND_DAYS} days`],
    action: `Get ${PLANS.family.name}`,
  },
];

/**
 * The three plans side by side, each with its price and a button that opens Stripe. A Case Pass
 * and a Monthly plan belong to one case, so the person chooses the case first (one picker for
 * all cards). A Family Pass can be bought with no case and used later.
 */
export function PlanCards({
  cases,
  recommend,
  family = true,
  selected, initialCase, full, welcomeUntil,
}: {
  /** Cases that can take a plan: no alerts yet, and USCIS is still working on them. */
  cases: PlanCase[];
  selected: PlanId | null;
  initialCase?: string;
  full: boolean;
  welcomeUntil: string | null;
  /** Which card gets the blue button and the tag; none once the person already pays. */
  recommend: PlanId | null;
  /** False when a cheaper upgrade to a Family Pass is offered instead of the full price. */
  family?: boolean;
}) {
  const id = useId();
  const [caseId, setCaseId] = useState(initialCase ?? (cases.length === 1 && selected !== "family" ? cases[0].caseId : ""));
  const chosen = cases.find((c) => c.caseId === caseId);
  const cards = CARDS.filter((card) => family || card.id !== "family")
    .sort((a, b) => Number(b.id === selected) - Number(a.id === selected));
  const shown = useRef(false);
  const ready = Boolean(chosen?.sample);
  useEffect(() => {
    if (shown.current || (!chosen && cases.length)) return;
    shown.current = true;
    planEvent({ name: "Plans shown", place: "billing", prediction: ready });
  }, [ready, chosen, cases.length]);

  return (
    <div className="mt-4">
      <AddCaseProvider onAdded={setCaseId}>
        {cases.length > 1 || (cases.length === 1 && (!chosen || selected === "family")) ? (
          <div className="flex flex-col gap-1.5 rounded-lg bg-cloud p-3 sm:flex-row sm:items-center sm:gap-3">
            <label htmlFor={id} className="text-small font-medium text-midnight">
              Which case is it for?
            </label>
            <div className="relative sm:w-64">
              <select autoComplete="off" id={id} value={chosen?.caseId ?? ""} onChange={(e) => setCaseId(e.target.value)} className={`${appField} cursor-pointer appearance-none pr-9`}>
                <option value="">{selected === "family" ? "Assign cases later" : "Choose a case"}</option>
                {cases.map((c) => (
                  <option key={c.caseId} value={c.caseId}>
                    {c.title}
                  </option>
                ))}
              </select>
              <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-slate" />
            </div>
          </div>
        ) : (
          <p className="rounded-lg bg-cloud px-3 py-2.5 text-small text-slate">
            {chosen ? (
              <>
                For your case: <span className="font-semibold text-midnight">{chosen.title}</span>
              </>
            ) : (
              `A ${PLANS.pass.name} or ${PLANS.monthly.name} plan needs a case that has no alerts yet.${family ? ` A ${PLANS.family.name} can be bought now and used later.` : ""}`
            )}
          </p>
        )}

        {chosen && (
          <p className="mt-2 text-small text-slate" role="status">
            {chosen.sample
              ? `A decision estimate is available from ${chosen.sample} similar decided ${chosen.sample === 1 ? "case" : "cases"}. It is not a guarantee.`
              : "No decision estimate is available for this case right now. You can still get status emails and guidance if the case runs late."}
          </p>
        )}
        {!full && (!chosen || selected !== "family") && (
          <div className="mt-3"><AddCaseButton label={selected === "family" ? "Add a case (optional)" : cases.length ? "Add another case" : "Add a case to continue"} /></div>
        )}
        {full && !cases.length && <p className="mt-2 text-small text-slate">Your case list is full. Manage your saved cases before adding another.</p>}
        <ul className={`mt-3 grid gap-3 ${family ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
          {cards.map((card) => {
            const best = card.id === (selected ?? recommend);
            const needsCase = card.id !== "family" && !chosen;
            // A premium-processing work permit case: its Case Pass has the lower price and the shorter cover.
            const quote = displayedQuote(card.id, Boolean(chosen?.premiumPrice), welcomeUntil);
            const lower = quote === "premium";
            const welcome = quote === "welcome" && welcomeUntil;
            const points = card.points
              .filter((point) => !chosen || chosen.sample || point !== ESTIMATE)
              .map((point) => lower && point === PASS_COVER ? PREMIUM_COVER : point);
            return (
              <li key={card.id} className={`relative flex flex-col rounded-xl border p-4 ${best ? "border-blue shadow-[0_0_0_1px_var(--color-blue)]" : "border-border"}`}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-small font-semibold text-midnight">{PLANS[card.id].name}</h3>
                  {best && <span className="rounded-full bg-blue px-2 text-caption leading-5 font-medium text-white">{selected ? "Selected" : "Recommended"}</span>}
                </div>
                <p className="mt-2">
                  <span className={`${appTitle} tabular-nums`}>{lower ? premiumCasePrice : welcome ? welcomePrice : planPrice(card.id)}</span>{" "}
                  <span className="text-caption text-slate">{lower ? `${card.unit}, on premium processing` : card.unit}</span>
                </p>
                {welcome && <p className="mt-1 text-small text-teal">Welcome price until {welcomeEnds(welcome)} UTC. Regular price {planPrice("pass")}.</p>}
                <ul className="mt-3 mb-4 flex flex-1 flex-col gap-1.5">
                  {points.map((point) => (
                    <li key={point} className="flex items-start gap-2 text-small text-slate">
                      <Check aria-hidden className="mt-0.5 size-3.5 shrink-0 text-teal" strokeWidth={2.5} />
                      {point}
                    </li>
                  ))}
                </ul>
                {needsCase ? (
                  <p className="text-small font-medium text-slate">{cases.length ? "Choose a case above to continue." : "Requires a pending case."}</p>
                ) : (
                  <>
                    {card.id === "family" && (
                      <p className="mb-3 text-small text-slate">
                        {chosen ? `First case: ${chosen.title}. Apply the rest later.` : "Assign all five cases later from your case pages."}
                      </p>
                    )}
                    <PlanChangeButton
                      key={chosen?.caseId}
                      full
                      primary={best}
                      quote={quote}
                      body={chosen ? { caseId: chosen.caseId, plan: card.id } : { plan: card.id }}
                    >
                      {card.action}
                    </PlanChangeButton>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </AddCaseProvider>
    </div>
  );
}
