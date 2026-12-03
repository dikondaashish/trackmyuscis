import { OG_CONTENT_TYPE, OG_SIZE, ogImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "OPT and STEM OPT dates";

export default function Image() {
  return ogImage({
    title: "OPT and STEM OPT dates",
    description: "When to apply for OPT, when it ends, your unemployment days and every STEM OPT deadline.",
  });
}
