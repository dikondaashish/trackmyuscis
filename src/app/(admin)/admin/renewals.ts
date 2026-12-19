"use server";

import { audit, requireAdmin } from "@/lib/admin";
import { createAdminClient } from "@/lib/supabase/admin";
import { renewalFields } from "@/lib/billing/renewal";
import { stripe } from "@/lib/billing/stripe";
import { caseFinished } from "@/lib/case-finished";

/** Historical portal cancellations used a timestamp that earlier webhook handlers missed.
 * Read Stripe only. Correct the local display, never change subscriptions or entitlements. */
export async function checkRenewals() {
  const me = await requireAdmin();
  if (!me) return "Admin sign-in required.";
  const db = createAdminClient();
  if (!db) return "Database unavailable.";
  const { data, error, count } = await db.from("alert_plans")
    .select("id,case_id,stripe_subscription_id,cancel_at_period_end,current_period_end,cases(current_status)", { count: "exact" })
    .eq("kind","monthly").eq("status","active").limit(100);
  if (error || !data || count !== data.length) return "Check incomplete. Verify the database connection and the 100-plan limit.";
  let updated = 0, ending = 0, renewing = 0, failed = 0, feedback = 0, finished = 0, overlap = 0;
  for (const row of data) {
    try {
      if (!row.stripe_subscription_id) { failed++; continue; }
      const sub = await stripe().subscriptions.retrieve(row.stripe_subscription_id);
      if (!["active","trialing","past_due"].includes(sub.status)) { failed++; continue; }
      const fields = renewalFields(sub);
      if (!fields.current_period_end) { failed++; continue; }
      if (fields.cancel_at_period_end !== row.cancel_at_period_end ||
          Date.parse(fields.current_period_end) !== Date.parse(row.current_period_end)) {
        // Skip a simultaneous webhook update and let the next check re-read the new state.
        let query = db.from("alert_plans").update(fields).eq("id", row.id)
          .eq("status","active").eq("stripe_subscription_id", sub.id)
          .eq("cancel_at_period_end",row.cancel_at_period_end);
        query = row.current_period_end ? query.eq("current_period_end",row.current_period_end) : query.is("current_period_end",null);
        const saved = await query.select("id").single();
        if (saved.error || !saved.data) { failed++; continue; }
        updated++;
      }
      if (fields.cancel_at_period_end) {
        ending++;
        if (sub.cancellation_details?.feedback) feedback++;
        const linked = Array.isArray(row.cases) ? row.cases[0] : row.cases;
        if (!row.case_id || caseFinished(linked?.current_status)) {
          finished++;
          if (sub.cancellation_details?.feedback) overlap++;
        }
      } else renewing++;
    } catch { failed++; }
  }
  await audit(me.userId, "billing.renewals_checked", { type: "account", id: me.userId }, { updated, ending, renewing, failed });
  return `${renewing} renewing, ${ending} ending. Ending plans with feedback (${feedback}), finished or removed cases (${finished}), both (${overlap}). Local records updated (${updated}). Plans needing review (${failed}).`;
}
