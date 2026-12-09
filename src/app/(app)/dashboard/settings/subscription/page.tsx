import { Suspense } from "react";
import { getAccount } from "@/lib/account";
import { caseTitle } from "@/lib/cases";
import { caseFinished } from "@/lib/case-finished";
import { createClient } from "@/lib/supabase/server";
import { billingEnabled } from "@/lib/billing/stripe";
import { PLAN_COLUMNS, covers, type AlertPlanRow } from "@/lib/billing/entitlement";
import { pageMetadata } from "@/lib/seo";
import { SettingsSkeleton } from "@/components/app/Skeletons";
import { PRICE_COLUMNS, premiumPriced, type PricedCase } from "@/lib/billing/premium-price";
import { FreePanel, PlanPanels, describe, type CaseName, type PlanChanges } from "./PlanPanels";

export const metadata = pageMetadata({
  title: "Plans and billing",
  description: "Your TrackMyUSCIS plans, payment method and receipts.",
  path: "/dashboard/settings/subscription",
  noindex: true,
});

type Search = Promise<{ changed?: string }>;

export default function SubscriptionPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <Subscription searchParams={searchParams} />
    </Suspense>
  );
}

async function Subscription({ searchParams }: { searchParams: Search }) {
  const account = await getAccount("/dashboard/settings/subscription");

  // Before paid plans are on, there is nothing to list.
  if (!billingEnabled()) return <FreePanel className="stagger" note="You're on the Free plan. There's nothing to pay and no card on file." />;

  // The person's own rows only (row-level security).
  const supabase = await createClient();
  const [{ data: plans }, { data: cases }] = await Promise.all([
    supabase.from("alert_plans").select(PLAN_COLUMNS).order("created_at", { ascending: false }).returns<AlertPlanRow[]>(),
    supabase
      .from("cases")
      .select(`id, label, filing_category, uscis_not_found, checks_stopped, ${PRICE_COLUMNS}`)
      .returns<(CaseName & PricedCase & { uscis_not_found: boolean; checks_stopped: boolean })[]>(),
  ]);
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

  return (
    <PlanPanels
      rows={rows}
      hasPayments={(plans ?? []).some((p) => p.stripe_customer_id)}
      premium={account.plan === "premium"}
      changes={changes}
      justChanged={(await searchParams).changed === "1"}
    />
  );
}
