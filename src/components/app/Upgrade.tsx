"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Lock } from "lucide-react";
import { displayedQuote, PLANS, type PlanId } from "@/lib/billing/plans";
import { appBtnPrimary } from "@/lib/ui";
import { planEvent } from "@/lib/plan-events";
import { useCheckout, checkoutLabel, CheckoutTerms, CheckoutReturn } from "./Checkout";
import { Spinner } from "@/components/ui/Spinner";
import { Dialog } from "./Dialog";
import { PlanOptions } from "./PlanOptions";
import { welcomeEnds } from "@/lib/billing/welcome";

/** What can be bought for the case on this page. */
export type UpgradeOffer = {
  caseId: string;
  returnedPlan?: PlanId;
  caseLabel: string;
  /** Unused Family Pass cases the person already paid for. */
  familyCasesLeft: number;
  /** A new account's welcome price on a Case Pass ends then; null when there is none. */
  welcomeUntil: string | null;
  /** A work permit case on premium processing: its Case Pass has the lower price and shorter cover. */
  premiumPrice?: boolean;
  /** What a plan gives on this case, in plain words; only the parts this case can actually show. */
  included: string[];
  /** The strongest true thing a plan opens on this case, said first; null when it has nothing beyond the list. */
  pitch: UpgradePitch | null;
};

/** What the locked prediction tile is called; the pop-up then leads with the pitch, which is about it. */
export const PREDICTION = "Our prediction";

/** A headline and one line for the plans: what is waiting behind the lock on this case. */
export type UpgradePitch = { title: string; text: string };

const UpgradeContext = createContext<((what?: string) => void) | null>(null);

/**
 * Around a case page that has locked parts: every "Unlock" button on it opens one pop-up that
 * says what a plan gives on this case and lets the person choose one. Paying happens on Stripe's
 * page. With no offer (nothing can be bought for this case) the buttons fall back to a link.
 */
export function UpgradeProvider({
  offer,
  startOpen = false,
  children,
}: {
  offer: UpgradeOffer | null;
  /** The person arrived by an "Unlock" link from the list of cases: show the plans straight away. */
  startOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(startOpen && Boolean(offer));
  const [returned, setReturned] = useState(startOpen && !!offer?.returnedPlan);
  const [what, setWhat] = useState<string | null>(null);
  const welcome = Boolean(offer?.welcomeUntil);
  const prediction = Boolean(offer?.pitch && offer.included.some((item) => /predict/i.test(item)));
  const show = useCallback(
    (part?: string) => {
      setWhat(part ?? null);
      setOpen(true);
      planEvent({ name: "Plans shown", place: "popup", from: "unlock", part, welcome, prediction });
    },
    [welcome, prediction],
  );
  // Arrived by a link that opens the plans (an email, or "Unlock" in the list of cases): counted once.
  const counted = useRef(false);
  useEffect(() => {
    if (!startOpen || !offer || counted.current) return;
    counted.current = true;
    planEvent({ name: "Plans shown", place: "popup", from: "link", welcome, prediction });
  }, [startOpen, offer, welcome, prediction]);
  const close = (aside = true) => {
    if (open && aside) planEvent({ name: "Plans put aside", place: "popup" });
    setOpen(false);
    setReturned(false);
    // Drop "?unlock=1" so a reload or the back button doesn't open the plans again.
    if (startOpen && window.location.search) window.history.replaceState(null, "", window.location.pathname);
  };
  const pitch = offer?.pitch;
  return (
    <UpgradeContext.Provider value={offer ? show : null}>
      {children}
      {offer && (
        <Dialog
          open={open}
          onClose={() => close()}
          title={`Unlock ${offer.caseLabel}`}
          description={returned ? undefined : what && what !== PREDICTION
            ? `${what} is included in each plan.`
            : pitch?.text ?? "Choose a plan for this case."}
        >
          <UpgradeChoice offer={offer} returned={returned} onDone={() => close(false)} />
        </Dialog>
      )}
    </UpgradeContext.Provider>
  );
}

/**
 * The button on a locked part of the case page. `what` names that part (its title), so the
 * pop-up can say what the person asked for.
 */
export function UnlockButton({ what, className = appBtnPrimary, children }: { what?: string; className?: string; children?: React.ReactNode }) {
  const show = useContext(UpgradeContext);
  const body = children ?? (
    <>
      <Lock aria-hidden className="size-3.5" />
      Unlock
    </>
  );
  if (!show) {
    return (
      <a href="#alerts-title" className={className}>
        {body}
      </a>
    );
  }
  return (
    <button type="button" onClick={() => show(what)} className={className}>
      {body}
    </button>
  );
}

function UpgradeChoice({ offer, onDone, returned }: { offer: UpgradeOffer; returned: boolean; onDone: () => void }) {
  const router = useRouter();
  const [plan, setPlan] = useState<PlanId>(offer.returnedPlan ?? "pass");
  const { busy, error, start } = useCheckout("popup");
  const { caseId, familyCasesLeft, welcomeUntil, included, premiumPrice = false } = offer;

  async function send(body: Record<string, unknown>) {
    await start(body, () => { router.refresh(); onDone(); });
  }

  const list = included.length > 0 && (
    <ul className="flex flex-col gap-1.5">
      {included.map((item) => (
        <li key={item} className="flex items-start gap-2 text-small text-midnight">
          <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-teal" strokeWidth={2.5} />
          {item}
        </li>
      ))}
    </ul>
  );
  const message = error && (
    <p role="alert" className="mt-3 text-small text-red">
      {error}
    </p>
  );

  if (familyCasesLeft > 0) {
    return (
      <div>
        {list}
        <p className="mt-3 rounded-lg border border-border bg-cloud p-3 text-small text-slate">
          Your {PLANS.family.name} has {familyCasesLeft} {familyCasesLeft === 1 ? "case" : "cases"} left, already paid for. Once used on this case, it stays
          with it.
        </p>
        {message}
        <button
          type="button"
          data-autofocus
          disabled={busy}
          onClick={() => {
            planEvent({ name: "Payment opened", place: "popup", plan: "family_case", welcome: false });
            send({ caseId, useFamilyCase: true });
          }}
          className={`${appBtnPrimary} mt-4 w-full`}
        >
          {busy && <Spinner />}
          {busy ? "Unlocking…" : "Use 1 pass case"}
        </button>
      </div>
    );
  }

  return (
    <div>
      {returned && <CheckoutReturn place="popup" />}
      {list && (
        <details className="mb-3 text-small text-midnight">
          <summary className="cursor-pointer font-medium text-blue">What’s included in every plan?</summary>
          {list}
        </details>
      )}
      {plan === "pass" && !premiumPrice && welcomeUntil && (
        <p className="mb-2 text-caption font-medium text-teal">Welcome discount applied until {welcomeEnds(welcomeUntil)} UTC.</p>
      )}
      <PlanOptions name="unlock-plan" value={plan} onChange={setPlan} disabled={busy} welcome={Boolean(welcomeUntil)} premium={premiumPrice} />
      <div className="mt-3 border-t border-border pt-3">
        {message}
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            planEvent({ name: "Payment opened", place: "popup", plan, welcome: plan === "pass" && !premiumPrice && Boolean(welcomeUntil) });
            send({ caseId, plan, quote: displayedQuote(plan, premiumPrice, welcomeUntil) });
          }}
          className={`${appBtnPrimary} w-full`}
        >
          {busy && <Spinner />}
          {busy ? "Opening Stripe…" : checkoutLabel(plan, premiumPrice, welcomeUntil)}
        </button>
        <CheckoutTerms plan={plan} />
      </div>
    </div>
  );
}
