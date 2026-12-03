import { OG_CONTENT_TYPE, OG_SIZE, ogImage } from "@/lib/og";
import { cutoffAt, cutoffText, getLine, lineName, monthName, VB_LATEST, VB_LINES } from "@/lib/visa-bulletin";

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Visa Bulletin dates for this category and country";

export function generateStaticParams() {
  return VB_LINES.map((l) => ({ slug: l.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const l = getLine((await params).slug);
  return ogImage({
    title: l ? `${lineName(l.category, l.country)} priority date` : "Visa Bulletin priority date checker",
    description: l
      ? `Final action date in the ${monthName(VB_LATEST)} bulletin: ${cutoffText(cutoffAt("final", l.category.id, l.country.id))}.`
      : undefined,
  });
}
