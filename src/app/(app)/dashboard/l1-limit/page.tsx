import { GuidePage } from "@/components/app/Guide";
import { L1Calculator } from "@/components/tools/L1Calculator";
import { pageMetadata } from "@/lib/seo";

// A dashboard-only tool (no public page yet), so it stays out of search.
export const metadata = pageMetadata({
  title: "L-1 time limit",
  description: "When L-1A (7 years) or L-1B (5 years) time runs out, counting H-1B time.",
  path: "/dashboard/l1-limit",
  noindex: true,
});

export default function Page() {
  return (
    <GuidePage
      title="L-1 time limit"
      description="When your L-1 time runs out: 7 years for L-1A, 5 for L-1B, with H-1B time counted against it. Worked out on this device."
    >
      <L1Calculator />
    </GuidePage>
  );
}
