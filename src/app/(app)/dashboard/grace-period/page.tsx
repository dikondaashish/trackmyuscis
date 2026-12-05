import { GuidePage } from "@/components/app/Guide";
import { GracePeriodCalculator } from "@/components/tools/GracePeriodCalculator";
import { pageMetadata } from "@/lib/seo";

// A dashboard-only tool (no public page yet), so it stays out of search.
export const metadata = pageMetadata({
  title: "60-day grace period",
  description: "The last day of the 60-day grace period after an H-1B, L-1 or O-1 job ends.",
  path: "/dashboard/grace-period",
  noindex: true,
});

export default function Page() {
  return (
    <GuidePage title="60-day grace period" description="If your H-1B, L-1 or O-1 job ended (or your spouse's, if you're on H-4), see how long you can stay and what has to happen before then. Worked out on this device.">
      <GracePeriodCalculator />
    </GuidePage>
  );
}
