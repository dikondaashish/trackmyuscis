import { GuidePage } from "@/components/app/Guide";
import { CivicsPractice } from "@/components/CivicsPractice";
import { pageMetadata } from "@/lib/seo";

// The public /citizenship-test page is the indexed one.
export const metadata = pageMetadata({
  title: "Citizenship test practice",
  description: "Practice the civics questions for the U.S. citizenship test.",
  path: "/citizenship-test",
  noindex: true,
});

export default function DashboardCitizenshipTestPage() {
  return (
    <GuidePage
      title="Citizenship test practice"
      description="Choose your test, then take a practice test or work through the flash cards. Nothing you mark leaves your browser."
    >
      <CivicsPractice />
    </GuidePage>
  );
}
