import { GuidePage } from "@/components/app/Guide";
import { FormFillCallout } from "@/components/app/form-fill/FormFillCallout";
import { H4EadChecker } from "@/components/tools/H4EadChecker";
import { pageMetadata } from "@/lib/seo";

// A dashboard-only tool (no public page yet), so it stays out of search.
export const metadata = pageMetadata({
  title: "H-4 EAD",
  description: "Whether an H-4 spouse can get a work permit, and when to file the renewal.",
  path: "/dashboard/h4-ead",
  noindex: true,
});

export default function Page() {
  return (
    <GuidePage title="H-4 EAD" description="Whether you can get a work permit as an H-4 spouse, and the first day you can file your renewal.">
      <H4EadChecker />
      <FormFillCallout
        className="mt-6"
        title="Ready to file?"
        text="Answer plain questions and download Form I-765 for category (c)(26) filled in."
      />
    </GuidePage>
  );
}
