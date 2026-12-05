import { GuidePage } from "@/components/app/Guide";
import { GreenCardWait } from "@/components/tools/GreenCardWait";
import { pageMetadata } from "@/lib/seo";

// A dashboard-only tool (no public page yet), so it stays out of search.
export const metadata = pageMetadata({
  title: "Green card wait estimate",
  description: "A rough green card wait from how fast your Visa Bulletin line has moved since 2023.",
  path: "/dashboard/green-card-wait",
  noindex: true,
});

export default function Page() {
  return (
    <GuidePage
      title="Green card wait estimate"
      description="A rough wait for your priority date, from how fast your Visa Bulletin line has moved since 2023. An estimate, not a promise."
    >
      <GreenCardWait />
    </GuidePage>
  );
}
