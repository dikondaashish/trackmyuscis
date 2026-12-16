"use client";

import { track } from "@vercel/analytics";

/**
 * Counts how far people get with the form fill (Form I-765 and Form I-983), so we can see where
 * they stop. Sent through Vercel Web Analytics like a page view, so the same filter applies
 * (src/components/VisitorCount.tsx): nothing from a browser that sends Global Privacy Control,
 * and the page address goes with any ID removed.
 *
 * What an event may carry is only what is listed here: which form, which part of it (the plan
 * or an evaluation), who signed (the student or the employer) and how an employer link went out.
 * Never an answer, a name, an email, a link or anything the person typed. The Privacy Policy
 * (src/lib/legal.ts) describes exactly this, so change them together.
 */
export type FormName = "i-765" | "i-983";
export type FormPart = "plan" | "mid" | "final";

export type FormEvent =
  /** The first save of a new draft. */
  | { name: "Form started"; form: FormName }
  /** The filled PDF was downloaded: the whole form, or an I-983 evaluation. */
  | { name: "Form downloaded"; form: FormName; part?: FormPart }
  /** The student made an I-983 link for their employer: emailed by us or copied. */
  | { name: "Employer link made"; part: FormPart; how: "email" | "copy" }
  /** The employer sent their I-983 part back through the link. */
  | { name: "Employer part sent back" }
  /** An online I-983 signature was saved. */
  | { name: "Signed online"; signer: "student" | "employer"; part: FormPart }
  /** I-983 reminder emails turned on. */
  | { name: "Reminders turned on"; form: "i-983" };

/** The event as Vercel takes it: a name and flat text values, with nothing left undefined. */
export function formEventData(event: FormEvent): { name: string; data: Record<string, string> } {
  const { name, ...rest } = event;
  const data: Record<string, string> = {};
  for (const [key, value] of Object.entries(rest)) if (value !== undefined) data[key] = value;
  return { name, data };
}

/** Counts one event. Never throws: counting must not get in the way of the form. */
export function formEvent(event: FormEvent) {
  try {
    const { name, data } = formEventData(event);
    track(name, data);
  } catch {
    // Not counted.
  }
}
