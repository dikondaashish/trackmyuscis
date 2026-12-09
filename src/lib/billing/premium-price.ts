import { premiumStart } from "@/lib/case-outlook";
import type { CaseRow } from "@/lib/cases";

/** What decides the lower price: the form, and what USCIS has said about premium processing. */
export type PricedCase = Pick<CaseRow, "form_type" | "status_history" | "status_description" | "current_status">;
export const PRICE_COLUMNS = "form_type, status_history, status_description, current_status";

/**
 * A work permit (Form I-765) case on premium processing: its Case Pass costs less and covers a
 * shorter time (PREMIUM_CASE in plans.ts), because USCIS decides these in weeks. Read from what
 * USCIS itself says about the case, never from what the person tells us, so it can't be claimed.
 * Checkout charges by this rule and the case page shows the price by the same one.
 */
export function premiumPriced(c: PricedCase): boolean {
  return (c.form_type ?? "").trim().toUpperCase() === "I-765" && premiumStart(c) !== null;
}
