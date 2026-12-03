import { OG_CONTENT_TYPE, OG_SIZE, ogImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt =
  "Track your USCIS case. Know when to expect a decision. Beside the words, an example of a saved case in TrackMyUSCIS with its status, predicted decision month and steps.";

/** The homepage card (and the default for pages without their own): the hero's headline and its picture of a saved case. */
export default function Image() {
  return ogImage({
    title: "Track your USCIS case.",
    accent: "Know when to expect a decision.",
    description: "Free to track. We check your case with USCIS about once a day.",
    art: "product",
  });
}
