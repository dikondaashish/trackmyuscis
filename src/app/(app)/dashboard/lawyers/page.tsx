import { Suspense } from "react";
import { GuidePage } from "@/components/app/Guide";
import { LawyerDirectory, LawyerDirectoryWithSearch } from "@/components/LawyerSearch";
import { listedLawyers } from "@/lib/directory-listings";
import { pageMetadata } from "@/lib/seo";

// The public /lawyers page is the indexed one.
export const metadata = pageMetadata({
  title: "Find a lawyer",
  description: "License-checked immigration lawyers and accredited representatives, by state and kind of case.",
  path: "/lawyers",
  noindex: true,
});

const BASE = "/dashboard/lawyers";

export default async function DashboardLawyersPage() {
  const listings = await listedLawyers();
  return (
    <GuidePage
      title="Find a lawyer"
      description="Every lawyer's license is checked before they're listed. Paying never changes the order."
    >
      <Suspense fallback={<LawyerDirectory listings={listings} base={BASE} compact />}>
        <LawyerDirectoryWithSearch listings={listings} base={BASE} compact />
      </Suspense>
    </GuidePage>
  );
}
