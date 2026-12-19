import { nextRenewal as earliestRenewal } from "@/lib/billing/renewal";
import Link from "next/link";
import { BellOff, BellRing, Check, CircleArrowUp, CreditCard, Repeat, Ticket, type LucideIcon } from "lucide-react";
import { MAX_CASES, caseTitle, shortDate } from "@/lib/cases";
import { FAMILY_UPGRADE, PLANS, type PlanId, PREMIUM_CASE, REFUND_DAYS, planPrice, premiumCasePrice, upgradePrice } from "@/lib/billing/plans";
import { covers, type AlertPlanRow } from "@/lib/billing/entitlement";
import { appBtnSecondary, appLink, appPanel, appSectionTitle, appTitle, focusRing } from "@/lib/ui";
import { BillingPortalButton } from "./BillingPortalButton";
import { ChangedNotice } from "./ChangedNotice";
import { PlanChangeButton } from "./PlanChangeButton";
import { PlanCards } from "./PlanCards";

/** A case a plan can go on. `premiumPrice`: a premium-processing work permit case, whose Case Pass has the lower price. */
export type PlanCase = { caseId: string; title: string; premiumPrice?: boolean; sample?: number | null };

/** The plan changes this person can make today. */
export type PlanChanges = {
  /** They hold a Case Pass that can become a Family Pass for the difference. */
  upgrade: boolean;
  /** Cases on a Monthly plan, each of which can switch to a Case Pass. */
  monthly: PlanCase[];
  /** Cases with no alerts that can take a Case Pass or a Monthly plan. */
  open: PlanCase[];
};

/** What a Case Pass costs for this case. */
const passPrice = (c: PlanCase) => (c.premiumPrice ? premiumCasePrice : planPrice("pass"));

const FREE_INCLUDES = [
  `Save up to ${MAX_CASES} receipt numbers`,
  "Plain-English meaning of every case status",
  "Processing times, forms and guides",
];

export type CaseName = { id: string; label: string | null; form_type: string | null; filing_category: string | null };
type Badge = { label: string; tone: string };

const BADGES = {
  active: { label: "Active", tone: "bg-teal/10 text-teal" },
  ended: { label: "Ended", tone: "bg-cloud text-slate" },
  removed: { label: "Case removed", tone: "bg-cloud text-slate" },
} satisfies Record<string, Badge>;

const pillBase = "shrink-0 rounded-full px-2 text-caption leading-5 font-medium whitespace-nowrap";
/** A row with an icon tile, text, and something on the right that drops below the text on phones. */
const row = "grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-3 py-3.5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center";
const rowAside = "col-start-2 sm:col-start-3";
const list = "mt-4 divide-y divide-border border-y border-border";

const on = (iso: string | null) => (iso ? shortDate.format(new Date(iso)) : null);
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function Tile({ icon: Icon, muted = false }: { icon: LucideIcon; muted?: boolean }) {
  return (
    <span aria-hidden className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${muted ? "bg-cloud text-slate" : "bg-ice text-blue"}`}>
      <Icon className="size-4" />
    </span>
  );
}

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
  else if (removed) detail = "You removed this case, so no emails are sent. Add the same receipt number again and its alerts come back.";
  else if (plan.kind === "monthly")
    detail = plan.cancel_at_period_end
      ? `Ends ${on(plan.current_period_end) ?? "at the end of the paid month"} and won't renew.`
      : `Renews ${on(plan.current_period_end) ?? "every month"}.`;
  else if (plan.kind === "launch") detail = `Free, because you saved this case before paid plans started${on(plan.expires_at) ? `. Covered until ${on(plan.expires_at)}` : ""}.`;
  else detail = `Covered until USCIS decides the case${on(plan.expires_at) ? `, up to ${on(plan.expires_at)}` : ""}.`;

  return {
    id: plan.id,
    name,
    title: c ? caseTitle(c) : plan.receipt_number ? "Removed case" : name,
    href: c ? `/dashboard/cases/${c.id}` : null,
    receipt: plan.receipt_number,
    detail,
    badge: !live ? BADGES.ended : removed ? BADGES.removed : BADGES.active,
    live,
    /** A pass paid for and not yet put on a case. */
    unused,
    paid: plan.kind !== "launch",
    pass: plan.kind === "pass",
    onCase: live && !!plan.case_id,
    expires: plan.kind === "pass" ? plan.expires_at : null,
    renews: plan.kind === "monthly" && !plan.cancel_at_period_end ? plan.current_period_end : null,
    // A free plan left behind by a removed case has nothing to show.
    hidden: plan.kind === "launch" && !plan.case_id,
  };
}

/** Settings > Plans and billing: the plan at a glance, alerts by case, plan changes, billing, and what is free. */
export function PlanPanels({
  rows: all,
  hasPayments,
  premium,
  changes,
  selected, initialCase, full, welcomeUntil,
  justChanged = false,
}: {
  rows: ReturnType<typeof describe>[];
  hasPayments: boolean;
  premium: boolean;
  changes: PlanChanges;
  selected: PlanId | null;
  initialCase?: string;
  full: boolean;
  welcomeUntil: string | null;
  /** Back from Stripe after a plan change; the new plan can take a few seconds to show. */
  justChanged?: boolean;
}) {
  const rows = all.filter((r) => !r.hidden);
  const livePaid = rows.filter((r) => r.paid && r.live);
  const names = [...new Set(livePaid.map((r) => r.name))];
  // A Family Pass names the plan even beside the Case Pass it grew from.
  const planName = names.includes(PLANS.family.name) ? PLANS.family.name : names.length === 1 ? names[0] : names.length ? "Email alerts" : "Free";
  const alertCases = rows.filter((r) => r.onCase).length;
  const unused = rows.filter((r) => r.unused);
  const listed = rows.filter((r) => !r.unused);
  // Passes paid for, used or not: the meter shows how many are in use.
  const passes = livePaid.filter((r) => r.pass);
  const passesUsed = passes.length - unused.length;
  const latest = (dates: (string | null)[]) => dates.filter((d): d is string => !!d).sort().at(-1) ?? null;
  const coveredUntil = latest(passes.map((r) => r.expires));
  const nextRenewal = earliestRenewal(livePaid.map((r) => r.renews));

  const stats: [string, string][] = [];
  if (livePaid.length) {
    stats.push(["Alerts on", plural(alertCases, "case")]);
    if (passes.length > 1 || unused.length) stats.push(["Left to use", plural(unused.length, "case")]);
    if (coveredUntil) stats.push(["Covered until", on(coveredUntil)!]);
    else if (nextRenewal) stats.push(["Next renewal", on(nextRenewal)!]);
  }

  const upgradeRequested = selected === "family" && changes.upgrade;
  const showFirst = selected !== null && !upgradeRequested && !unused.length;
  const plans = (
    <section aria-labelledby="plans-title" className={appPanel}>
      <h2 id="plans-title" className={appSectionTitle}>
        {showFirst ? `Review your ${PLANS[selected].name} selection` : livePaid.length ? "Add alerts to another case" : "Choose a plan"}
      </h2>
      <p className="mt-0.5 text-small text-slate">
        We check about once a day and email you when we detect a change. Review the total on Stripe before paying.
      </p>
      <PlanCards
        key={`${selected}:${initialCase}`}
        welcomeUntil={welcomeUntil}
        selected={selected}
        initialCase={initialCase}
        full={full}
        cases={changes.open}
        recommend={livePaid.length ? null : changes.open.length ? "pass" : "family"}
        family={!changes.upgrade}
      />
      <p className="mt-3 text-caption text-slate">
        {PLANS.family.name} cases are used one at a time, from each case page.{" "}
        <Link href="/pricing" className={`rounded text-blue underline-offset-2 hover:underline ${focusRing}`}>
          Compare plans
        </Link>
      </p>
    </section>
  );

  return (
    <div className="stagger flex flex-col gap-4">
      {justChanged && <ChangedNotice />}
      {showFirst && plans}
      {upgradeRequested && (
        <a className={appLink} href="#change-title">Upgrade your existing Case Pass to a Family Pass for {upgradePrice}</a>
      )}
      {selected && unused.length > 0 && (
        <Link className={appLink} href="/dashboard">You have unused coverage. Choose a case to apply it before buying another plan.</Link>
      )}

      <section aria-labelledby="plan-name" className={appPanel}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-caption font-medium text-slate">Your plan</p>
            <h2 id="plan-name" className={`${appTitle} mt-0.5`}>
              {planName}
            </h2>
          </div>
          <span className={`${pillBase} mt-1 ${livePaid.length ? "bg-teal/10 text-teal" : "bg-ice text-blue"}`}>{livePaid.length ? "Active" : "No paid plan"}</span>
        </div>
        <p className="mt-1 max-w-prose text-small text-slate">
          {livePaid.length
            ? `Email alerts are on for ${plural(alertCases, "case")}.${unused.length ? ` You have ${unused.length} more to use.` : ""}`
            : alertCases
              ? `Tracking is free, and email alerts are free on ${plural(alertCases, "case")} you saved before paid plans started.`
              : "Tracking is free. Email alerts are paid, and one plan covers the status emails for one case."}
        </p>

        {!livePaid.length && !premium && (
          <ul className="mt-4 grid gap-2 border-t border-border pt-4 text-small text-midnight sm:grid-cols-3">
            {FREE_INCLUDES.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check aria-hidden className="mt-0.5 size-3.5 shrink-0 text-teal" />
                {item}
              </li>
            ))}
          </ul>
        )}

        {stats.length > 0 && (
          <dl className={`mt-4 grid grid-cols-2 gap-2 ${stats.length > 2 ? "sm:grid-cols-3" : ""}`}>
            {stats.map(([label, value]) => (
              <div key={label} className="rounded-lg bg-cloud px-3 py-2.5 last:odd:col-span-2 sm:last:odd:col-span-1">
                <dt className="text-caption text-slate">{label}</dt>
                <dd className="mt-0.5 text-small font-semibold text-midnight tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
        )}

        {passes.length > 1 && (
          <div className="mt-4">
            <div className="flex items-baseline justify-between gap-3 text-caption text-slate">
              <span>Cases in use</span>
              <span className="tabular-nums">
                {passesUsed} of {passes.length}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Cases in use"
              aria-valuemin={0}
              aria-valuemax={passes.length}
              aria-valuenow={passesUsed}
              className="mt-1.5 flex gap-1"
            >
              {passes.map((_, i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full ${i < passesUsed ? "bg-teal" : "bg-border"}`} />
              ))}
            </div>
          </div>
        )}
      </section>

      {!showFirst && !livePaid.length && plans}

      {(listed.length > 0 || unused.length > 0) && (
        <section aria-labelledby="cases-title" className={appPanel}>
          <h2 id="cases-title" className={appSectionTitle}>
            Alerts by case
          </h2>
          <p className="mt-0.5 text-small text-slate">One plan covers the status emails for one case.</p>
          <ul className={list}>
            {listed.map((r) => (
              <li key={r.id} className={row}>
                <Tile icon={r.onCase ? BellRing : BellOff} muted={!r.onCase} />
                <div className="min-w-0">
                  <p className="text-small font-semibold text-midnight">
                    {r.href ? (
                      <Link href={r.href} className={`rounded underline-offset-2 hover:underline ${focusRing}`}>
                        {r.title}
                      </Link>
                    ) : (
                      r.title
                    )}
                  </p>
                  <p className="text-caption text-slate">
                    {r.name}
                    {r.receipt && <span className="tabular-nums"> · {r.receipt}</span>}
                  </p>
                  <p className="mt-1 text-small text-slate">{r.detail}</p>
                </div>
                <span className={`${pillBase} ${rowAside} justify-self-start sm:justify-self-end ${r.badge.tone}`}>{r.badge.label}</span>
              </li>
            ))}
            {unused.length > 0 && (
              <li className={row}>
                <Tile icon={Ticket} />
                <div className="min-w-0">
                  <p className="text-small font-semibold text-midnight">{plural(unused.length, "case")} left to use</p>
                  <p className="text-caption text-slate">{unused[0].name}</p>
                  <p className="mt-1 text-small text-slate">
                    Open a case and choose Turn on alerts; nothing more to pay.
                    {on(unused[0].expires) ? ` Use ${unused.length === 1 ? "it" : "them"} by ${on(unused[0].expires)}.` : ""}
                  </p>
                </div>
                <Link href="/dashboard" className={`${appBtnSecondary} ${rowAside} w-full sm:w-auto`}>
                  Choose a case
                </Link>
              </li>
            )}
          </ul>
          <div className="mt-3">
            <Link href="/dashboard" className={appLink}>
              Go to your cases
            </Link>
          </div>
        </section>
      )}

      {(changes.upgrade || changes.monthly.length > 0) && (
        <section aria-labelledby="change-title" className={appPanel}>
          <h2 id="change-title" className={appSectionTitle}>
            Change your plan
          </h2>
          <p className="mt-0.5 text-small text-slate">You pay on Stripe&apos;s secure page. The change shows here once the payment goes through.</p>
          <ul className={list}>
            {changes.upgrade && (
              <li className={row}>
                <Tile icon={CircleArrowUp} />
                <div className="min-w-0">
                  <p className="text-small font-semibold text-midnight">Upgrade to {PLANS.family.name}</p>
                  <p className="mt-0.5 text-small text-slate">
                    Add {FAMILY_UPGRADE.cases} more cases for {upgradePrice}: the {PLANS.family.name} price ({planPrice("family")}) minus the{" "}
                    {PLANS.pass.name} price ({planPrice("pass")}). Your current case stays covered.
                  </p>
                </div>
                <div className={rowAside}>
                  <PlanChangeButton primary body={{ plan: FAMILY_UPGRADE.id }}>
                    Upgrade · {upgradePrice}
                  </PlanChangeButton>
                </div>
              </li>
            )}
            {changes.monthly.map((m) => (
              <li key={m.caseId} className={row}>
                <Tile icon={Repeat} />
                <div className="min-w-0">
                  <p className="text-small font-semibold text-midnight">
                    Switch {m.title} to a {PLANS.pass.name}
                  </p>
                  <p className="mt-0.5 text-small text-slate">
                    {passPrice(m)} once instead of {planPrice("monthly")} a month
                    {m.premiumPrice ? `, the price for a premium-processing case, covering it for up to ${PREMIUM_CASE.months} months` : ""}. The{" "}
                    {PLANS.monthly.name} plan stops the day you pay, and the month already paid is not refunded.
                  </p>
                </div>
                <div className={rowAside}>
                  <PlanChangeButton body={{ caseId: m.caseId, plan: "pass" }}>Switch · {passPrice(m)}</PlanChangeButton>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-caption text-slate">
            A {PLANS.pass.name} can&apos;t be changed to {PLANS.monthly.name}, because it already covers the case with nothing more to pay.
          </p>
        </section>
      )}

      {!showFirst && livePaid.length > 0 && plans}

      {hasPayments && (
        <section aria-labelledby="billing-title" className={appPanel}>
          <h2 id="billing-title" className={appSectionTitle}>
            Billing
          </h2>
          <div className={`${row} mt-1 pb-0`}>
            <Tile icon={CreditCard} />
            <div className="min-w-0">
              <p className="text-small font-semibold text-midnight">Payment method and receipts</p>
              <p className="mt-0.5 text-small text-slate">Handled by Stripe on its own secure page. We never see or store your card number.</p>
            </div>
            <div className={rowAside}>
              <BillingPortalButton />
            </div>
          </div>
          <p className="mt-3 border-t border-border pt-3 text-caption text-slate">
            A pass is refunded in full if you ask within {REFUND_DAYS} days.{" "}
            <Link href="/refunds" className={`rounded text-blue underline-offset-2 hover:underline ${focusRing}`}>
              Refund policy
            </Link>
          </p>
        </section>
      )}

      {(livePaid.length > 0 || premium) && <FreePanel premium={premium} title="Included for free" note="Tracking stays free, with or without a plan." />}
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
        {!(title && !premium) && <span className={`${pillBase} bg-ice text-blue`}>{premium ? "Premium" : "Free"}</span>}
      </div>
      <p className="mt-0.5 text-small text-slate">{premium ? "You're a Premium member." : note}</p>
      <ul className="mt-4 grid gap-2 text-small text-midnight sm:grid-cols-3">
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
