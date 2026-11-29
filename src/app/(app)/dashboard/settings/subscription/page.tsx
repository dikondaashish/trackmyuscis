import { Suspense } from "react";
import { getAccount } from "@/lib/account";
import { createClient } from "@/lib/supabase/server";
import { billingEnabled } from "@/lib/billing/stripe";
import { PLAN_COLUMNS, type AlertPlanRow } from "@/lib/billing/entitlement";
import { pageMetadata } from "@/lib/seo";
import { SettingsSkeleton } from "@/components/app/Skeletons";
import { FreePanel, PlanPanels, describe, type CaseName } from "./PlanPanels";

export const metadata = pageMetadata({
  title: "Plans and billing",
  description: "Your TrackMyUSCIS plans, payment method and receipts.",
  path: "/dashboard/settings/subscription",
  noindex: true,
});

export default function SubscriptionPage() {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <Subscription />
    </Suspense>
  );
}

async function Subscription() {
  const account = await getAccount("/dashboard/settings/subscription");

  // Before paid plans are on, there is nothing to list.
  if (!billingEnabled()) return <FreePanel className="stagger" note="You're on the Free plan. There's nothing to pay and no card on file." />;

  // The person's own rows only (row-level security).
  const supabase = await createClient();
  const [{ data: plans }, { data: cases }] = await Promise.all([
    supabase.from("alert_plans").select(PLAN_COLUMNS).order("created_at", { ascending: false }).returns<AlertPlanRow[]>(),
    supabase.from("cases").select("id, label, form_type, filing_category").returns<CaseName[]>(),
  ]);
  const byId = new Map((cases ?? []).map((c) => [c.id, c]));
  const rows = (plans ?? []).map((p) => describe(p, byId)).sort((a, b) => Number(b.live) - Number(a.live));
  return <PlanPanels rows={rows} hasPayments={(plans ?? []).some((p) => p.stripe_customer_id)} premium={account.plan === "premium"} />;
}
