import { GuidePage } from "@/components/app/Guide";
import { UnemploymentCounter } from "@/components/tools/UnemploymentCounter";
import { pageMetadata } from "@/lib/seo";

// A dashboard-only tool (no public page yet), so it stays out of search.
export const metadata = pageMetadata({
  title: "OPT unemployment days",
  description: "Count OPT and STEM OPT unemployment days the way SEVIS does.",
  path: "/dashboard/opt-unemployment",
  noindex: true,
});

export default function Page() {
  return (
    <GuidePage
      title="OPT unemployment days"
      description="Count your unemployment days the way SEVIS does: every day without a job since your OPT start date. Worked out on this device."
    >
      <UnemploymentCounter />
    </GuidePage>
  );
}
