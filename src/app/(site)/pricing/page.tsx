import Link from "next/link";
import { Check } from "lucide-react";
import { PageIntro } from "@/components/ui/PageIntro";
import { btnPrimary, card, readContainer, section } from "@/lib/ui";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, pageMetadata, webPageSchema } from "@/lib/seo";
import { PricingPlans } from "@/components/PricingPlans";
import { PAID_PLANS_LIVE, REFUND_DAYS, planPrice } from "@/lib/billing/plans";
import { paidPlansShown } from "@/lib/billing/stripe";

export const metadata = pageMetadata(
  PAID_PLANS_LIVE
    ? {
        title: "USCIS Case Tracker Pricing | Case Pass & Monthly Alerts",
        description: `Tracking your USCIS case is free. A plan adds decision estimates from real cases, email alerts and late-case steps: ${planPrice("pass")} once per case, or ${planPrice("monthly")} a month.`,
        path: "/pricing",
      }
    : {
        title: "Pricing: Free USCIS Case Tracker",
        description: "TrackMyUSCIS is free: track your case status in a free account, check receipt numbers and read case status meanings and processing times. No card needed.",
        path: "/pricing",
      },
);

const FREE = [
  "Save your cases in a free account and see each one's USCIS status, checked about once a day",
  "USCIS's estimate for each saved case: when it usually decides cases like yours, and whether yours is past that",
  "Check and decode receipt numbers, no account needed",
  "Plain-language case status meanings",
  "Official processing times for every office",
  "Answers to common USCIS questions",
  "Where to find free and low-cost legal help",
];

export default function PricingPage() {
  const paid = paidPlansShown();
  const summary = paid ? "Tracking your case is free. A plan shows when a decision is likely, from real cases like yours, and adds email alerts and steps for a late case, for a small one-time or monthly payment." : "TrackMyUSCIS is free.";
  return (
    <>
      <JsonLd data={[webPageSchema({ name: "Pricing", description: summary, path: "/pricing" }), breadcrumbSchema([{ name: "Pricing", path: "/pricing" }])]} />
      <PageIntro title="Pricing" description={paid ? "Track your status for free. Plans add email alerts and, when matching data is available, a decision estimate. Choose a one-time pass or pay monthly." : "Everything on TrackMyUSCIS is free."} width={readContainer} />
      <section className={section}>
        <div className={readContainer}>
          {paid && (
            <a className="mb-3 inline-flex min-h-11 items-center text-small font-semibold text-blue underline sm:hidden" href="#plans">
              Compare passes and monthly pricing
            </a>
          )}
          <div className={`${card} grid overflow-hidden sm:grid-cols-[1fr_1.4fr]`}>
            <div className="flex flex-col p-5 sm:p-6">
              <h2 className="text-title text-midnight">Free</h2>
              <p className="mt-3 text-h1 text-midnight tabular-nums">$0</p>
              <p className="mt-2 text-body text-slate">No card needed. An account is only for saving your cases.</p>
              <Link href="/#track" className={`mt-8 sm:mt-auto ${btnPrimary}`}>
                Track Case
              </Link>
            </div>
            <div className="border-t border-border bg-cloud p-6 sm:border-t-0 sm:border-l sm:p-6">
              <h3 className="text-small font-semibold text-midnight">What you get</h3>
              <ul className="mt-4 space-y-3">
                {FREE.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-body text-midnight">
                    <Check aria-hidden className="mt-1 size-4 shrink-0 text-teal" strokeWidth={2.5} />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {paid ? (
            <>
              <h2 id="plans" className="mt-12 scroll-mt-20 text-center text-h2 text-midnight">A plan for your case</h2>
              <p className="mx-auto mt-3 max-w-xl text-center text-lead text-slate">
                Know when to expect a decision. Where we have enough real cases like yours, we show when they were decided and our predicted date for yours.
              </p>
              <div className="mt-8">
                <PricingPlans />
              </div>
              <p className="mt-8 text-small text-slate">
                Estimates from real cases are shown only for kinds of case where we have enough of them.{" "}
                <Link href="/estimates" className="font-medium text-blue underline underline-offset-2">
                  How our estimates work
                </Link>
                .
              </p>
              <p className="mt-3 text-small text-slate">
                A pass is refunded in full if you ask within {REFUND_DAYS} days of paying. Monthly can be cancelled at any time. See the{" "}
                <Link href="/refunds" className="font-medium text-blue underline underline-offset-2">
                  Refund Policy
                </Link>
                .
              </p>
            </>
          ) : (
            <p className="mt-6 text-small text-slate">
              If we ever add a paid option, it will be optional and listed here before it starts.
            </p>
          )}
        </div>
      </section>
    </>
  );
}
