import { GuidePage } from "@/components/app/Guide";
import { CapGapCalculator } from "@/components/tools/CapGapCalculator";
import { pageMetadata } from "@/lib/seo";

// A dashboard-only tool (no public page yet), so it stays out of search.
export const metadata = pageMetadata({
  title: "Cap-gap dates",
  description: "How long the H-1B cap-gap extends OPT or STEM OPT until the H-1B starts.",
  path: "/dashboard/cap-gap",
  noindex: true,
});

export default function Page() {
  return (
    <GuidePage title="Cap-gap dates" description="If your employer files an H-1B cap petition for you, see whether you can keep working after your OPT ends, and until when. Worked out on this device.">
      <CapGapCalculator />
    </GuidePage>
  );
}
