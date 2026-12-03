import { GuideCard, type GuideCardItem } from "@/components/GuideCard";
import { JsonLd } from "@/components/JsonLd";
import { TrackBand } from "@/components/TrackBand";
import { PageIntro } from "@/components/ui/PageIntro";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { GUIDES, guideMeta, STATUSES } from "@/lib/content";
import { GUIDE_PHOTOS, PHOTOS } from "@/lib/photos";
import { breadcrumbSchema, itemListSchema, longDate, pageMetadata, webPageSchema } from "@/lib/seo";
import { container, section } from "@/lib/ui";

export const metadata = pageMetadata({
  title: "USCIS Case Guides: Statuses, Biometrics, Timelines",
  description: "Short, plain-English guides to the questions people ask while a USCIS case is pending: what statuses mean, what happens after biometrics and how long it takes.",
  path: "/guides",
});

const ALL: GuideCardItem[] = [
  ...GUIDES.map((g) => ({
    href: `/guides/${g.slug}`,
    title: g.title,
    summary: g.summary,
    photo: GUIDE_PHOTOS[g.slug],
    meta: guideMeta(g),
  })),
  {
    href: "/status-explained",
    title: "What each case status means",
    summary: "Plain-language meanings for the statuses USCIS shows.",
    photo: PHOTOS.statusExplained,
    meta: `${STATUSES.length} statuses explained`,
  },
];

export default function GuidesPage() {
  const [first, ...rest] = ALL;
  return (
    <>
      <JsonLd data={[webPageSchema({ name: "Immigration guides", description: "Plain-English answers while a USCIS case is pending.", path: "/guides", type: "CollectionPage" }), breadcrumbSchema([{ name: "Guides", path: "/guides" }]), itemListSchema("Immigration guides", GUIDES.map((g) => ({ name: g.title, path: `/guides/${g.slug}` })))]} />
      <PageIntro
        title="Guides for a pending USCIS case"
        description="What a status means, what happens after an appointment and how long the wait can be."
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <StatusBadge tone="success">Updated {longDate(GUIDES.map((g) => g.updated).sort().at(-1)!)}</StatusBadge>
          <p className="text-small text-slate">{ALL.length} guides · Checked against uscis.gov</p>
        </div>
      </PageIntro>
      <section className={section}>
        <div className={container}>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            <li className="sm:col-span-2 lg:col-span-3">
              <GuideCard guide={first} featured preload />
            </li>
            {rest.map((g) => (
              <li key={g.href}>
                <GuideCard guide={g} />
              </li>
            ))}
          </ul>
          <TrackBand className="mt-16" />
        </div>
      </section>
    </>
  );
}
