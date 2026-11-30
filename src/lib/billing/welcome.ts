/**
 * The welcome price: a new account's first Case Pass costs $9.99 instead of $14.99 for its
 * first week. Checkout applies it by itself (no code to type) and the app shows the lower
 * price wherever a Case Pass is offered. Safe to import from client components.
 *
 * Stripe holds the discount: promotion code WELCOME999 takes $5 off orders of $14.99 or
 * more, once per first-time customer. Change it there and here together.
 */
export const WELCOME_PRICE = {
  code: "WELCOME999",
  cents: 999,
  days: 7,
  /** Accounts made before the welcome price existed don't get it. */
  startsAt: "2026-11-30T16:00:00Z",
};

export const welcomePrice = `$${(WELCOME_PRICE.cents / 100).toFixed(2)}`;

/**
 * When this account's welcome price ends (ISO), or null when it has none: the account is
 * older than a week, predates the offer, or has already bought a plan.
 */
export function welcomePriceUntil(createdAt: string, plans: { kind: string }[]): string | null {
  const made = new Date(createdAt).getTime();
  if (!Number.isFinite(made) || made < new Date(WELCOME_PRICE.startsAt).getTime()) return null;
  if (plans.some((p) => p.kind !== "launch")) return null;
  const until = made + WELCOME_PRICE.days * 24 * 60 * 60 * 1000;
  return until > Date.now() ? new Date(until).toISOString() : null;
}

/** "Dec 7". UTC, which is close enough for a week-long offer. */
export const welcomeEnds = (iso: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(iso));
