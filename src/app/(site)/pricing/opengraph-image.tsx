import { OG_CONTENT_TYPE, OG_SIZE, ogImage } from "@/lib/og";
import { PAID_PLANS_LIVE, perDayCents } from "@/lib/billing/plans";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/** Over a six-month wait, as the homepage's plans heading says. */
const perDay = `${Math.round(perDayCents("pass", 6))}¢`;

/** While plans are on sale the card matches the homepage plans section: free to track, a plan per day, every plan drawn. */
export const alt = PAID_PLANS_LIVE
  ? `Free to track. A plan from about ${perDay} a day. Beside the words, the Case Pass, Monthly and Family Pass with what each costs per day over a six-month wait.`
  : "Tracking your USCIS case is free. Case tracking, tools and answers, with no card needed.";

export default function Image() {
  return PAID_PLANS_LIVE
    ? ogImage({
        title: "Free to track.",
        accent: `A plan from about ${perDay} a day.`,
        description: "Case Pass, Monthly or Family Pass. Tracking your case stays free.",
        art: "plans",
      })
    : ogImage({ title: "Tracking your case is free", description: "Case tracking, tools and answers, with no card needed.", art: "brand" });
}
