"use client";

import { track } from "@vercel/analytics";

/**
 * Counts what people do where plans are offered, so we can see where they stop: plans shown,
 * plans put aside, and payment opened. Sent through Vercel Web Analytics like a page view, so
 * the same filter applies (src/components/VisitorCount.tsx): nothing from a browser that sends
 * Global Privacy Control, and the page address goes with any ID removed.
 *
 * What an event may carry is only what is listed here: where on the site it happened, which
 * locked part was asked for (its title), which plan was chosen, an optional fixed feedback choice, and whether the welcome price or
 * a prediction was on offer. Never a case, an account, a receipt number or anything the person
 * typed. The Privacy Policy and the Cookie Policy (src/lib/legal.ts) describe exactly this, so
 * change them together.
 */
export type PlanPlace = "after_adding" | "popup" | "panel";

export const renewalReasons = [
  "I only wanted one month",
  "I prefer a one-time pass",
  "The price was too high",
  "I expected a different estimate",
  "I didn’t get the alerts I expected",
  "Another reason",
] as const;

export const checkoutReasons = [
  "I was comparing cases or plans",
  "The price was too high",
  "I wasn’t sure what was included",
  "My payment method was missing",
  "The payment page didn’t work",
  "I’ll decide later",
] as const;

export type PlanEvent =
  | { name: "Checkout ready"; place: PlanPlace | "billing"; resumed: boolean }
  | { name: "Checkout interrupted"; place: PlanPlace | "billing"; stage: "network" | "server" | "redirect" | "timeout" }
  | { name: "Checkout return"; place: PlanPlace | "billing"; via: "back" | "cancel" }
  | { name: "Checkout feedback"; reason: typeof checkoutReasons[number] }
  | { name: "Renewal feedback"; reason: typeof renewalReasons[number] }
  | { name: "Checkout started"; place: "billing"; plan: "monthly" | "pass" | "family" }
  | { name: "Plan selected"; place: "pricing"; plan: "monthly" | "pass" | "family" }
  | { name: "Plans shown"; place: "billing"; prediction: boolean }
  /** The plans came up: after adding a case, or in the pop-up from an Unlock button or an email link. */
  | { name: "Plans shown"; place: Exclude<PlanPlace, "panel">; from?: "unlock" | "link"; part?: string; welcome: boolean; prediction?: boolean }
  /** The person left the plans without choosing: "See my case first", or closing the pop-up. */
  | { name: "Plans put aside"; place: Exclude<PlanPlace, "panel"> }
  /** The person pressed the button that opens Stripe's page (or uses a Family Pass case). */
  | { name: "Payment opened"; place: PlanPlace; plan: "monthly" | "pass" | "family" | "family_case"; welcome: boolean };

/** The event as Vercel takes it: a name and flat text/number/yes-no values, with nothing left undefined. */
export function planEventData(event: PlanEvent): { name: string; data: Record<string, string | number | boolean> } {
  const { name, ...rest } = event;
  const data: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(rest)) if (value !== undefined) data[key] = value;
  return { name, data };
}

/** Counts one event. Never throws: counting must not get in the way of paying. */
export function planEvent(event: PlanEvent) {
  try {
    const { name, data } = planEventData(event);
    track(name, data);
  } catch {
    // Not counted.
  }
}
