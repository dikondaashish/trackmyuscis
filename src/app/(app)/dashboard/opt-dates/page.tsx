import { GuidePage } from "@/components/app/Guide";
import { OptDateCalculator } from "@/components/OptDateCalculator";
import { OPT_RULES as R } from "@/lib/opt-dates";
import { pageMetadata } from "@/lib/seo";

// The public /opt-date-calculator page is the indexed one.
export const metadata = pageMetadata({
  title: "OPT date calculator",
  description: "When to file for OPT and STEM OPT, when OPT ends and your unemployment limit.",
  path: "/opt-date-calculator",
  noindex: true,
});

export default function DashboardOptDatesPage() {
  return (
    <GuidePage
      title="OPT date calculator"
      description={`When to file Form I-765, when OPT ends, your ${R.unemployment}-day unemployment limit and the STEM OPT deadlines. Dates update as you type.`}
    >
      <OptDateCalculator inApp />
    </GuidePage>
  );
}
