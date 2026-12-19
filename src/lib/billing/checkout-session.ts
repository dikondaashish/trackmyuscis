import { createHash } from "node:crypto";
import type Stripe from "stripe";

const WINDOW = 30 * 60;

type StripeCheckout = Pick<Stripe["checkout"]["sessions"], "create" | "list" | "retrieve">;

/**
 * An email narrows the Stripe lookup. It never grants access to a session.
 * Check account, case, plan and exact server quote again, including discount and return route.
 * The fingerprint covers customer, terms and subscription/payment mode, without logging them.
 */
export async function openCheckout(
  sessions: StripeCheckout,
  params: Stripe.Checkout.SessionCreateParams,
  amount: number,
  now = Math.floor(Date.now() / 1000),
) {
  const owner = params.client_reference_id;
  const metadata = params.metadata;
  if (!owner || owner !== metadata?.user_id || !metadata.plan) throw new Error("Missing checkout owner or plan");
  const fingerprint = createHash("sha256").update(JSON.stringify(params)).digest("hex");
  const filter = params.customer ? { customer: params.customer }
    : params.customer_email ? { customer_details: { email: params.customer_email } } : null;

  if (filter) {
    // A short lookup is optional. An outage here must not disable new payments.
    const recent = await sessions.list(
      { ...filter, created: { gte: now - WINDOW }, limit: 20 },
      { timeout: 2200, maxNetworkRetries: 0 },
    ).catch(() => null);
    const matches = recent?.data.filter(s =>
      s.client_reference_id === owner && s.metadata?.user_id === owner &&
      s.metadata.plan === metadata.plan && s.metadata.case_id === metadata.case_id &&
      s.metadata.checkout_key === fingerprint && s.mode === params.mode &&
      s.currency === "usd" && s.amount_total === amount &&
      s.success_url === params.success_url && s.cancel_url === params.cancel_url
    ) ?? [];
    // Allow the purchase webhook time to arrive. A completed session cannot be reopened.
    if (matches.some(s => s.status === "complete" && s.created >= now - 120)) return null;
    const open = matches.find(s => s.status === "open" && s.payment_status === "unpaid" && s.url && s.expires_at > now + 60);
    if (open?.url) return { url: open.url, resumed: true };
  }

  // Concurrent taps or a lost response can race the lookup. Stripe deduplicates identical
  // creates, including when the lookup is unavailable. Never cache a Checkout URL locally.
  const session = await sessions.create(
    { ...params, metadata: { ...metadata, checkout_key: fingerprint } },
    { idempotencyKey: `checkout-v2-${fingerprint}-${Math.floor(now / WINDOW)}` },
  );
  // Idempotent replays can contain the original open status even after completion.
  const replayed = session.lastResponse?.headers?.["idempotent-replayed"] === "true" || session.created < now;
  const current = replayed ? await sessions.retrieve(session.id) : session;
  if (current.status === "complete") return null;
  if (replayed && (current.id !== session.id || current.client_reference_id !== owner ||
      current.metadata?.checkout_key !== fingerprint)) throw new Error("Different checkout returned");
  if (!current.url || current.status !== "open" || current.payment_status !== "unpaid" ||
      current.amount_total !== amount || current.currency !== "usd") {
    throw new Error("Checkout unavailable or quote changed");
  }
  return { url: current.url, resumed: replayed };
}
