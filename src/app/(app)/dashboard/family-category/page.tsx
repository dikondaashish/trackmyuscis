import { GuidePage } from "@/components/app/Guide";
import { FamilyCategoryFinder } from "@/components/tools/FamilyCategoryFinder";
import { pageMetadata } from "@/lib/seo";

// A dashboard-only tool (no public page yet), so it stays out of search.
export const metadata = pageMetadata({
  title: "Family category finder",
  description: "Which family green card category applies and whether there is a line to wait in.",
  path: "/dashboard/family-category",
  noindex: true,
});

export default function Page() {
  return (
    <GuidePage
      title="Family category finder"
      description="Which family green card category applies, and whether there's a line to wait in."
    >
      <FamilyCategoryFinder />
    </GuidePage>
  );
}
