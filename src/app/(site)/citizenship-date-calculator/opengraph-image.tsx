import { OG_CONTENT_TYPE, OG_SIZE, ogImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "When can I apply for citizenship?";

export default function Image() {
  return ogImage({
    title: "When can I apply for citizenship?",
    description: "Find the first day you can send Form N-400, with your trips abroad counted the way USCIS counts them.",
  });
}
