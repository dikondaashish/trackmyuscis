import { CheckoutReturn } from "@/components/app/Checkout";
import { Suspense } from "react";
import { getAccount } from "@/lib/account";
import { caseTitle, MAX_CASES } from "@/lib/cases";
import { caseFinished } from "@/lib/case-finished";
import { createClient } from "@/lib/supabase/server";
import { billingEnabled } from "@/lib/billing/stripe";
import { PLAN_COLUMNS, covers, type AlertPlanRow } from "@/lib/billing/entitlement";
import { pageMetadata } from "@/lib/seo";
import { SettingsSkeleton } from "@/components/app/Skeletons";
import { billingPath, BILLING_PATH, isPlanId } from "@/lib/billing/plans";
import { PREDICTION_COLUMNS, predictionFor, type PredictionCase } from "@/lib/case-prediction";
import { welcomePriceUntil } from "@/lib/billing/welcome";
import { premiumPriced } from "@/lib/billing/premium-price";
import { FreePanel, PlanPanels, describe, type CaseName, type PlanChanges } from "./PlanPanels";

export const metadata = pageMetadata({
  title: "Plans and billing",
  description: "Your TrackMyUSCIS plans, payment method and receipts.",
  path: "/dashboard/settings/subscription",
  noindex: true,
});

type Search = Promise<{ checkout?: string; changed?: string; plan?: string | string[]; case?: string | string[] }>;

export default function SubscriptionPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <Subscription searchParams={searchParams} />
    </Suspense>
  );
}

async function Subscription({ searchParams }: { searchParams: Search }) {
  const query = await searchParams;
  const selected = isPlanId(query.plan) ? query.plan : null;
  const preferred = typeof query.case === "string" ? query.case : null;
  const account = await getAccount(selected ? billingPath(selected, preferred) : BILLING_PATH);

  // Before paid plans are on, there is nothing to list.
  if (!billingEnabled()) return <FreePanel className="stagger" note="You're on the Free plan. There's nothing to pay and no card on file." />;

  // The person's own rows only (row-level security).
  const supabase = await createClient();
  const [{ data: plans, error: planError }, { data: cases, error: caseError }] = await Promise.all([
    supabase.from("alert_plans").select(PLAN_COLUMNS).order("created_at", { ascending: false }).returns<AlertPlanRow[]>(),
    supabase
      .from("cases")
      .select(`id, label, ${PREDICTION_COLUMNS}`)
      .returns<(CaseName & PredictionCase)[]>(),
  ]);
  if (planError || caseError) {
    return <p role="alert" className="text-body text-slate">We couldn’t load your plans and cases. Reload this page before choosing a plan.</p>;
  }
  const byId = new Map((cases ?? []).map((c) => [c.id, c]));
  const rows = (plans ?? []).map((p) => describe(p, byId)).sort((a, b) => Number(b.live) - Number(a.live));

  const live = (plans ?? []).filter((p) => covers(p));
  const changes: PlanChanges = {
    // Offered once: the added cases count as a Family Pass, so there is nothing left to upgrade to.
    upgrade: live.some((p) => p.kind === "pass" && p.source === "single") && !live.some((p) => p.source === "family"),
    // A finished case has nothing left to watch, so no pass is offered for it.
    monthly: live.flatMap((p) => {
      const c = p.kind === "monthly" && p.case_id ? byId.get(p.case_id) : undefined;
      return c && !caseFinished(c.current_status) ? [{ caseId: c.id, title: caseTitle(c), premiumPrice: premiumPriced(c) }] : [];
    }),
    // The same cases the case page sells a plan for: no alerts yet, recognized by USCIS, not finished.
    open: (cases ?? [])
      .filter((c) => !live.some((p) => p.case_id === c.id) && !c.uscis_not_found && !c.checks_stopped && !caseFinished(c.current_status))
      .map((c) => ({ caseId: c.id, title: caseTitle(c), premiumPrice: premiumPriced(c) })),
  };

  // Only disclose availability and sample size, never the underlying cases or prediction.
  const open = await Promise.all(changes.open.map(async (item) => {
    const prediction = await predictionFor(byId.get(item.caseId)!);
    return { ...item, sample: prediction?.cases ?? null };
  }));
  const initialCase = open.find((item) => item.caseId === preferred)?.caseId;

  return (
    <>
      {query.checkout === "returned" && <CheckoutReturn place="billing" />}
      <PlanPanels
        selected={selected}
        welcomeUntil={welcomePriceUntil(account.createdAt, plans ?? [])}
        initialCase={initialCase}
        full={(cases?.length ?? 0) >= MAX_CASES}
        rows={rows}
        hasPayments={(plans ?? []).some((p) => p.stripe_customer_id)}
        premium={account.plan === "premium"}
        changes={{ ...changes, open }}
        justChanged={query.changed === "1"}
      />
    </>
  );
}
