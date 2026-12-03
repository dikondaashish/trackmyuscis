import { OG_CONTENT_TYPE, OG_SIZE, ogImage } from "@/lib/og";
import { monthName, VB_LATEST } from "@/lib/visa-bulletin";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Visa Bulletin priority date checker";

export default function Image() {
  return ogImage({
    title: "Visa Bulletin priority date checker",
    description: `Is your priority date current in the ${monthName(VB_LATEST)} bulletin? Every cut-off since January 2023.`,
  });
}
