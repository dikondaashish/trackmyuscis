import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookOpen, Info, List } from "lucide-react";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { GuideCard } from "@/components/GuideCard";
import { JsonLd } from "@/components/JsonLd";
import { TrackBand } from "@/components/TrackBand";
import { NumberedSections } from "@/components/ui/NumberedSections";
import { PageIntro } from "@/components/ui/PageIntro";
import { SourceNote } from "@/components/ui/SourceNote";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { GUIDES, getGuide, guideMeta, guideMinutes, sectionId } from "@/lib/content";
import { GUIDE_PHOTOS } from "@/lib/photos";
import { articleSchema, breadcrumbSchema, longDate, pageMetadata } from "@/lib/seo";
import { docContainer } from "@/lib/ui";

/** Every known page is prerendered; unknown ones return a real 404, so navigation may wait on the server. */
export const instant = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const g = getGuide((await params).slug);
  return g ? pageMetadata({ title: g.seoTitle ?? g.title, description: g.description, path: `/guides/${g.slug}`, type: "article" }) : {};
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const g = getGuide((await params).slug);
  if (!g) notFound();
  const others = GUIDES.filter((o) => o.slug !== g.slug);

  return (
    <>
      <JsonLd
        data={[
          articleSchema({
            headline: g.title,
            description: g.description,
            path: `/guides/${g.slug}`,
            image: GUIDE_PHOTOS[g.slug]?.src.src,
            published: g.published,
            modified: g.updated,
          }),
          breadcrumbSchema([
            { name: "Guides", path: "/guides" },
            { name: g.title, path: `/guides/${g.slug}` },
          ]),
        ]}
      />
      <div aria-hidden className="reading-progress fixed inset-x-0 top-0 z-[60] h-[3px] bg-blue" />
      <PageIntro title={g.title} description={g.summary} back={{ href: "/guides", label: "All guides" }} photo={GUIDE_PHOTOS[g.slug]} width={docContainer}>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-small text-slate">
          <StatusBadge tone="success">Updated {longDate(g.updated)}</StatusBadge>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen aria-hidden className="size-4" />
            {guideMinutes(g)} min read
          </span>
          <span className="inline-flex items-center gap-1.5">
            <List aria-hidden className="size-4" />
            {g.sections.length} sections
          </span>
          <span>Checked against uscis.gov</span>
        </div>
      </PageIntro>
      <section className="py-12 sm:py-16">
        <div className={docContainer}>
          <div className="grid gap-16 lg:grid-cols-[minmax(0,42rem)_minmax(0,1fr)]">
            <article className="min-w-0">
              <NumberedSections
                sections={g.sections.map((s) => ({ id: sectionId(s.heading), heading: s.heading, body: <p className="text-lead text-slate">{s.body}</p> }))}
              />
              <SourceNote sources={g.sources} className="mt-8" />
              <p className="mt-6 flex items-start gap-2 text-small text-slate">
                <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
                General information, not legal advice. For advice about your case, talk to a licensed immigration attorney.
              </p>
            </article>
            <aside className="hidden lg:block">
              <div className="sticky top-28">
                <TableOfContents items={g.sections.map((s) => ({ id: sectionId(s.heading), heading: s.heading }))} />
              </div>
            </aside>
          </div>

          <TrackBand className="mt-14" />

          <div className="mt-14">
            <h2 className="text-h2 text-midnight">Read next</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:gap-6">
              {others.map((o) => (
                <li key={o.slug}>
                  <GuideCard guide={{ href: `/guides/${o.slug}`, title: o.title, summary: o.summary, photo: GUIDE_PHOTOS[o.slug], meta: guideMeta(o) }} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
