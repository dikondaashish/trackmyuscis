import { GuidePage } from "@/components/app/Guide";
import { FeeCalculator, type FeeForm } from "@/components/tools/FeeCalculator";
import { FORMS } from "@/lib/content";
import { FEE_SCHEDULE_EDITION, FORM_FACTS } from "@/lib/form-facts";
import { pageMetadata } from "@/lib/seo";

// A dashboard-only tool (no public page yet), so it stays out of search.
export const metadata = pageMetadata({
  title: "USCIS fee calculator",
  description: "Add up USCIS filing fees for the forms you're filing, from the current Fee Schedule.",
  path: "/dashboard/fees",
  noindex: true,
});

const forms: FeeForm[] = FORMS.flatMap((f) => {
  const facts = FORM_FACTS[f.slug];
  return facts
    ? [
        {
          slug: f.slug,
          form: f.form,
          label: f.label,
          fees: facts.fees,
          note: facts.feeNote,
        },
      ]
    : [];
});

export default function Page() {
  return (
    <GuidePage
      title="USCIS fee calculator"
      description="Pick the forms you're filing and how you file them, and see what you'll pay in total."
    >
      <FeeCalculator forms={forms} edition={FEE_SCHEDULE_EDITION} />
    </GuidePage>
  );
}
