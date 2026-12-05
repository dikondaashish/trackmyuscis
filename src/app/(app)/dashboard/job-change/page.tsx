import { GuidePage } from "@/components/app/Guide";
import { JobChangeCheck } from "@/components/tools/JobChangeCheck";
import { pageMetadata } from "@/lib/seo";

// A dashboard-only tool (no public page yet), so it stays out of search.
export const metadata = pageMetadata({
  title: "Job change check (AC21)",
  description: "Whether you can change jobs and keep a pending employment-based green card case under AC21.",
  path: "/dashboard/job-change",
  noindex: true,
});

export default function Page() {
  return (
    <GuidePage
      title="Job change check (AC21)"
      description="Whether you can move to a new job and keep your pending employment-based green card case (AC21 job portability)."
    >
      <JobChangeCheck />
    </GuidePage>
  );
}
