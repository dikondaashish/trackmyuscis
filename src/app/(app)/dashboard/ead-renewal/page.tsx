import { GuidePage } from "@/components/app/Guide";
import { FormFillCallout } from "@/components/app/form-fill/FormFillCallout";
import { RenewalPlanner, type PostedTime } from "@/components/tools/RenewalPlanner";
import { inMonths, PT_LATEST } from "@/lib/processing-times";
import { pageMetadata } from "@/lib/seo";

// A dashboard-only tool (no public page yet), so it stays out of search.
export const metadata = pageMetadata({
  title: "Work and travel permit renewal",
  description: "When to renew a work permit and advance parole while a green card application is pending.",
  path: "/dashboard/ead-renewal",
  noindex: true,
});

/** USCIS's posted time for one category, at its slowest office. */
function slowest(form: string, code: string): PostedTime | null {
  const offices = PT_LATEST.forms[form]?.find((c) => c.code === code)?.offices ?? [];
  if (!offices.length) return null;
  return {
    months: Math.max(...offices.map((o) => inMonths(o))),
    checked: PT_LATEST.checked,
  };
}

export default function Page() {
  return (
    <GuidePage
      title="Work and travel permit renewal"
      description="When to renew your work permit and advance parole while your green card application (I-485) is pending."
    >
      <RenewalPlanner ead={slowest("I-765", "147-C9")} ap={slowest("I-131", "141B-OTH")} />
      <FormFillCallout
        className="mt-6"
        title="Renewing your work permit?"
        text="Answer plain questions and download Form I-765 for category (c)(9) filled in."
      />
    </GuidePage>
  );
}
