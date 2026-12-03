import { OG_CONTENT_TYPE, OG_SIZE, ogImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Citizenship test practice";

export default function Image() {
  return ogImage({
    title: "Citizenship test practice",
    description: "All 128 official civics questions, a practice test that runs like the interview, and flash cards.",
  });
}
