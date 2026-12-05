import { GuidePage } from "@/components/app/Guide";
import { CptCounter } from "@/components/tools/CptCounter";
import { pageMetadata } from "@/lib/seo";

// A dashboard-only tool (no public page yet), so it stays out of search.
export const metadata = pageMetadata({
  title: "CPT counter",
  description: "Add up CPT: one year or more of full-time CPT means no post-completion OPT.",
  path: "/dashboard/cpt",
  noindex: true,
});

export default function Page() {
  return (
    <GuidePage
      title="CPT counter"
      description="Add up your CPT. One year or more of full-time CPT means no post-completion OPT for this degree."
    >
      <CptCounter />
    </GuidePage>
  );
}
