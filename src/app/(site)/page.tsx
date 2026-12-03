import Link from "next/link";
import { ArrowRight, Info } from "lucide-react";
import { CasePreview } from "@/components/CasePreview";
import { FaqList } from "@/components/FaqList";
import { HeroTracker } from "@/components/HeroTracker";
import { FlowLines } from "@/components/ui/FlowLines";
import { LinkRows } from "@/components/ui/LinkRows";
import { SectionIntro } from "@/components/ui/SectionIntro";
import { RichText } from "@/components/ui/RichText";
import { ANSWERS } from "@/lib/answers";
import { BLOG_POSTS } from "@/lib/blog";
import { FAQ, FORMS } from "@/lib/content";
import { JsonLd } from "@/components/JsonLd";
import { PAID_PLANS_LIVE } from "@/lib/billing/plans";
import { faqSchema, longDate, pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { cardLink, container, display, lead, rowArrow, section, textLink } from "@/lib/ui";
import { CIVICS_CHECKED, poolFor, rulesFor } from "@/lib/civics";
import { BREAK_TRIP_DAYS, EARLY_DAYS, PATHS } from "@/lib/naturalization";
import { OPT_RULES } from "@/lib/opt-dates";
import { cutoffAt, cutoffText, getLine, lineName, monthName, VB_FIRST, VB_LATEST } from "@/lib/visa-bulletin";

export const metadata = pageMetadata({
  title: "TrackMyUSCIS: USCIS Case Tracker and Decision Estimates",
  description:
    "Track your USCIS case in a free account and see when your decision is likely, from USCIS's processing times and real decided cases like yours.",
  path: "/",
  absoluteTitle: true,
});

/** The questions people search most; each links to a full answer page. */
const TOP_ANSWERS = [
  "how-to-check-uscis-case-status",
  "what-is-a-uscis-receipt-number",
  "how-long-does-uscis-take",
  "why-has-my-uscis-case-status-not-changed",
  "what-is-a-request-for-evidence",
  "uscis-case-approved-what-next",
].map((slug) => ANSWERS.find((a) => a.slug === slug)!);

/** The Visa Bulletin lines people look up most; each links to its own history page. */
const TOP_LINES = ["eb2-india", "eb3-india", "eb2-china", "eb2-rest-of-world", "eb3-rest-of-world", "f2a-rest-of-world"].map(
  (slug) => getLine(slug)!,
);

/** The OPT date calculator's main parts: the calculator, the filing window, unemployment and STEM OPT. */
const OPT_ROWS = [
  {
    href: "/opt-date-calculator#calculator",
    title: "Find your OPT dates",
    note: "Enter the program end date on your I‑20",
  },
  {
    href: "/opt-date-calculator#deadlines",
    title: "When to apply for OPT",
    note: `${OPT_RULES.fileBefore} days before to ${OPT_RULES.fileAfter} days after your program end date`,
  },
  {
    href: "/opt-date-calculator#deadlines",
    title: "Days without a job",
    note: `${OPT_RULES.unemployment} on OPT, ${OPT_RULES.stemUnemployment} in all with STEM OPT`,
  },
  {
    href: "/opt-date-calculator#stem",
    title: "STEM OPT extension",
    note: `${OPT_RULES.stemMonths} more months; apply up to ${OPT_RULES.stemFileBefore} days before OPT ends`,
  },
];

/** The citizenship date calculator's main parts: the calculator, each path's rule, and trips. */
const APPLY_ROWS = [
  {
    href: "/citizenship-date-calculator#calculator",
    title: "Find your first day to file",
    note: "Enter your green card date and your trips abroad",
  },
  {
    href: "/citizenship-date-calculator#requirements",
    title: `${PATHS["5"].years} years as a permanent resident`,
    note: `File ${EARLY_DAYS} days early, with ${PATHS["5"].days} days in the U.S.`,
  },
  {
    href: "/citizenship-date-calculator#requirements",
    title: `${PATHS["3"].years} years, married to a U.S. citizen`,
    note: `File ${EARLY_DAYS} days early, with ${PATHS["3"].days} days in the U.S.`,
  },
  {
    href: "/citizenship-date-calculator#trips",
    title: "Long trips abroad",
    note: `Over 6 months raises questions; ${BREAK_TRIP_DAYS} days or more breaks residence`,
  },
];

/** The citizenship test page's main parts, each with the fact that matters most. */
const civicsRules = rulesFor("2025");
const seniorRules = rulesFor("2025", true);
const CIVICS_ROWS = [
  {
    href: "/citizenship-test#practice",
    title: "Take a practice civics test",
    note: `${civicsRules.asked} questions, ${civicsRules.pass} right to pass, like the real interview`,
  },
  {
    href: "/citizenship-test#questions",
    title: `All ${poolFor("2025").length} civics questions and answers`,
    note: `Current officials checked ${longDate(CIVICS_CHECKED)}`,
  },
  { href: "/citizenship-test#english", title: "Reading and writing test words", note: "USCIS's own vocabulary lists" },
  {
    href: "/citizenship-test#how",
    title: "65 or older with 20 years as a resident",
    note: `Study only ${seniorRules.pool} questions`,
  },
];

/**
 * Ten sections, one job each: check a receipt number, see what a saved case shows, pick your
 * form, plan OPT dates, check a green card priority date, find when you can apply for citizenship, practice the
 * citizenship test, read the answer to your
 * question, the few things people ask about us, then the newest posts. Everything else is one click
 * away in the header.
 */
export default function Home() {
  return (
    <>
      <JsonLd
        data={[
          webApplicationSchema,
          webPageSchema({ name: "TrackMyUSCIS: USCIS case tracker", description: "Track a USCIS case in a free account, see when your decision is likely, understand case statuses and find official processing times.", path: "/" }),
          faqSchema(FAQ),
        ]}
      />
      {/* 1. Hero: one job, check a receipt number */}
      <section id="track" aria-labelledby="hero-title" className="relative isolate scroll-mt-20 overflow-hidden bg-cloud lg:scroll-mt-22">
        <FlowLines tone="light" className="absolute inset-0 -z-10 hidden h-full w-full sm:block" />
        <div
          className={`${container} grid items-center gap-10 pt-10 pb-14 sm:pt-14 lg:grid-cols-2 lg:gap-12 lg:pt-16 lg:pb-20`}
        >
          <HeroTracker
            intro={
              <>
                <h1 id="hero-title" className={display}>
                  <span className="block">Track your USCIS case.</span>
                  <span className="block text-blue">Know when to expect a decision.</span>
                </h1>
                <p className={`mt-6 max-w-xl ${lead}`}>
                  Enter your receipt number to confirm it and see which USCIS office has your case. Save it to follow its
                  status and see when your decision is likely, from USCIS&apos;s own times and real cases like yours.
                </p>
              </>
            }
            note={
              <p className="mt-6 flex max-w-xl items-start gap-2 text-small text-slate">
                <Info aria-hidden className="mt-0.5 size-4 shrink-0" />
                <span>
                  <RichText
                    text="This check runs in your browser and doesn't show your status. To see it, [create a free account](/sign-up): we check each saved case with USCIS about once a day."
                  />
                </span>
              </p>
            }
          />
        </div>
      </section>

      {/* 2. What a saved case shows: one example case */}
      <section id="case-page" aria-labelledby="case-page-title" className={`bg-white ${section}`}>
        <div className={`${container} grid items-start gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20`}>
          <div>
            <SectionIntro
              id="case-page-title"
              title="Know when your decision is likely"
              description={
                PAID_PLANS_LIVE
                  ? "A free account shows each case's status and USCIS's own estimate. A plan adds our estimate from real decided cases like yours, an email when the status changes and steps for a late case."
                  : "A free account shows each case's status, its history and when USCIS usually decides cases like it."
              }
            />
            <Link href="/alerts" className={`mt-6 ${textLink}`}>
              How alerts and estimates work
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          <CasePreview />
        </div>
      </section>

      {/* 3. Forms: one small card each */}
      <section id="case-types" aria-labelledby="case-types-title" className={`bg-cloud ${section}`}>
        <div className={container}>
          <SectionIntro
            id="case-types-title"
            title="Find your form"
            description="See the steps most cases go through, from receipt notice to decision."
          />
          <ul className="mt-10 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {FORMS.map((f) => (
              <li key={f.slug}>
                <Link href={`/forms/${f.slug}`} className={`group flex items-center justify-between gap-4 p-5 sm:p-6 ${cardLink}`}>
                  <span className="min-w-0">
                    <span className="block text-title text-midnight transition-colors duration-200 group-hover:text-blue">
                      {f.form}
                    </span>
                    <span className="mt-0.5 block text-body text-slate">{f.label}</span>
                  </span>
                  <ArrowRight aria-hidden className={rowArrow} />
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/status-explained" className={`mt-6 ${textLink}`}>
            What each case status means
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </section>

      {/* 4. Students: OPT and STEM OPT dates */}
      <section id="opt" aria-labelledby="opt-title" className={`bg-white ${section}`}>
        <div className={`${container} grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20`}>
          <div>
            <SectionIntro
              id="opt-title"
              title="When can you apply for OPT?"
              description="Find your filing window, your OPT start and end dates and every STEM OPT deadline from your program end date."
            />
            <Link href="/opt-date-calculator" className={`mt-6 ${textLink}`}>
              Open the OPT date calculator
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          <LinkRows items={OPT_ROWS} />
        </div>
      </section>

      {/* 5. Green card waits: this month's Visa Bulletin cut-offs */}
      <section id="priority-date" aria-labelledby="priority-date-title" className={`bg-cloud ${section}`}>
        <div className={`${container} grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20`}>
          <div>
            <SectionIntro
              id="priority-date-title"
              title="Check your priority date"
              description={`See whether your date is current in the ${monthName(VB_LATEST)} Visa Bulletin, and in every bulletin since ${monthName(VB_FIRST)}.`}
            />
            <Link href="/visa-bulletin" className={`mt-6 ${textLink}`}>
              Open the priority date checker
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          <LinkRows
            items={TOP_LINES.map((l) => ({
              href: `/visa-bulletin/${l.slug}`,
              title: lineName(l.category, l.country),
              note: `Final action date: ${cutoffText(cutoffAt("final", l.category.id, l.country.id))}`,
            }))}
          />
        </div>
      </section>

      {/* 6. Citizenship: the first day you can file Form N-400 */}
      <section id="apply" aria-labelledby="apply-title" className={`bg-white ${section}`}>
        <div className={`${container} grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20`}>
          <div>
            <SectionIntro
              id="apply-title"
              title="When can you apply for citizenship?"
              description="Find the first day you can send Form N‑400, with your trips abroad counted the way USCIS counts them."
            />
            <Link href="/citizenship-date-calculator" className={`mt-6 ${textLink}`}>
              Open the citizenship date calculator
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          <LinkRows items={APPLY_ROWS} />
        </div>
      </section>

      {/* 7. Citizenship: practice the civics test */}
      <section id="citizenship" aria-labelledby="citizenship-title" className={`bg-cloud ${section}`}>
        <div className={`${container} grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20`}>
          <div>
            <SectionIntro
              id="citizenship-title"
              title="Practice the citizenship test"
              description="Study the civics questions USCIS asks at the naturalization interview, with answers that change after elections kept up to date."
            />
            <Link href="/citizenship-test" className={`mt-6 ${textLink}`}>
              Open citizenship test practice
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          <LinkRows items={CIVICS_ROWS} />
        </div>
      </section>

      {/* 8. The questions people search for */}
      <section id="answers" aria-labelledby="answers-title" className={`bg-white ${section}`}>
        <div className={`${container} grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20`}>
          <div>
            <SectionIntro
              id="answers-title"
              title="Answers to common USCIS questions"
              description="Each one is checked against uscis.gov and links to the official source."
            />
            <Link href="/answers" className={`mt-6 ${textLink}`}>
              See all answers
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          <LinkRows items={TOP_ANSWERS.map((a) => ({ href: `/answers/${a.slug}`, title: a.question }))} />
        </div>
      </section>

      {/* 9. About us, in the questions people ask */}
      <section id="faq" aria-labelledby="faq-title" className={`scroll-mt-20 lg:scroll-mt-22 bg-cloud ${section}`}>
        <div className={`${container} grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20`}>
          <SectionIntro id="faq-title" title="About TrackMyUSCIS" />
          <FaqList />
        </div>
      </section>

      {/* 10. The newest posts */}
      <section id="latest" aria-labelledby="latest-title" className={`bg-white ${section}`}>
        <div className={`${container} grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20`}>
          <div>
            <SectionIntro
              id="latest-title"
              title="Latest updates"
              description="New rules, fees and timelines, each checked against official sources."
            />
            <Link href="/blog" className={`mt-6 ${textLink}`}>
              See all posts
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          <LinkRows items={BLOG_POSTS.slice(0, 5).map((p) => ({ href: `/blog/${p.slug}`, title: p.seoTitle ?? p.title }))} />
        </div>
      </section>
    </>
  );
}
