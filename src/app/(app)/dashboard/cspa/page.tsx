import { GuidePage } from "@/components/app/Guide";
import { CspaCheck } from "@/components/tools/CspaCheck";
import { pageMetadata } from "@/lib/seo";

// A dashboard-only tool (no public page yet), so it stays out of search.
export const metadata = pageMetadata({
  title: "Child age-out check",
  description: "Whether a child stays under 21 for the green card under the Child Status Protection Act (CSPA).",
  path: "/dashboard/cspa",
  noindex: true,
});

export default function Page() {
  return (
    <GuidePage
      title="Child age-out check"
      description="Whether a child stays under 21 for the green card under the Child Status Protection Act (CSPA). Worked out on this device."
    >
      <CspaCheck />
    </GuidePage>
  );
}
