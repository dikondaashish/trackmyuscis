import { GuidePage } from "@/components/app/Guide";
import { TravelCheck } from "@/components/tools/TravelCheck";
import { pageMetadata } from "@/lib/seo";

// A dashboard-only tool (no public page yet), so it stays out of search.
export const metadata = pageMetadata({
  title: "Travel abroad check",
  description: "How a trip abroad affects a green card and the U.S. citizenship clock.",
  path: "/dashboard/travel-check",
  noindex: true,
});

export default function Page() {
  return (
    <GuidePage
      title="Travel abroad check"
      description="How a trip abroad affects your green card and your citizenship clock: the 6-month and 1-year lines."
    >
      <TravelCheck />
    </GuidePage>
  );
}
