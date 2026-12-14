import { GuidePage } from "@/components/app/Guide";
import { FormFillCallout } from "@/components/app/form-fill/FormFillCallout";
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
      <FormFillCallout
        className="mt-6"
        title="Applying for STEM OPT?"
        text="Fill in Form I-983, your STEM OPT training plan, with help writing each part. Then download it for your employer to check and sign."
        href="/dashboard/form-fill/i-983"
        cta="Fill in Form I-983"
      />
    </GuidePage>
  );
}
