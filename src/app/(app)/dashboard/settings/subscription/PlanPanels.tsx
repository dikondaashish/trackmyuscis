import Link from "next/link";
import { Check } from "lucide-react";
import { MAX_CASES, caseTitle, shortDate } from "@/lib/cases";
import { FAMILY_UPGRADE, PLANS, REFUND_DAYS, planPrice, upgradePrice } from "@/lib/billing/plans";
import { covers, type AlertPlanRow } from "@/lib/billing/entitlement";
import { appLink, appPanel, appSectionTitle, focusRing } from "@/lib/ui";
import { BillingPortalButton } from "./BillingPortalButton";
import { PlanChangeButton } from "./PlanChangeButton";

/** The plan changes this person can make today. */
export type PlanChanges = {
  /** They hold a Case Pass that can become a Family Pass for the difference. */
  upgrade: boolean;
  /** Cases on a Monthly plan, each of which can switch to a Case Pass. */
  monthly: { caseId: string; title: string }[];
};

const FREE_INCLUDES = [
  `Save up to ${MAX_CASES} receipt numbers`,
  "Plain-English meaning of every case status",
  "Processing times, forms and guides",
];

export type CaseName = { id: string; label: string | null; form_type: string | null; filing_category: string | null };
type Badge = { label: string; tone: string };

const BADGES = {
  active: { label: "Active", tone: "bg-teal/10 text-teal" },
  unused: { label: "Not used yet", tone: "bg-ice text-blue" },
  ended: { label: "Ended", tone: "bg-cloud text-slate" },
  removed: { label: "Case removed", tone: "bg-cloud text-slate" },
} satisfies Record<string, Badge>;

const changeRow = "flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4";

const on = (iso: string | null) => (iso ? shortDate.format(new Date(iso)) : null);

/** One plan as a row: what it is, which case it is on, and how long it lasts. */
export function describe(plan: AlertPlanRow, cases: Map<string, CaseName>) {
  const live = covers(plan);
  const name =
    plan.kind === "monthly" ? PLANS.monthly.name : plan.kind === "launch" ? "Free alerts" : plan.source === "family" ? PLANS.family.name : PLANS.pass.name;
  const c = plan.case_id ? cases.get(plan.case_id) : undefined;
  const unused = live && !plan.case_id && !plan.receipt_number;
  // The case was removed from the account; the plan still belongs to that receipt number.
  const removed = live && !plan.case_id && !!plan.receipt_number;

  let detail: string;
  if (!live) detail = on(plan.expires_at ?? plan.current_period_end) ? `Ended ${on(plan.expires_at ?? plan.current_period_end)}.` : "No longer active.";
  else if (unused) detail = "Open a case and choose Turn on alerts to use it.";
  else if (removed) detail = "You removed this case, so no emails are sent for it.";
  else if (plan.kind === "monthly")
    detail = plan.cancel_at_period_end
      ? `Ends ${on(plan.current_period_end) ?? "at the end of the paid month"} and won't renew.`
      : `Renews ${on(plan.current_period_end) ?? "every month"}.`;
  else if (plan.kind === "launch") detail = `Free, because you saved this case before paid plans started${on(plan.expires_at) ? `. Covered until ${on(plan.expires_at)}` : ""}.`;
  else detail = `Covered until USCIS decides the case${on(plan.expires_at) ? `, up to ${on(plan.expires_at)}` : ""}.`;

  return {
    id: plan.id,
    name,
    title: c ? caseTitle(c) : unused ? "No case chosen" : plan.receipt_number ? "Removed case" : name,
    href: c ? `/dashboard/cases/${c.id}` : null,
    receipt: plan.receipt_number,
    detail,
    badge: !live ? BADGES.ended : unused ? BADGES.unused : removed ? BADGES.removed : BADGES.active,
    live,
    paid: plan.kind !== "launch",
    onCase: live && !!plan.case_id,
    // A free plan left behind by a removed case has nothing to show.
    hidden: plan.kind === "launch" && !plan.case_id,
  };
}

/** Settings > Plans and billing: the person's plans, the way into Stripe's billing page, and what is free. */
export function PlanPanels({
  rows: all,
  hasPayments,
  premium,
  changes,
  justChanged = false,
}: {
  rows: ReturnType<typeof describe>[];
  hasPayments: boolean;
  premium: boolean;
  changes: PlanChanges;
  /** Back from Stripe after a plan change; the new plan can take a few seconds to show. */
  justChanged?: boolean;
}) {
  const rows = all.filter((row) => !row.hidden);
  const paid = [...new Set(rows.filter((row) => row.paid && row.live).map((row) => row.name))];
  const alertCases = rows.filter((row) => row.onCase).length;
  // A Family Pass names the plan even beside the Case Pass it grew from.
  const pill = paid.includes(PLANS.family.name) ? PLANS.family.name : paid.length === 1 ? paid[0] : paid.length ? "Paid alerts" : "Free";
  return (
    <div className="stagger flex flex-col gap-4">
      {justChanged && (
        <p role="status" className="rounded-xl border border-teal/30 bg-teal/10 px-4 py-3 text-small text-midnight">
          <span className="font-semibold">Payment received.</span> Your plan updates within a few seconds. Refresh this page if it hasn&apos;t
          changed.
        </p>
      )}
      <section aria-labelledby="alerts-title" className={appPanel}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="alerts-title" className={appSectionTitle}>
            Your plan
          </h2>
          <span className={`rounded-full px-2 text-caption leading-5 font-medium ${paid.length ? "bg-blue text-white" : "bg-ice text-blue"}`}>{pill}</span>
        </div>
        <p className="mt-0.5 text-small text-slate">
          {alertCases
            ? `Email alerts are on for ${alertCases} ${alertCases === 1 ? "case" : "cases"}. One plan covers the status emails for one case.`
            : "Tracking is free. Email alerts are paid and are turned on from a case page; one plan covers one case."}
        </p>

        {rows.length ? (
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {rows.map((row) => (
              <li key={row.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="text-small font-semibold text-midnight">
                    {row.href ? (
                      <Link href={row.href} className={`rounded underline-offset-2 hover:underline ${focusRing}`}>
                        {row.title}
                      </Link>
                    ) : (
                      row.title
                    )}
                    <span className="font-normal text-slate"> · {row.name}</span>
                  </p>
                  {row.receipt && <p className="text-caption text-slate tabular-nums">{row.receipt}</p>}
                  <p className="mt-0.5 text-small text-slate">{row.detail}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2 text-caption leading-5 font-medium whitespace-nowrap ${row.badge.tone}`}>{row.badge.label}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 rounded-lg bg-cloud p-3 text-small text-slate">You have no email alert plans yet.</p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/dashboard" className={appLink}>
            Go to your cases
          </Link>
          <Link href="/pricing" className={appLink}>
            See plans and prices
          </Link>
        </div>
      </section>

      <section aria-labelledby="change-title" className={appPanel}>
        <h2 id="change-title" className={appSectionTitle}>
          Change or add a plan
        </h2>
        <p className="mt-0.5 text-small text-slate">You pay on Stripe&apos;s secure page. The change shows here once the payment goes through.</p>
        <ul className="mt-4 divide-y divide-border border-y border-border">
          {changes.upgrade && (
            <li className={changeRow}>
              <div className="min-w-0">
                <p className="text-small font-semibold text-midnight">Upgrade to {PLANS.family.name}</p>
                <p className="mt-0.5 text-small text-slate">
                  Add {FAMILY_UPGRADE.cases} more cases for {upgradePrice}: the {PLANS.family.name} price ({planPrice("family")}) minus the{" "}
                  {PLANS.pass.name} price ({planPrice("pass")}). Your current case stays covered.
                </p>
              </div>
              <PlanChangeButton body={{ plan: FAMILY_UPGRADE.id }}>Upgrade · {upgradePrice}</PlanChangeButton>
            </li>
          )}
          {changes.monthly.map((m) => (
            <li key={m.caseId} className={changeRow}>
              <div className="min-w-0">
                <p className="text-small font-semibold text-midnight">
                  Switch {m.title} to a {PLANS.pass.name}
                </p>
                <p className="mt-0.5 text-small text-slate">
                  {planPrice("pass")} once instead of {planPrice("monthly")} a month. The {PLANS.monthly.name} plan stops the day you pay, and the
                  month already paid is not refunded.
                </p>
              </div>
              <PlanChangeButton body={{ caseId: m.caseId, plan: "pass" }}>Switch · {planPrice("pass")}</PlanChangeButton>
            </li>
          ))}
          {!changes.upgrade && (
            <li className={changeRow}>
              <div className="min-w-0">
                <p className="text-small font-semibold text-midnight">{PLANS.family.name}</p>
                <p className="mt-0.5 text-small text-slate">
                  {PLANS.family.cases} cases for {planPrice("family")}, one payment. You choose the cases from each case page.
                </p>
              </div>
              <PlanChangeButton body={{ plan: "family" }}>Buy · {planPrice("family")}</PlanChangeButton>
            </li>
          )}
        </ul>
        <p className="mt-3 text-small text-slate">
          To add alerts to one more case, open that case. A {PLANS.pass.name} can&apos;t be changed to {PLANS.monthly.name}, because it already covers
          the case with nothing more to pay.
        </p>
      </section>

      {hasPayments && (
        <section aria-labelledby="billing-title" className={appPanel}>
          <h2 id="billing-title" className={appSectionTitle}>
            Billing
          </h2>
          <p className="mt-0.5 text-small text-slate">
            Payments are handled by Stripe on its own secure page. We never see or store your card number.
          </p>
          <div className="mt-4">
            <BillingPortalButton />
          </div>
          <p className="mt-3 text-small text-slate">
            A pass is refunded in full if you ask within {REFUND_DAYS} days.{" "}
            <Link href="/refunds" className={`rounded text-blue underline-offset-2 hover:underline ${focusRing}`}>
              Refund policy
            </Link>
          </p>
        </section>
      )}

      <FreePanel premium={premium} title="Included for free" note="Tracking stays free, with or without a plan." />
    </div>
  );
}

export function FreePanel({
  note,
  title,
  premium = false,
  className = "",
}: {
  note: string;
  /** Set on the billing page, where the plan is named above; the "Free" pill is then left out. */
  title?: string;
  premium?: boolean;
  className?: string;
}) {
  return (
    <section aria-labelledby="plan-title" className={`${appPanel} ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="plan-title" className={appSectionTitle}>
          {premium ? "Your plan" : (title ?? "Your plan")}
        </h2>
        {!(title && !premium) && (
          <span className="rounded-full bg-ice px-2 text-caption leading-5 font-medium text-blue">{premium ? "Premium" : "Free"}</span>
        )}
      </div>
      <p className="mt-0.5 text-small text-slate">{premium ? "You're a Premium member." : note}</p>
      <ul className="mt-4 flex flex-col gap-2 text-small text-midnight">
        {FREE_INCLUDES.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <Check aria-hidden className="mt-0.5 size-3.5 shrink-0 text-teal" />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}
