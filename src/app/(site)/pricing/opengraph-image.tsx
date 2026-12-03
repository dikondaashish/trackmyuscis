import { OG_CONTENT_TYPE, OG_SIZE, ogImage } from "@/lib/og";
import { PAID_PLANS_LIVE } from "@/lib/billing/plans";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

/** Tracking is free either way; while plans are on sale the card says what one adds, estimate first. */
const description = PAID_PLANS_LIVE
  ? "A plan adds decision estimates from real cases like yours and email alerts."
  : "Case tracking, tools and answers, with no card needed.";

export const alt = `Tracking your USCIS case is free. ${description}`;

export default function Image() {
  return ogImage({ title: "Tracking your case is free", description, art: "brand" });
}
