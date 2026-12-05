import { GuidePage } from "@/components/app/Guide";
import { GreenCardRenewal } from "@/components/tools/GreenCardRenewal";
import { pageMetadata } from "@/lib/seo";

// A dashboard-only tool (no public page yet), so it stays out of search.
export const metadata = pageMetadata({
  title: "Green card renewal",
  description: "When to file Form I-751 for a 2-year green card or Form I-90 for a 10-year card.",
  path: "/dashboard/green-card-renewal",
  noindex: true,
});

export default function Page() {
  return (
    <GuidePage
      title="Green card renewal"
      description="When to file Form I-751 to remove conditions on a 2-year card, or Form I-90 to renew a 10-year card."
    >
      <GreenCardRenewal />
    </GuidePage>
  );
}
