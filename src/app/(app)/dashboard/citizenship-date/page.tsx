import { GuidePage } from "@/components/app/Guide";
import { CitizenshipDateCalculator } from "@/components/CitizenshipDateCalculator";
import { pageMetadata } from "@/lib/seo";

// The public /citizenship-date-calculator page is the indexed one.
export const metadata = pageMetadata({
  title: "Citizenship date calculator",
  description: "The first day you can file Form N-400 for U.S. citizenship.",
  path: "/citizenship-date-calculator",
  noindex: true,
});

export default function DashboardCitizenshipDatePage() {
  return (
    <GuidePage
      title="Citizenship date calculator"
      description="The first day you can file Form N-400. Add your trips to see whether time outside the U.S. moves the date."
    >
      <CitizenshipDateCalculator inApp />
    </GuidePage>
  );
}
