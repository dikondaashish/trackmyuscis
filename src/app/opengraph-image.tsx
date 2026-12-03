import { OG_CONTENT_TYPE, OG_SIZE, ogImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Track your USCIS case. Know when to expect a decision, from USCIS's times and real cases like yours.";

export default function Image() {
  return ogImage({ title: "Track your USCIS case", description: "Know when to expect a decision, from USCIS's times and real cases like yours.", art: "brand" });
}
