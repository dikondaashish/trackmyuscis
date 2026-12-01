import { Suspense } from "react";
import { GuidePage } from "@/components/app/Guide";
import { LawyerDirectoryWithSearch } from "@/components/LawyerSearch";
import { Skeleton } from "@/components/ui/Skeleton";
import { getAccount } from "@/lib/account";
import { LAWYERS_BASE, lawyerStart } from "@/lib/case-lawyers";
import { CASE_COLUMNS, type CaseRow } from "@/lib/cases";
import { listedLawyers } from "@/lib/directory-listings";
import { pageMetadata } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";

// The public /lawyers page is the indexed one.
export const metadata = pageMetadata({
  title: "Find a lawyer",
  description: "License-checked immigration lawyers and accredited representatives, by state and kind of case.",
  path: "/lawyers",
  noindex: true,
});

export default function DashboardLawyersPage() {
  return (
    <GuidePage
      title="Find a lawyer"
      description="Every lawyer's license is checked before they're listed. Paying never changes the order."
    >
      <Suspense fallback={<Skeleton className="h-64 w-full rounded-xl" />}>
        <Directory />
      </Suspense>
    </GuidePage>
  );
}

/** The directory, starting with lawyers for the person's own case when we can tell what it is. */
async function Directory() {
  await getAccount(LAWYERS_BASE);
  const supabase = await createClient();
  const [listings, { data }] = await Promise.all([
    listedLawyers(),
    supabase.from("cases").select(CASE_COLUMNS).order("created_at", { ascending: true }).returns<CaseRow[]>(),
  ]);
  const match = lawyerStart(data ?? []);
  return <LawyerDirectoryWithSearch listings={listings} base={LAWYERS_BASE} compact start={match?.start} note={match?.note} />;
}
