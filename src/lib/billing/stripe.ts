import Stripe from "stripe";
import { PAID_PLANS_LIVE } from "@/lib/billing/plans";

/**
 * Stripe, for paid email alerts. Server only: never import this from a client component.
 * Payment pages are Stripe's own (Checkout and the customer portal); no card detail reaches us.
 */

/** Paid plans are shown: launched, or switched on for a preview deployment to test them. */
export const paidPlansShown = () => PAID_PLANS_LIVE || process.env.BILLING_PREVIEW === "on";

/** Paid plans work: shown, and the Stripe keys and our database key are set. */
export const billingEnabled = () =>
  paidPlansShown() && !!process.env.STRIPE_SECRET_KEY && !!process.env.STRIPE_WEBHOOK_SECRET && !!process.env.SUPABASE_SECRET_KEY;

let client: Stripe | null = null;
export function stripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("Stripe is not configured");
  return (client ??= new Stripe(key));
}

/** When the paid month ends. Stripe keeps it on the subscription's (only) item. */
export function periodEnd(sub: Stripe.Subscription): string | null {
  const end = sub.items?.data?.[0]?.current_period_end;
  return end ? new Date(end * 1000).toISOString() : null;
}

/** Statuses after which a monthly plan has nothing left to watch. */
const DECIDED = /\b(approved|denied|withdrawn|revoked|terminated)\b/i;
export const isFinalDecision = (status: string) => DECIDED.test(status);
