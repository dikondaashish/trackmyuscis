import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Award, Check, Languages, MapPin, MessageSquareText, Phone, ShieldCheck } from "lucide-react";
import { guideSectionTitle } from "@/components/app/Guide";
import {
  LawyerPhoto,
  ModeIcon,
  RatingLine,
  Stars,
  allLanguages,
  areaLabel,
  consultationAmount,
  licenseSentence,
  mapsUrl,
  modeLabel,
  telHref,
  WEBSITE_REL,
} from "@/components/lawyers/LawyerBits";
import { ReviewForm } from "@/app/(site)/lawyers/[slug]/ReviewForm";
import { COMPANY } from "@/lib/company";
import { getListing, lawyerReviews, listedLawyers } from "@/lib/directory-listings";
import { initials } from "@/lib/lawyer-photo";
import { longDate, pageMetadata } from "@/lib/seo";
import { appBtnPrimary, appBtnSecondary, appCard, appLink, appPage, appPanel, appTitle, focusRing } from "@/lib/ui";

/** Every listed lawyer is prerendered; anything else is a real 404. */
export const instant = false;

/** With Cache Components a dynamic route needs at least one param; before anyone is listed, a placeholder that 404s. */
const NONE = "no-lawyers-listed-yet";

export async function generateStaticParams() {
  const listings = await listedLawyers();
  return listings.length > 0 ? listings.map((l) => ({ slug: l.slug })) : [{ slug: NONE }];
}

// The public /lawyers/<slug> page is the indexed one.
export async function generateMetadata({ params }: PageProps<"/dashboard/lawyers/[slug]">): Promise<Metadata> {
  const l = await getListing((await params).slug);
  return l ? pageMetadata({ title: l.fullName, description: `${l.fullName}, ${l.firmName}`, path: `/lawyers/${l.slug}`, noindex: true }) : {};
}

const BASE = "/dashboard/lawyers";

/** One labelled fact: label on the left from 640px, text on the right. */
function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 px-4 py-3 sm:grid-cols-[8rem_1fr] sm:gap-4 sm:px-5">
      <dt className="text-small font-medium text-slate">{label}</dt>
      <dd className="text-small text-midnight">{children}</dd>
    </div>
  );
}

/** A lawyer's profile inside the dashboard: the same facts as the public profile, in the app's compact sizes. */
export default async function DashboardLawyerPage({ params }: PageProps<"/dashboard/lawyers/[slug]">) {
  const { slug } = await params;
  const l = await getListing(slug);
  if (!l) notFound();
  const reviews = await lawyerReviews(slug);
  const amount = consultationAmount(l);
  const areas = l.practiceAreas.map(areaLabel).filter(Boolean) as string[];
  const langs = allLanguages(l.languages);
  const what = l.role === "attorney" ? "Immigration attorney" : "DOJ-accredited representative";
  const total = reviews.length || 1;

  return (
    <div className={appPage}>
      <div className="max-w-3xl">
        <Link
          href={BASE}
          className={`-ml-1 mb-3 inline-flex min-h-8 items-center gap-1 rounded px-1 text-small font-medium text-slate hover:text-midnight ${focusRing}`}
        >
          <ArrowLeft aria-hidden className="size-3.5" />
          Find a lawyer
        </Link>

        <div className="enter flex items-center gap-4">
          <LawyerPhoto l={l} size="md" priority />
          <div className="min-w-0">
            <h1 className={appTitle}>{l.fullName}</h1>
            <p className="text-small text-slate">
              {what} at <span className="font-medium text-midnight">{l.firmName}</span>
            </p>
          </div>
        </div>

        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-small text-midnight">
          <li className="flex items-center gap-1.5 font-semibold text-teal">
            <ShieldCheck aria-hidden className="size-4" strokeWidth={2.25} />
            {l.role === "attorney" ? "License checked" : "Accreditation checked"}
          </li>
          <li className="flex items-center gap-1.5">
            <MapPin aria-hidden className="size-4 text-slate" />
            {l.officeCity}, {l.officeState}
          </li>
          {l.licensedSince && (
            <li className="flex items-center gap-1.5">
              <Award aria-hidden className="size-4 text-slate" />
              {l.role === "attorney" ? "Licensed" : "Accredited"} since {l.licensedSince}
            </li>
          )}
          {langs.length > 0 && (
            <li className="flex items-center gap-1.5">
              <Languages aria-hidden className="size-4 text-slate" />
              {langs.join(", ")}
            </li>
          )}
        </ul>
        {l.rating && (
          <a href="#reviews" className={`mt-1 inline-flex min-h-8 items-center rounded ${focusRing}`}>
            <RatingLine rating={l.rating} />
          </a>
        )}

        <div className="mt-6 flex flex-col gap-8">
          <section aria-label={`Contact ${l.fullName}`} className={`${appCard} overflow-hidden`}>
            <div className="grid gap-5 p-4 sm:grid-cols-2 sm:p-5">
              <div>
                <p className="text-small text-slate">First consultation</p>
                <p className={`mt-0.5 ${amount ? "text-h3" : "text-small font-semibold"} text-midnight tabular-nums`}>{amount ?? "Ask the office"}</p>
                {l.consultationModes.length > 0 && (
                  <ul className="mt-3 grid gap-1.5" aria-label="Ways to meet">
                    {l.consultationModes.map((m) => (
                      <li key={m} className="flex items-center gap-2 text-small text-midnight">
                        <ModeIcon mode={m} className="size-4 text-blue" />
                        {modeLabel(m)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-small font-medium text-midnight">
                  <MapPin aria-hidden className="size-4 text-slate" />
                  Office
                </p>
                <address className="mt-0.5 pl-5.5 text-small text-slate not-italic">
                  {l.officeStreet && (
                    <>
                      {l.officeStreet}
                      <br />
                    </>
                  )}
                  {l.officeCity}, {l.officeState}
                  {l.officeZip ? ` ${l.officeZip}` : ""}
                </address>
                <a href={mapsUrl(l)} target="_blank" rel="noopener noreferrer" className={`ml-5.5 ${appLink}`}>
                  Get directions
                  <ArrowUpRight aria-hidden className="size-3.5" />
                  <span className="sr-only">(opens Google Maps in a new tab)</span>
                </a>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 border-t border-border p-4 sm:px-5">
              <a href={telHref(l.phone)} className={`${appBtnPrimary} tabular-nums`}>
                <Phone aria-hidden className="size-3.5" />
                Call {l.phone}
              </a>
              {l.website && (
                <a href={l.website} target="_blank" rel={WEBSITE_REL} className={appBtnSecondary}>
                  Visit website
                  <ArrowUpRight aria-hidden className="size-3.5" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
            </div>
            <div className="flex gap-2.5 border-t border-border bg-teal/5 p-4 sm:px-5">
              <ShieldCheck aria-hidden className="mt-0.5 size-4 shrink-0 text-teal" />
              <p className="text-small text-midnight">
                <span className="font-semibold">{l.role === "attorney" ? "License checked." : "Accreditation checked."}</span> {licenseSentence(l)}
              </p>
            </div>
          </section>

          <section aria-labelledby="about">
            <h2 id="about" className={guideSectionTitle}>
              About {l.fullName}
            </h2>
            <div className={`mt-2.5 space-y-3 ${appPanel}`}>
              {l.bio.split(/\n{2,}/).map((p) => (
                <p key={p} className="text-small whitespace-pre-line text-midnight">
                  {p}
                </p>
              ))}
            </div>
          </section>

          {areas.length > 0 && (
            <section aria-labelledby="cases">
              <h2 id="cases" className={guideSectionTitle}>
                Cases {l.role === "attorney" ? "they take" : "they help with"}
              </h2>
              <ul className={`mt-2.5 grid gap-x-6 gap-y-2 sm:grid-cols-2 ${appPanel}`}>
                {areas.map((a) => (
                  <li key={a} className="flex items-start gap-2 text-small text-midnight">
                    <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-teal" strokeWidth={2.5} />
                    {a}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="background">
            <h2 id="background" className={guideSectionTitle}>
              Background
            </h2>
            <dl className={`mt-2.5 divide-y divide-border ${appCard}`}>
              <Fact label={l.role === "attorney" ? "License" : "Accreditation"}>{licenseSentence(l)}</Fact>
              {l.career.length > 0 && (
                <Fact label="Experience">
                  <ul className="space-y-1">
                    {l.career.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </Fact>
              )}
              {l.education.length > 0 && (
                <Fact label="Education">
                  <ul className="space-y-1">
                    {l.education.map((e) => (
                      <li key={e}>{e}</li>
                    ))}
                  </ul>
                </Fact>
              )}
              {langs.length > 0 && <Fact label="Languages">{langs.join(", ")}</Fact>}
            </dl>
          </section>

          <section aria-labelledby="reviews">
            <h2 id="reviews" className={`jump-target scroll-mt-20 ${guideSectionTitle}`}>
              Reviews
            </h2>
            {l.rating ? (
              <div className={`mt-2.5 grid gap-4 sm:grid-cols-[8rem_1fr] sm:items-center ${appPanel}`}>
                <div>
                  <p className="text-h3 text-midnight tabular-nums">{l.rating.average.toFixed(1)}</p>
                  <Stars value={Math.round(l.rating.average)} />
                  <p className="mt-0.5 text-small text-slate">
                    {l.rating.count} {l.rating.count === 1 ? "review" : "reviews"}
                  </p>
                </div>
                <ul className="grid gap-1.5" aria-label="How people rated">
                  {[5, 4, 3, 2, 1].map((n) => {
                    const count = reviews.filter((r) => r.rating === n).length;
                    return (
                      <li key={n} className="grid grid-cols-[3.5rem_1fr_2rem] items-center gap-3 text-small text-slate">
                        <span>
                          {n} {n === 1 ? "star" : "stars"}
                        </span>
                        <span aria-hidden className="h-1.5 overflow-hidden rounded-full bg-border">
                          <span className="grow-x block h-full origin-left rounded-full bg-blue" style={{ width: `${(count / total) * 100}%` }} />
                        </span>
                        <span className="text-right tabular-nums">
                          {count}
                          <span className="sr-only"> {count === 1 ? "review" : "reviews"}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : (
              <div className={`mt-2.5 flex items-start gap-3 ${appPanel}`}>
                <MessageSquareText aria-hidden className="mt-0.5 size-4 shrink-0 text-blue" />
                <div>
                  <p className="text-small font-semibold text-midnight">No reviews yet</p>
                  <p className="text-small text-slate">Worked with {l.fullName}? Your review helps the next person decide.</p>
                </div>
              </div>
            )}
            {reviews.length > 0 && (
              <ul className={`mt-3 divide-y divide-border ${appCard}`}>
                {reviews.map((r) => (
                  <li key={`${r.reviewerName}|${r.date}|${r.body.slice(0, 20)}`} className="px-4 py-4 sm:px-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Stars value={r.rating} />
                      <time dateTime={r.date} className="text-small text-slate">
                        {longDate(r.date)}
                      </time>
                    </div>
                    <p className="mt-2 text-small whitespace-pre-line text-midnight">{r.body}</p>
                    <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-small">
                      <span aria-hidden className="flex size-6 items-center justify-center rounded-full bg-ice text-caption font-semibold text-blue">
                        {initials(r.reviewerName)}
                      </span>
                      <span className="font-medium text-midnight">{r.reviewerName}</span>
                      <span className="text-slate">· {r.relationship === "client" ? "Hired this lawyer" : "Had a consultation"}</span>
                    </p>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4">
              <ReviewForm slug={l.slug} lawyerName={l.fullName} compact />
            </div>
          </section>

          <p className="border-t border-border pt-5 text-small text-slate">
            This profile was written by {l.fullName} and may be attorney advertising. Being listed is not a recommendation by TrackMyUSCIS:
            ask about fees in writing and check the license yourself. To report this profile, email{" "}
            <a href={`mailto:${COMPANY.email.support}`} className={`rounded font-medium text-blue underline-offset-2 hover:underline ${focusRing}`}>
              {COMPANY.email.support}
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
