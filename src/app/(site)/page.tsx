import Link from "next/link";
import { ArrowRight, ChartColumn, Check, Clock, RefreshCw, ShieldCheck } from "lucide-react";
import { FaqList } from "@/components/FaqList";
import { ShareLinks } from "@/components/ui/ShareLinks";
import { ReceiptForm } from "@/components/ReceiptForm";
import { TrackBand } from "@/components/TrackBand";
import { HowItWorks } from "@/components/home/HowItWorks";
import { HeroDemo } from "@/components/home/HeroDemo";
import { CaseListShot, EmailShot, EstimateShot, LatePlanShot, RealCasesShot } from "@/components/home/ProductShots";
import { ToolGrid } from "@/components/home/ToolGrid";
import { FlowLines } from "@/components/ui/FlowLines";
import { LinkRows } from "@/components/ui/LinkRows";
import { HomeIntro } from "@/components/home/HomeIntro";
import { JsonLd } from "@/components/JsonLd";
import { ANSWERS } from "@/lib/answers";
import { BLOG_POSTS } from "@/lib/blog";
import { FAQ, FORMS } from "@/lib/content";
import { PAID_PLANS_LIVE, PLANS, perDayCents, planPrice } from "@/lib/billing/plans";
import { PlanCalculator } from "@/components/home/PlanCalculator";
import { InView } from "@/components/home/motion";
import { delay } from "@/components/home/delay";
import { faqSchema, pageMetadata, webApplicationSchema, webPageSchema } from "@/lib/seo";
import { card, cardLink, container, display, lead, rowArrow, section, textLink } from "@/lib/ui";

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

/** Why people trust it, in four short facts. Only what is live. */
const FACTS = [
  { icon: RefreshCw, title: "Checked about once a day", text: "Every saved case, with no need to visit USCIS" },
  { icon: Clock, title: "USCIS's own times", text: "Processing times for every office, read monthly" },
  { icon: ChartColumn, title: "Real decided cases", text: "Behind our estimates, where we have enough of them" },
  { icon: ShieldCheck, title: "Independent", text: "Not affiliated with USCIS or the U.S. government" },
];

/** What a Case Pass costs per day over a six-month wait, for the plans heading. */
const passPerDay = `${Math.round(perDayCents("pass", 6))}¢`;

/** One part of the product: words on one side, a picture of it on the other. */
function Feature({
  id,
  title,
  text,
  points,
  shot,
  flip = false,
}: {
  id: string;
  title: string;
  text: string;
  points: string[];
  shot: React.ReactNode;
  flip?: boolean;
}) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
      <InView className={flip ? "lg:order-2" : ""}>
        <h3 id={id} className="mo-rise text-h3 text-midnight">
          {title}
        </h3>
        <p className={`mo-rise mt-3 max-w-xl ${lead}`} style={delay(100)}>
          {text}
        </p>
        <ul className="mt-6 space-y-3">
          {points.map((p, i) => (
            <li key={p} className="mo-rise flex items-start gap-3 text-body text-midnight" style={delay(220 + i * 110)}>
              <span aria-hidden className="mo-pop mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-teal/10 text-teal" style={delay(320 + i * 110)}>
                <Check className="size-3.5" />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </InView>
      <div className={`transition-[translate] duration-500 hover:-translate-y-1 ${flip ? "lg:order-1" : ""}`}>{shot}</div>
    </div>
  );
}

/**
 * The homepage, in ten sections: check a receipt number (with a picture of a saved case), what
 * the site holds, how tracking works, a tour of the signed-in app, free and plan, the free tools,
 * forms, answers and news, questions about us, and the closing receipt check.
 */
export default function Home() {
  return (
    <>
      <JsonLd
        data={[
          webApplicationSchema,
          webPageSchema({
            name: "TrackMyUSCIS: USCIS case tracker",
            description:
              "Track a USCIS case in a free account, see when your decision is likely, understand case statuses and find official processing times.",
            path: "/",
          }),
          faqSchema(FAQ),
        ]}
      />

      {/* 1. Hero: check a receipt number, next to a picture of a saved case */}
      <section id="track" aria-labelledby="hero-title" className="relative isolate scroll-mt-20 overflow-clip bg-cloud lg:scroll-mt-22">
        <FlowLines tone="light" className="absolute inset-0 -z-10 hidden h-full w-full sm:block" />
        <div className={`${container} pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24`}>
          <div className="enter mx-auto max-w-3xl text-center">
            <h1 id="hero-title" className={display}>
              <span className="block">Track your USCIS case.</span>
              <span className="block text-blue">Know when to expect a decision.</span>
            </h1>
            <p className={`mx-auto mt-6 max-w-2xl ${lead}`}>
              Save your receipt number and we check it with USCIS about once a day. See your status, its history and when
              your decision is likely, from USCIS&apos;s own times and real cases like yours.
            </p>
            <div className="mx-auto mt-9 max-w-xl text-left">
              <ReceiptForm />
            </div>
            <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-small text-slate">
              {["Free to track", "No card needed", "Checked about once a day"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <Check aria-hidden className="size-4 text-teal" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="enter enter-delay mx-auto mt-14 max-w-6xl sm:mt-16">
            <HeroDemo />
          </div>
        </div>
      </section>

      {/* 2. Why people trust it */}
      <section aria-label="Why use TrackMyUSCIS" className="border-y border-border bg-white">
        <InView as="ul" className={`${container} grid gap-x-8 gap-y-6 py-10 sm:grid-cols-2 lg:grid-cols-4`}>
          {FACTS.map((f, i) => (
            <li key={f.title} className="mo-rise flex items-start gap-3" style={delay(i * 100)}>
              <span aria-hidden className="mo-pop flex size-10 shrink-0 items-center justify-center rounded-xl bg-ice text-blue" style={delay(150 + i * 100)}>
                <f.icon className="size-5" />
              </span>
              <span>
                <span className="block text-small font-semibold text-midnight">{f.title}</span>
                <span className="mt-0.5 block text-small text-slate">{f.text}</span>
              </span>
            </li>
          ))}
        </InView>
      </section>

      {/* 3. How tracking works */}
      <section id="how-it-works" aria-labelledby="how-title" className={`bg-white ${section}`}>
        <div className={container}>
          <HomeIntro
            id="how-title"
            title="How tracking a USCIS case works"
            description="Three steps from your receipt notice to a likely decision date. Nothing to install."
          />
          <HowItWorks />
        </div>
      </section>

      {/* 4. Inside the app */}
      <section id="inside" aria-labelledby="inside-title" className={`bg-cloud ${section}`}>
        <div className={container}>
          <HomeIntro
            id="inside-title"
            title="Inside your account"
            description="What you see after you save a case. These pictures use made-up cases; your account shows your own."
          />
          <div className="mt-14 space-y-20 sm:space-y-24">
            <Feature
              id="feature-cases"
              title="Every case in one place"
              text="Save each receipt number once: green card, work permit, travel document or citizenship. See every status on one screen, with the date it last changed."
              points={["The full status history of each case", "The steps most cases of that form go through", "A safe place for your immigration documents"]}
              shot={<CaseListShot />}
            />
            <Feature
              id="feature-estimates"
              flip
              title="Know when to expect a decision"
              text={
                PAID_PLANS_LIVE
                  ? "Every case shows USCIS's own estimate, applied to your dates. A plan adds our estimate from real decided cases like yours, for kinds of case where we have enough of them."
                  : "Every case shows USCIS's own estimate, applied to your dates, and whether your case is past it."
              }
              points={[
                "USCIS's posted processing time for your form and office",
                "Whether your case is inside the normal time",
                "The date USCIS lets you ask about a delay",
              ]}
              shot={<EstimateShot />}
            />
            {PAID_PLANS_LIVE && (
              <Feature
                id="feature-real-cases"
                title="See what happened to cases like yours"
                text="The newest decided cases of the same form and kind, how long each one took, and where cases went after the status yours is in now. What happened to others, not a promise about yours."
                points={["Recent decisions with days waited and outcome", "Where cases went after your status, and how soon", "Charts of USCIS's own numbers for your kind of case"]}
                shot={<RealCasesShot />}
              />
            )}
          </div>

          {PAID_PLANS_LIVE && (
            <InView className="mt-20 grid gap-6 sm:mt-24 lg:grid-cols-2">
              <div className={`${card} mo-rise p-5 transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-32px_rgb(16_34_61/0.4)] sm:p-8`}>
                <h3 id="feature-email" className="text-h3 text-midnight">
                  An email the moment it changes
                </h3>
                <p className="mt-2 text-body text-slate">
                  We email you as soon as we see a new status, with USCIS&apos;s own description and a link to your case.
                </p>
                <div className="mt-6">
                  <EmailShot />
                </div>
              </div>
              <div className={`${card} mo-rise p-5 transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-32px_rgb(16_34_61/0.4)] sm:p-8`} style={delay(150)}>
                <h3 id="feature-late" className="text-h3 text-midnight">
                  A plan if your case runs late
                </h3>
                <p className="mt-2 text-body text-slate">
                  Once a case passes USCIS&apos;s normal time, you get the steps that usually help, in order, with letters to copy.
                </p>
                <div className="mt-6">
                  <LatePlanShot />
                </div>
              </div>
            </InView>
          )}
        </div>
      </section>

      {/* 5. Free and plan */}
      {PAID_PLANS_LIVE && (
        <section id="plans" aria-labelledby="plans-title" className={`bg-white ${section}`}>
          <div className={container}>
            <HomeIntro
              id="plans-title"
              title={`Free to track. A plan from about ${passPerDay} a day.`}
              description={`Tracking stays free. Over a six-month wait, a ${PLANS.pass.name} at ${planPrice("pass")} works out to about ${passPerDay} a day. Move the slider to match your case.`}
            />
            <div className="mt-10">
              <PlanCalculator />
            </div>
          </div>
        </section>
      )}

      {/* 6. Free tools */}
      <section id="tools" aria-labelledby="tools-title" className={`bg-cloud ${section}`}>
        <div className={container}>
          <HomeIntro
            id="tools-title"
            title="Free USCIS tools"
            description="Use them without an account. Each one is built from official sources and kept up to date."
          />
          <ToolGrid />
        </div>
      </section>

      {/* 7. Forms */}
      <section id="case-types" aria-labelledby="case-types-title" className={`bg-white ${section}`}>
        <div className={container}>
          <HomeIntro
            id="case-types-title"
            title="Find your form"
            description="Fees, who files, what to send and the steps most cases go through, from receipt notice to decision."
          />
          <ul className="mt-10 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            {FORMS.map((f) => (
              <li key={f.slug}>
                <Link href={`/forms/${f.slug}`} className={`group flex items-center justify-between gap-4 p-5 sm:p-6 ${cardLink}`}>
                  <span className="min-w-0">
                    <span className="block text-title text-midnight transition-colors duration-200 group-hover:text-blue">{f.form}</span>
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

      {/* 8. Answers and the newest posts */}
      <section id="answers" aria-labelledby="answers-title" className={`bg-cloud ${section}`}>
        <div className={`${container} grid gap-12 lg:grid-cols-2 lg:gap-10`}>
          <div>
            <HomeIntro id="answers-title" title="Answers to common USCIS questions" description="Each one is checked against uscis.gov." />
            <div className="mt-8">
              <LinkRows items={TOP_ANSWERS.map((a) => ({ href: `/answers/${a.slug}`, title: a.question }))} />
            </div>
            <Link href="/answers" className={`mt-4 ${textLink}`}>
              See all answers
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          <div>
            <HomeIntro id="latest-title" title="Latest updates" description="New rules, fees and timelines, checked against official sources." />
            <div className="mt-8">
              <LinkRows items={BLOG_POSTS.slice(0, 6).map((p) => ({ href: `/blog/${p.slug}`, title: p.seoTitle ?? p.title }))} />
            </div>
            <Link href="/blog" className={`mt-4 ${textLink}`}>
              See all posts
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 9. About us, in the questions people ask */}
      <section id="faq" aria-labelledby="faq-title" className={`scroll-mt-20 bg-white lg:scroll-mt-22 ${section}`}>
        <div className={`${container} grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20`}>
          <HomeIntro id="faq-title" title="About TrackMyUSCIS" />
          <FaqList />
        </div>
      </section>

      {/* 10. Closing receipt check */}
      <section aria-label="Track your case" className={`bg-white pb-16 sm:pb-20`}>
        <div className={container}>
          <TrackBand />
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <p className="text-small text-slate">Share the free tracker. Only the homepage link is shared.</p>
            <ShareLinks compact url="https://trackmyuscis.com/" title="Track a USCIS case for free" />
          </div>
        </div>
      </section>
    </>
  );
}
