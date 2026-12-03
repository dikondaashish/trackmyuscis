/**
 * The words that invite a blog reader to track their own case, matched to what they came to
 * read: someone reading the Visa Bulletin is thinking about a priority date, not a case status.
 * Say only what a saved case shows today (see /alerts); change these together with that page.
 */
import { PAID_PLANS_LIVE, PLANS, planPrice } from "@/lib/billing/plans";
import type { BlogTopic } from "./types";

export type TrackPrompt = {
  /** The reader's own situation, as a question. */
  question: string;
  /** What saving a receipt number does for them. */
  text: string;
  /**
   * The case such a reader has most likely filed, as it reads after "the receipt number of".
   * Form numbers use a non-breaking hyphen so they stay on one line.
   */
  filed: string;
};

const SHOWS = "we check it with USCIS about once a day. You see the status in plain English, its history and when USCIS usually decides cases like yours.";

const PROMPTS: Record<BlogTopic, TrackPrompt> = {
  "Visa Bulletin": {
    question: "Waiting on your priority date?",
    filed: "a pending I‑130, I‑140 or I‑485",
    text: "Save the receipt number for your I-130, I-140 or I-485 and we check it with USCIS about once a day. For an employment-based I-485 you also see how many pending applications have an earlier priority date than yours.",
  },
  "Students & OPT": {
    question: "Waiting on your OPT or STEM OPT card?",
    filed: "your pending Form I‑765",
    text: `Save your Form I-765 receipt number and ${SHOWS}`,
  },
  "Green card": {
    question: "Waiting on a green card case?",
    filed: "your pending case",
    text: `Save your receipt number and ${SHOWS}`,
  },
  "Employment-based": {
    question: "Waiting on a work petition?",
    filed: "your pending petition",
    text: `Save your receipt number and ${SHOWS}`,
  },
  Citizenship: {
    question: "Waiting on your citizenship application?",
    filed: "your pending Form N‑400",
    text: `Save your Form N-400 receipt number and ${SHOWS}`,
  },
  "Case status": {
    question: "Waiting on a case?",
    filed: "your pending case",
    text: `Save your receipt number and ${SHOWS}`,
  },
};

export const trackPrompt = (topic: BlogTopic): TrackPrompt => PROMPTS[topic];

/**
 * The receipt check near the top of every post, right under the short answer, for the reader
 * who has already filed. It says "pending" and "usually decides cases like it" on purpose: a
 * free account shows USCIS's usual time for that kind of case, and only while the case is
 * still waiting. Our own estimate is part of a plan (PLAN_LINE, further down the post).
 */
export const FILED_TITLE = "Already filed? See when USCIS is likely to decide your case";

export const filedText = (topic: BlogTopic) =>
  `Save the receipt number of ${PROMPTS[topic].filed} in a free account to see its status and when USCIS usually decides cases like it.`;

/**
 * One quiet line under the receipt check saying what a paid plan adds (the estimate from real
 * cases first, scoped to kinds of case with enough of them) and what it costs, with a
 * link to /alerts. Same prices and words as /alerts and the FAQ (all read src/lib/billing/plans).
 * Null while paid plans are switched off, so the post then only offers free tracking.
 */
export const PLAN_LINE: string | null = PAID_PLANS_LIVE
  ? `Want to know when your decision will come? A plan adds our estimate from real decided cases like yours, where we have enough of them, and an email when the status changes: ${planPrice("pass")} once per case with a ${PLANS.pass.name}, or ${planPrice("monthly")} a month.`
  : null;
