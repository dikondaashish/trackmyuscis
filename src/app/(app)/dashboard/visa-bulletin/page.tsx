import { GuidePage } from "@/components/app/Guide";
import { PriorityDateCheck } from "@/components/PriorityDateCheck";
import { pageMetadata } from "@/lib/seo";
import { monthName, VB_LATEST } from "@/lib/visa-bulletin";

// The public /visa-bulletin page is the indexed one.
export const metadata = pageMetadata({
  title: "Priority date checker",
  description: "Check whether your green card priority date is current in the newest Visa Bulletin.",
  path: "/visa-bulletin",
  noindex: true,
});

export default function DashboardVisaBulletinPage() {
  return (
    <GuidePage
      title="Priority date checker"
      description={`Choose your category and country, then enter your priority date to see whether it is current in the ${monthName(VB_LATEST)} Visa Bulletin.`}
    >
      <PriorityDateCheck inApp />
    </GuidePage>
  );
}
