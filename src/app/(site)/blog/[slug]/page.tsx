import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowDown, ArrowLeft, ArrowRight, CheckCircle2, ChevronDown, CircleHelp, FilePen, Info, Link2, ListChecks, ShieldCheck, Zap } from "lucide-react";
import { OptCalendar } from "@/components/blog/OptCalendar";
import { OptMilestones } from "@/components/blog/OptMilestones";
import { ContactHours } from "@/components/blog/ContactHours";
import { BlogBlocks } from "@/components/blog/BlogBlocks";
import { BlogCard } from "@/components/blog/BlogCard";
import { BulletinSignup } from "@/components/blog/BulletinSignup";
import { toBlogCard } from "@/lib/blog/card";
import { TableOfContents } from "@/components/blog/TableOfContents";
import { JsonLd } from "@/components/JsonLd";
import { TrackCard } from "@/components/TrackCard";
import { OfficialSources } from "@/components/OfficialSources";
import { RichText } from "@/components/ui/RichText";
import { ShareLinks } from "@/components/ui/ShareLinks";
import { AUTHORS, BLOG_POSTS, getPost, readingMinutes, relatedPosts } from "@/lib/blog";
import { FILED_TITLE, filedText, PLAN_LINE, trackPrompt, type TrackPrompt } from "@/lib/blog/track-prompt";
import { abs, blogPostingSchema, breadcrumbSchema, faqSchema, longDate, pageMetadata, webPageSchema } from "@/lib/seo";
import { btnSecondary, card, cardArrow, cardLift, container, docContainer, focusRing, textLink } from "@/lib/ui";
import { PAID_PLANS_LIVE, PREMIUM_CASE, premiumCasePrice } from "@/lib/billing/plans";
import { PUBLIC_TOOLS } from "@/lib/public-tools";

/** Every post is prerendered; unknown slugs return a real 404. */
export const instant = false;

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const p = getPost((await params).slug);
  if (!p) return {};
  const meta = pageMetadata({ title: p.seoTitle ?? p.title, description: p.description, path: `/blog/${p.slug}`, type: "article" });
  return {
    ...meta,
    openGraph: { ...meta.openGraph, type: "article", publishedTime: p.published, modifiedTime: p.updated, section: p.topic },
  };
}

/**
 * One blog post. Answer first (for readers and AI assistants), then the receipt check for a
 * reader who has already filed, key takeaways, the sections, the receipt check again with what
 * a plan adds, FAQ, official sources and what to read next. Most readers arrive from a search
 * on a phone and never reach the end, so the first receipt check sits inside the first two
 * screens; a short prompt beside the article on desktop jumps to the second one. A month's
 * Visa Bulletin post also points to the priority date checker from that first card and has
 * the email sign-up next to the release status (src/lib/bulletin).
 * Desktop keeps "On this page" beside the article; a bar at the top shows reading progress.
 */
export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const p = getPost((await params).slug);
  if (!p) notFound();
  const path = `/blog/${p.slug}`;
  const minutes = readingMinutes(p);
  const toc = p.sections.map((s) => ({ id: s.id, heading: s.heading }));
  const more = relatedPosts(p).map(toBlogCard);
  const author = AUTHORS[p.author];
  const prompt = trackPrompt(p.topic);
  const workPermit = ["opt-biometrics", "opt-processing-time-2026", "ead-status-check", "opt-premium-processing-2026", "stem-opt-pending-180-days"].includes(p.slug);

  const pendingAdjustment = p.slug.endsWith("-approved-i-485-still-pending");
  const form = pendingAdjustment || p.slug === "i-485-status-check" ? "I-485"
    : p.slug === "i-130-case-status" ? "I-130"
    : p.slug === "i-131-status-check" ? "I-131"
    : p.slug === "i-140-status-check" ? "I-140"
    : p.slug === "ead-status-check" ? "I-765" : null;
  const calendar = p.slug === "opt-premium-processing-2026" ? "premium" : p.slug === "stem-opt-pending-180-days" ? "stem" : null;
  const shortFirst = form || calendar || p.slug === "opt-biometrics" || p.slug === "uscis-phone-number-live-person";

  return (
    <>
      <JsonLd
        data={[
          webPageSchema({ name: p.title, description: p.description, path, speakable: ["#short-answer"], dateModified: p.updated }),
          blogPostingSchema({
            headline: p.title,
            description: p.description,
            path,
            image: p.cover.src.src,
            published: p.published,
            modified: p.updated,
            section: p.topic,
            author: author.name,
            wordCount: minutes * 220,
          }),
          faqSchema(p.faq),
          breadcrumbSchema([
            { name: "Blog", path: "/blog" },
            { name: p.title, path },
          ]),
        ]}
      />
      <div aria-hidden className="reading-progress fixed inset-x-0 top-0 z-[60] h-[3px] bg-blue" />

      <article>
        <header className="relative overflow-hidden border-b border-border bg-white">
          <div aria-hidden className="dot-grid pointer-events-none absolute inset-0" />
          <div className={`${docContainer} enter relative pt-8 pb-10 sm:pt-12 sm:pb-12`}>
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-x-2 text-small text-slate">
              <Link href="/blog" className={`inline-flex min-h-11 items-center gap-1.5 rounded font-medium hover:text-blue ${focusRing}`}>
                <ArrowLeft aria-hidden className="size-4" />
                Blog
              </Link>
              <span aria-hidden>/</span>
              <span className="rounded-full bg-ice px-2.5 py-1 text-caption font-semibold text-blue">{p.topic}</span>
            </nav>
            <h1 className="mt-3 max-w-3xl text-h1 text-midnight">{p.title}</h1>
            {p.bulletin ? (
              <div className="mt-4 max-w-2xl">
                <p id="short-answer" className="text-body text-midnight">{p.answer}</p>
                <div className="mt-1 flex flex-wrap gap-x-5 text-small">
                  <Link href="/visa-bulletin#check" className={textLink}>Check my priority date</Link>
                  <Link href="/visa-bulletin#india" className={textLink}>Compare EB-2 and EB-3 India</Link>
                  <a href="https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin.html" className={textLink}>
                    State Department bulletins
                  </a>
                </div>
                <BulletinSignup month={p.bulletin.month} out={p.bulletin.out !== undefined} from={path} className="mt-3" />
              </div>
            ) : (
              <p id={shortFirst ? "short-answer" : undefined} className="mt-4 max-w-2xl text-body text-slate">{shortFirst ? p.answer : p.description}</p>
            )}
            {calendar && <OptCalendar kind={calendar} />}
            {p.slug === "opt-biometrics" && <OptMilestones />}
            {p.slug === "uscis-phone-number-live-person" && <ContactHours />}
            {form && (
              <TrackCard
                id="track-receipt"
                title={pendingAdjustment ? "Check my pending I-485" : `Check my ${form} status`}
                text={`Enter the receipt number on your ${form} notice and save it in a free account to see its status and history.`}
                stacked={false}
                className="mt-5 max-w-3xl scroll-mt-28"
                note={<div className="flex flex-wrap gap-x-5 text-small">
                  <a className={textLink} href="https://egov.uscis.gov/">Check directly with USCIS</a>
                  <Link href={`/processing-times/${form.toLowerCase()}#check`} className={textLink}>Check my inquiry date</Link>
                  {PAID_PLANS_LIVE && <Link href="/pricing" className={textLink}>Optional paid email alerts</Link>}
                </div>}
              />
            )}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ice text-small font-semibold text-blue"
                >
                  {author.initials}
                </span>
                <div className="text-small">
                  <p className="font-semibold text-midnight">By {author.name}</p>
                  <p className="text-slate tabular-nums">
                    <time dateTime={p.published}>{longDate(p.published)}</time>
                    {p.updated !== p.published && (
                      <>
                        {" "}· Updated <time dateTime={p.updated}>{longDate(p.updated)}</time>
                      </>
                    )}{" "}
                    · {minutes} min read
                  </p>
                </div>
              </div>
              <ShareLinks compact url={abs(path)} title={p.title} />
            </div>
          </div>
          <div className={`${container} relative pb-10 sm:pb-12`}>
            <div className="relative mx-auto aspect-[16/9] max-w-5xl overflow-hidden rounded-2xl border border-border bg-ice">
              <Image
                src={p.cover.src}
                alt={p.cover.alt}
                fill
                preload={!p.bulletin}
                placeholder="blur"
                sizes="(min-width: 1088px) 1024px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </header>

        <div className="bg-cloud">
          <div className={`${docContainer} grid gap-12 py-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_13.5rem] lg:gap-14`}>
            <div className="min-w-0">
              {!p.bulletin && !shortFirst && (
                <div id="short-answer" className="rounded-2xl border border-blue/15 bg-ice p-5 sm:p-7">
                  <p className="flex items-center gap-2 text-small font-semibold text-blue">
                    <Zap aria-hidden className="size-4" />
                    The short answer
                  </p>
                  <p className="mt-2 text-lead text-midnight">{p.answer}</p>
                </div>
              )}

              {!form && (
                <TrackCard
                  id="track-receipt"
                  title={workPermit ? "Track my pending I-765 for free" : FILED_TITLE}
                  text={workPermit ? "Check your I-765 receipt number here. Save it in a free account to follow your status and see the official processing time." : filedText(p.topic)}
                  stacked={false}
                  note={
                    workPermit && (
                      <div className="text-small text-slate">
                        {p.slug === "opt-premium-processing-2026" && PAID_PLANS_LIVE && (
                          <p>Our optional {premiumCasePrice} Case Pass tracks one premium-processing I-765 until a decision, up to {PREMIUM_CASE.months} months. It does not pay a USCIS fee or speed up your application.</p>
                        )}
                        <div className="flex flex-wrap gap-x-4">
                          {p.slug !== "ead-status-check" && <Link href="/blog/ead-status-check" className={textLink}>Check EAD status</Link>}
                          {p.slug !== "opt-premium-processing-2026" && <Link href="/blog/opt-premium-processing-2026" className={textLink}>OPT premium processing</Link>}
                          {p.slug !== "stem-opt-pending-180-days" && <Link href="/blog/stem-opt-pending-180-days" className={textLink}>STEM OPT pending after 180 days</Link>}
                        </div>
                      </div>
                    )
                  }
                  className="mt-6 scroll-mt-28"
                />
              )}

              <div className="mt-6 rounded-2xl border border-border bg-white p-5 sm:p-7">
                <h2 className="flex items-center gap-3 text-title text-midnight">
                  <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-ice text-blue">
                    <ListChecks className="size-5" />
                  </span>
                  Key takeaways
                </h2>
                <ul className="mt-4 space-y-3">
                  {p.takeaways.map((t) => (
                    <li key={t} className="flex gap-3 text-body text-slate">
                      <CheckCircle2 aria-hidden className="mt-0.5 size-5 shrink-0 text-teal" />
                      <span>
                        <RichText text={t} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* A Visa Bulletin reader comes back each month for the dates, so that post offers the email. */}

              {/* Phones and tablets: the contents list folds away above the sections it lists. */}
              <details className="group mt-6 rounded-xl border border-border bg-white lg:hidden">
                <summary className={`flex min-h-12 cursor-pointer list-none items-center justify-between px-4 text-body font-semibold text-midnight ${focusRing}`}>
                  On this page
                  <ChevronDown aria-hidden className="size-4 text-slate transition-transform duration-200 group-open:rotate-180" />
                </summary>
                <ol className="border-t border-border px-4 py-2">
                  {toc.map((t) => (
                    <li key={t.id}>
                      <a href={`#${t.id}`} className={`flex min-h-11 items-center rounded text-small text-slate hover:text-blue ${focusRing}`}>
                        {t.heading}
                      </a>
                    </li>
                  ))}
                </ol>
              </details>

              <div className="mt-12 space-y-14">
                {p.sections.map((s) => (
                  <section key={s.id} id={s.id} aria-labelledby={`${s.id}-title`} className="jump-target scroll-mt-28">
                    <h2 id={`${s.id}-title`} className="text-h3 text-midnight">
                      {s.heading}
                    </h2>
                    <div className="mt-5">
                      <BlogBlocks blocks={s.blocks} />
                    </div>
                  </section>
                ))}
              </div>

              {p.fill && <FillCard form={p.fill} />}

              <TrackCard
                id={TRACK_ID}
                title={prompt.question}
                text={prompt.text}
                stacked={false}
                note={
                  PLAN_LINE && (
                    <>
                      <p className="text-small text-slate">{PLAN_LINE}</p>
                      <Link href="/alerts" className={`mt-1 ${textLink}`}>
                        See what a plan adds
                        <ArrowRight aria-hidden className="size-4" />
                      </Link>
                    </>
                  )
                }
                className="reveal mt-14 scroll-mt-28"
              />

              <section aria-labelledby="faq-title" className="mt-14">
                <h2 id="faq-title" className="flex items-center gap-3 text-h3 text-midnight">
                  <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ice text-blue">
                    <CircleHelp className="size-5" />
                  </span>
                  Frequently asked questions
                </h2>
                <div className="mt-5 divide-y divide-border rounded-2xl border border-border bg-white">
                  {p.faq.map((f) => (
                    <details key={f.q} className="group">
                      <summary
                        className={`flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-body font-semibold text-midnight ${focusRing}`}
                      >
                        {f.q}
                        <ChevronDown aria-hidden className="size-4 shrink-0 text-slate transition-transform duration-200 group-open:rotate-180" />
                      </summary>
                      <p className="px-5 pb-5 text-body text-slate">{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>

              <div className="mt-14 rounded-2xl border border-border bg-white p-5 sm:p-7">
                <p className="flex items-center gap-2 text-small font-semibold text-teal">
                  <ShieldCheck aria-hidden className="size-4" />
                  Checked against official sources on {longDate(p.updated)}
                </p>
                <OfficialSources sources={p.sources} className="mt-4" />
              </div>

              <section aria-labelledby="share-title" className="mt-14 rounded-2xl border border-border bg-white p-5 sm:p-7">
                <h2 id="share-title" className="text-title text-midnight">
                  Share this post
                </h2>
                <p className="mt-1 text-body text-slate">Know someone waiting on USCIS? Send it to them.</p>
                <div className="mt-4">
                  <ShareLinks url={abs(path)} title={p.title} />
                </div>
              </section>

              <section aria-labelledby="next-title" className="mt-14">
                <h2 id="next-title" className="flex items-center gap-3 text-h3 text-midnight">
                  <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ice text-blue">
                    <Link2 className="size-5" />
                  </span>
                  Read next on TrackMyUSCIS
                </h2>
                <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                  {p.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className={`flex h-full items-center justify-between gap-4 p-5 ${cardLift}`}>
                        <span className="text-body font-semibold text-midnight transition-colors duration-200 group-hover:text-blue">{l.label}</span>
                        <span aria-hidden className={cardArrow}>
                          <ArrowRight className="size-4 transition-[translate] duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>

              <p className="mt-10 flex items-start gap-2 text-small text-slate">
                <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
                General information, not legal advice. TrackMyUSCIS is independent and not affiliated with USCIS or the U.S.
                government. Rules, dates and fees change, so confirm with the official sources or a licensed immigration attorney
                before you act.
              </p>
            </div>

            <aside className="hidden lg:block">
              <div className="sticky top-28">
                <TableOfContents items={toc} />
                <TrackJump prompt={prompt} />
              </div>
            </aside>
          </div>
        </div>
      </article>

      {more.length > 0 && (
        <section aria-labelledby="more-title" className="border-t border-border bg-white py-16 sm:py-20">
          <div className={container}>
            <div className="flex items-end justify-between gap-4">
              <h2 id="more-title" className="text-h2 text-midnight">
                More from the blog
              </h2>
              <Link href="/blog" className={`hidden min-h-11 items-center gap-1.5 rounded font-semibold text-blue sm:inline-flex ${focusRing}`}>
                All posts
                <ArrowRight aria-hidden className="size-4" />
              </Link>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {more.map((m) => (
                <BlogCard key={m.slug} post={m} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

/** Where the receipt check sits in a post. */
const TRACK_ID = "track-case";

/** Beside the article on desktop: a short prompt that jumps to the receipt check after the sections. */
function TrackJump({ prompt }: { prompt: TrackPrompt }) {
  return (
    <a
      href={`#${TRACK_ID}`}
      className={`group mt-8 block rounded-xl border border-border bg-white p-4 transition-colors duration-200 hover:border-blue/50 ${focusRing}`}
    >
      <span className="block text-small font-semibold text-midnight">{prompt.question}</span>
      <span className="mt-1 block text-small text-slate">Save your receipt number to see when your decision is likely. We check it with USCIS about once a day.</span>
      <span className="mt-3 inline-flex items-center gap-1 text-small font-semibold text-blue">
        Track your case
        <ArrowDown aria-hidden className="size-4 transition-[translate] duration-200 group-hover:translate-y-0.5 motion-reduce:transition-none" />
      </span>
    </a>
  );
}

/** For a post about filing a form our form fill does: fill it in here. */
const FILL = {
  "i-765": {
    title: "Filing Form I-765?",
    text: "For OPT, STEM OPT, H-4 or a pending green card. Answer plain questions and download the official form filled in. Free.",
    href: PUBLIC_TOOLS.formFill.path,
    label: "Fill in Form I-765",
  },
  "i-983": {
    title: "Need your Form I-983?",
    text: "Answer plain questions, invite your employer for their part and download the official training plan filled in. Free.",
    href: PUBLIC_TOOLS.i983Fill.path,
    label: "Fill in Form I-983",
  },
} as const;

function FillCard({ form }: { form: keyof typeof FILL }) {
  const f = FILL[form];
  return (
    <section aria-labelledby="fill-title" className={`${card} reveal mt-14 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7`}>
      <div className="flex items-start gap-4">
        <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-ice text-blue">
          <FilePen className="size-5" />
        </span>
        <div>
          <h2 id="fill-title" className="text-title text-midnight">
            {f.title}
          </h2>
          <p className="mt-1 text-small text-slate">{f.text}</p>
        </div>
      </div>
      <Link href={f.href} className={`${btnSecondary} shrink-0`}>
        {f.label}
      </Link>
    </section>
  );
}
