import { GuidePage } from "@/components/app/Guide";
import { StemCheck } from "@/components/tools/StemCheck";
import { pageMetadata } from "@/lib/seo";

// A dashboard-only tool (no public page yet), so it stays out of search.
export const metadata = pageMetadata({
  title: "STEM degree check",
  description: "Whether a degree's CIP code is on the DHS STEM list for the STEM OPT extension.",
  path: "/dashboard/stem-check",
  noindex: true,
});

export default function Page() {
  return (
    <GuidePage
      title="STEM degree check"
      description="Whether your degree's CIP code is on the DHS STEM list, so you can get the 24-month STEM OPT extension."
    >
      <StemCheck />
    </GuidePage>
  );
}
