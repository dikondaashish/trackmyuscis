/**
 * The words that invite a blog reader to track their own case, matched to what they came to
 * read: someone reading the Visa Bulletin is thinking about a priority date, not a case status.
 * Say only what a saved case shows today (see /alerts); change these together with that page.
 */
import type { BlogTopic } from "./types";

export type TrackPrompt = {
  /** The reader's own situation, as a question. */
  question: string;
  /** What saving a receipt number does for them. */
  text: string;
};

const SHOWS = "we check it with USCIS about once a day. You see the status in plain English, its history and when USCIS usually decides cases like yours.";

const PROMPTS: Record<BlogTopic, TrackPrompt> = {
  "Visa Bulletin": {
    question: "Waiting on your priority date?",
    text: "Save the receipt number for your I-130, I-140 or I-485 and we check it with USCIS about once a day. For an employment-based I-485 you also see how many pending applications have an earlier priority date than yours.",
  },
  "Students & OPT": {
    question: "Waiting on your OPT or STEM OPT card?",
    text: `Save your Form I-765 receipt number and ${SHOWS}`,
  },
  "Green card": {
    question: "Waiting on a green card case?",
    text: `Save your receipt number and ${SHOWS}`,
  },
  "Employment-based": {
    question: "Waiting on a work petition?",
    text: `Save your receipt number and ${SHOWS}`,
  },
  Citizenship: {
    question: "Waiting on your citizenship application?",
    text: `Save your Form N-400 receipt number and ${SHOWS}`,
  },
  "Case status": {
    question: "Waiting on a case?",
    text: `Save your receipt number and ${SHOWS}`,
  },
};

export const trackPrompt = (topic: BlogTopic): TrackPrompt => PROMPTS[topic];
