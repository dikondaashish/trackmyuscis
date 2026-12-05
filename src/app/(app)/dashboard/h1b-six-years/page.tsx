import { GuidePage } from "@/components/app/Guide";
import { SixYearCalculator } from "@/components/tools/SixYearCalculator";
import { pageMetadata } from "@/lib/seo";

// A dashboard-only tool (no public page yet), so it stays out of search.
export const metadata = pageMetadata({
  title: "H-1B 6-year limit",
  description: "When six years in H-1B status run out, and how a green card case can extend it.",
  path: "/dashboard/h1b-six-years",
  noindex: true,
});

export default function Page() {
  return (
    <GuidePage title="H-1B 6-year limit" description="When your six years in H-1B run out, counting days outside the U.S. and L-1 time, and whether your green card case lets you go past them. Worked out on this device.">
      <SixYearCalculator />
    </GuidePage>
  );
}
