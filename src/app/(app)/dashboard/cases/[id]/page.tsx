import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getAccount } from "@/lib/account";
import { caseEngineEnabled } from "@/lib/case-engine/client";
import { CASE_COLUMNS, caseStatus, caseTitle, formFor, receiptFacts, lastStatusChange, plainStatusText, premiumSince, shortDate, statusStage, statusTimeline, type CaseRow } from "@/lib/cases";
import { USCIS_PROCESSING_TIMES, officialFormUrl, statusId } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CheckOnUscisButton, CopyButton, EditRemoveButtons, RecheckButton } from "@/components/app/CaseActions";
import { CaseSkeleton } from "@/components/app/Skeletons";
import { StatusTimeline } from "@/components/app/StatusTimeline";
import { CasePurpose } from "@/components/app/CasePurpose";
import { BiometricsAttendance } from "@/components/app/BiometricsAttendance";
import { asksBiometrics, biometricsScheduledOn } from "@/lib/biometrics";
import { asksFilingCategory, suggestCategory } from "@/lib/filing-category";
import { appLink, appPage, appPanel, appTitle, focusRing } from "@/lib/ui";
import { CaseAlerts } from "@/components/app/CaseAlerts";
import { CaseOutlook, CaseOutlookLocked } from "@/components/app/CaseOutlook";
import { engineTiming } from "@/lib/case-engine/timing";
import { toolsForStatus } from "@/lib/case-tools";
import { CaseTools } from "@/components/app/CaseTools";
import { StatusNext } from "@/components/app/StatusNext";
import { LatePlan } from "@/components/app/LatePlan";
import { MonthProgress, validMonths } from "@/components/app/MonthProgress";
import { caseNumbers } from "@/lib/case-numbers";
import { caseCharts, monthGrid, outcomes } from "@/lib/case-charts";
import { RealCaseCharts } from "@/components/app/RealCaseCharts";
import { lateSteps } from "@/lib/late-plan";
import { caseOutlook, currentStep } from "@/lib/case-outlook";
import { billingEnabled } from "@/lib/billing/stripe";
import { caseFinished } from "@/lib/case-finished";
import type { CaseAlertState } from "@/lib/billing/plans";
import { PLAN_COLUMNS, alertState, type AlertPlanRow } from "@/lib/billing/entitlement";
import { welcomePriceUntil } from "@/lib/billing/welcome";

export const metadata = pageMetadata({
  title: "Case",
  description: "One of the USCIS cases you saved on TrackMyUSCIS.",
  path: "/dashboard",
  noindex: true,
});

const panel = appPanel;
const link = appLink;
const sectionLabel = "text-caption font-medium text-slate";

export default function CasePage({ params, searchParams }: PageProps<"/dashboard/cases/[id]">) {
  return (
    <div className={appPage}>
      <Link href="/dashboard" className={`-ml-1 inline-flex min-h-8 items-center gap-1 rounded px-1 text-small font-medium text-slate hover:text-midnight ${focusRing}`}>
        <ArrowLeft aria-hidden className="size-3.5" />
        Your cases
      </Link>
      <Suspense fallback={<CaseSkeleton />}>
        <CaseDetail params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CaseDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const account = await getAccount(`/dashboard/cases/${id}`);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const { data: c } = await supabase.from("cases").select(CASE_COLUMNS).eq("id", id).maybeSingle<CaseRow>();
  if (!c) notFound();

  const facts = receiptFacts(c.receipt_number);
  const form = formFor(c.form_type);
  const status = caseStatus(c);
  const autoChecks = caseEngineEnabled();
  const timeline = c.status_history?.length ? statusTimeline(c) : [];
  const changed = lastStatusChange(c);
  // Paid email alerts: the person's own plans (row-level security), once paid plans are on.
  let alerts: React.ComponentProps<typeof CaseAlerts> | null = null;
  if (billingEnabled()) {
    const { data: plans } = await supabase.from("alert_plans").select(PLAN_COLUMNS).returns<AlertPlanRow[]>();
    alerts = {
      caseId: c.id,
      state: sellable(alertState(plans ?? [], c.id), c),
      finished: caseFinished(c.current_status),
      emailsOff: !account.preferences.emailNotifications,
      justPaid: (await searchParams).alerts === "on",
      welcomeUntil: welcomePriceUntil(account.createdAt, plans ?? []),
    };
  }
  const asksCategory = asksFilingCategory(c.form_type);
  const timing = await engineTiming();
  const outlook = caseOutlook(c, asksCategory, timing?.cohorts ?? null);
  // Where real cases went after this status: only for the kinds of case we have enough of.
  const realKind = c.form_type === "I-765" && (c.filing_category === "c3b" || c.filing_category === "c3c");
  const nextStatus = realKind && c.current_status ? (timing?.next[c.current_status.trim()] ?? null) : null;
  const paid = !alerts || alerts.state.kind === "on";
  const numbers = caseNumbers(c);
  const day = (t: number) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(t);
  // Past the time USCIS posts at every office that handles it (or past the date it takes questions about).
  const pastPosted = Boolean(outlook && !outlook.premium && (outlook.late === true || (outlook.offices.length > 0 && outlook.offices.every((o) => o.elapsed >= 1))));
  const inquiries = [...new Set((outlook?.offices ?? []).map((o) => o.inquiry))];
  const plan =
    paid && outlook && pastPosted
      ? lateSteps({
          form: c.form_type,
          category: c.filing_category,
          receipt: c.receipt_number,
          received: outlook.receivedOn === null ? null : day(outlook.receivedOn),
          status: c.current_status,
          canAsk: outlook.late === true,
          inquiry: inquiries.length === 1 && inquiries[0] != null ? day(inquiries[0]) : null,
        })
      : null;
  // Which months USCIS is approving now: regular processing only, for the kinds of case we have enough of.
  const monthKind = realKind && !outlook?.premium ? (c.filing_category === "c3b" ? "initial_opt" : "stem_extension") : null;
  const months = paid && monthKind ? validMonths(timing?.cohorts[`${monthKind}:regular_unconfirmed`]?.months) : [];
  const yourMonth = outlook?.receivedOn != null ? new Date(outlook.receivedOn).toISOString().slice(0, 7) : null;
  // Charts from real cases of the same kind, on the same clock as this case.
  const chartKind = realKind && outlook ? (c.filing_category === "c3b" ? "initial_opt" : "stem_extension") : null;
  const chartCohort = paid && chartKind ? timing?.cohorts[`${chartKind}:${outlook?.premium ? "premium" : "regular_unconfirmed"}`] : undefined;
  const chartStart = outlook?.premium ? outlook.premium.startedOn : (outlook?.receivedOn ?? null);
  const charts = chartCohort ? caseCharts(chartCohort, Boolean(outlook?.premium), chartStart) : null;
  const grid = chartCohort ? monthGrid(validMonths(chartCohort.months), Boolean(outlook?.premium)) : null;
  const chartStatus = chartCohort ? outcomes(chartCohort) : null;
  const step = form ? currentStep(form.milestones, c) : -1;
  let suggested: ReturnType<typeof suggestCategory> = null;
  if (asksCategory && !c.filing_category) {
    const { data: others } = await supabase.from("cases").select("form_type").neq("id", c.id).returns<{ form_type: string | null }[]>();
    suggested = suggestCategory(c.form_type, (others ?? []).map((o) => o.form_type));
  }

  return (
    <>
      <header className="enter mt-3 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className={`${appTitle} break-words`}>{caseTitle(c)}</h1>
            {form && <span className="rounded-full border border-border bg-white px-2 text-caption leading-5 font-medium text-slate">{form.form}</span>}
          </div>
          <div className="flex items-center gap-0.5">
            <span className="text-small text-slate tabular-nums tracking-wide">{c.receipt_number}</span>
            <CopyButton value={c.receipt_number} />
          </div>
        </div>
        <EditRemoveButtons
          existing={{ id: c.id, receipt_number: c.receipt_number, label: c.label, form_type: c.form_type }}
          plan={alerts?.state.kind === "on" ? alerts.state.plan : null}
        />
      </header>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="stagger flex min-w-0 flex-col gap-4" style={{ "--stagger-base": "120ms" } as React.CSSProperties}>
          <section aria-labelledby="status-title" className={panel}>
            <h2 id="status-title" className={sectionLabel}>
              Status
            </h2>
            {status ? (
              <>
                <div className="mt-2">
                  <StatusBadge tone={status.tone}>{statusStage(status.name)}</StatusBadge>
                </div>
                <div className="mt-3 rounded-xl border border-border bg-cloud p-4 sm:p-5">
                  <p className="text-body font-semibold text-midnight">{status.name}</p>
                  <Link href={`/dashboard/statuses#${statusId(status.name)}`} className={`${link} mt-0.5`}>
                    What does this status mean? Read the full guide
                    <ArrowRight aria-hidden className="size-3.5" />
                  </Link>
                  {status.meaning && <p className="mt-2 max-w-prose text-small text-midnight">{status.meaning}</p>}
                  {c.status_description && (
                    <p className="mt-2 max-w-prose text-small text-slate">
                      <UscisText text={plainStatusText(c.status_description)} />
                    </p>
                  )}
                  {numbers.length > 0 ? (
                    <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border pt-3 sm:grid-cols-4">
                      {numbers.map((n) => (
                        <div key={n.label}>
                          <dt className="text-caption text-slate">{n.label}</dt>
                          <dd className="text-small font-semibold text-midnight tabular-nums">{n.value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    changed && <p className="mt-3 text-caption text-slate">Changed {changed}</p>
                  )}
                </div>
              </>
            ) : c.uscis_not_found ? (
              <>
                <div className="mt-2">
                  <StatusBadge tone="warning">Not found at USCIS</StatusBadge>
                </div>
                <p className="mt-2.5 max-w-prose text-small text-midnight">
                  USCIS doesn&apos;t recognize {c.receipt_number}. Check it against your receipt notice (Form I-797C). If
                  it&apos;s wrong, remove this case and add the right number.
                </p>
                <p className="mt-1.5 max-w-prose text-small text-slate">
                  {c.checks_stopped
                    ? "We stopped checking it automatically after two weeks. If the number is right, check again."
                    : "If you filed in the last few days, it may not be in USCIS's system yet. We'll try again a few times over the next two weeks."}
                </p>
                {autoChecks && (
                  <div className="mt-3">
                    <RecheckButton caseId={c.id} />
                  </div>
                )}
              </>
            ) : (
              <>
                <p className="mt-1.5 text-body font-semibold text-midnight">Not checked yet</p>
                <p className="mt-0.5 max-w-prose text-small text-slate">
                  {autoChecks
                    ? "We're checking this with USCIS. The status shows here as soon as it's ready."
                    : "Automatic updates are on the way. For now, the official status is one click away."}
                </p>
              </>
            )}
            {/* Only while we have no status of our own to show. */}
            {!status && (
              <div className="mt-3">
                <CheckOnUscisButton receipt={c.receipt_number} />
              </div>
            )}
          </section>

          {/* The estimate comes with a plan on this case. Free while paid plans are off, and when there is nothing to show anyway. */}
          {outlook &&
            (!alerts || alerts.state.kind === "on" || !(outlook.offices.length || outlook.premium || outlook.real) ? <CaseOutlook outlook={outlook} /> : <CaseOutlookLocked outlook={outlook} />)}

          {plan && outlook && (
            <LatePlan
              lead={[
                outlook.daysWaiting !== null ? `USCIS has had it for ${outlook.daysWaiting} days.` : "",
                outlook.offices.length === 1 ? `The time it posts for this kind of case is ${outlook.offices[0].time}.` : "That is past the time it posts for this kind of case.",
                "This alone does not mean something is wrong.",
              ]
                .filter(Boolean)
                .join(" ")}
              steps={plan}
            />
          )}

          {months.length >= 2 && <MonthProgress months={months} yours={yourMonth} name={c.filing_category === "c3b" ? "OPT work permit" : "STEM OPT work permit"} />}

          {(charts || grid || chartStatus) && (
            <RealCaseCharts
              name={c.filing_category === "c3b" ? "OPT work permit" : "STEM OPT work permit"}
              premium={Boolean(outlook?.premium)}
              charts={charts}
              grid={grid}
              status={chartStatus}
              waited={outlook?.premium ? null : (outlook?.daysWaiting ?? null)}
            />
          )}

          {nextStatus && c.current_status && (
            <StatusNext status={c.current_status} kind="OPT and STEM OPT work permit" next={nextStatus} all={paid} />
          )}

          {!c.uscis_not_found && <CaseTools receipt={c.receipt_number} first={toolsForStatus(c.current_status, outlook?.late ?? null)} />}

          {asksCategory && (
            <CasePurpose
              caseId={c.id}
              formType={c.form_type!}
              saved={c.filing_category}
              premiumSince={premiumSince(c)}
              suggested={suggested}
            />
          )}

          <BiometricsAttendance
            caseId={c.id}
            saved={c.biometrics_attended_date}
            scheduledOn={biometricsScheduledOn(c.status_history)}
            asking={asksBiometrics(c.current_status, c.status_history)}
          />

          {timeline.length > 0 && <StatusTimeline entries={timeline} className={panel} />}

          <section aria-labelledby="steps-title" className={panel}>
            <h2 id="steps-title" className={sectionLabel}>
              {form ? `Typical steps for Form ${form.form}` : "Typical steps"}
            </h2>
            {form ? (
              <>
                <ol className="mt-3">
                  {form.milestones.map((m, i) => (
                    <li key={m} className="relative flex gap-3 pb-3.5 last:pb-0">
                      {i < form.milestones.length - 1 && (
                        <span
                          aria-hidden
                          className="grow-y absolute top-6 bottom-0 left-[11px] w-px bg-border"
                          style={{ animationDelay: `${450 + i * 120}ms` }}
                        />
                      )}
                      <span
                        className={`pop flex size-6 shrink-0 items-center justify-center rounded-full border text-caption font-medium tabular-nums ${
                          i < step ? "border-teal bg-teal text-white" : i === step ? "border-blue bg-blue text-white" : "border-border bg-white text-slate"
                        }`}
                        style={{ animationDelay: `${380 + i * 120}ms` }}
                      >
                        {i < step ? <Check aria-hidden className="size-3.5" strokeWidth={3} /> : i + 1}
                      </span>
                      <span className={`pt-0.5 text-small ${i === step ? "font-semibold text-midnight" : i < step ? "text-slate" : "text-midnight"}`}>
                        {m}
                        {i === step && <span className="ml-2 rounded-full bg-ice px-2 py-0.5 text-caption font-medium text-blue">You are here</span>}
                        {i < step && <span className="sr-only"> (done)</span>}
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="mt-4 text-caption text-slate">Most {form.form} cases follow these steps. Yours may skip one or add one, like a request for evidence.</p>
              </>
            ) : (
              <p className="mt-2 max-w-prose text-small text-slate">
                {c.form_type
                  ? `We don't have a step guide for Form ${c.form_type} yet. Your USCIS notices list what comes next.`
                  : "The typical steps show here once USCIS tells us which form this case is for, usually with the first status check."}
              </p>
            )}
          </section>
        </div>

        <aside className="stagger flex flex-col gap-4" style={{ "--stagger-base": "220ms" } as React.CSSProperties}>
          {alerts && <CaseAlerts {...alerts} />}
          <section aria-labelledby="receipt-title" className={panel}>
            <h2 id="receipt-title" className={sectionLabel}>
              About this receipt number
            </h2>
            <dl className="mt-3 flex flex-col gap-3 text-small">
              <div>
                <dt className="text-caption text-slate">Office</dt>
                <dd className="font-medium text-midnight">{facts.office ?? `Office code ${facts.prefix}`}</dd>
              </div>
              {facts.online && (
                <div>
                  <dt className="text-caption text-slate">Filed</dt>
                  <dd className="font-medium text-midnight">Online, in a USCIS account</dd>
                </div>
              )}
              {facts.fiscalYear !== null && (
                <div>
                  <dt className="text-caption text-slate">Fiscal year in the number</dt>
                  <dd className="font-medium text-midnight">
                    FY{facts.fiscalYear} <span className="font-normal text-slate">({facts.fiscalRange})</span>
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-caption text-slate">Saved here</dt>
                <dd className="font-medium text-midnight">{shortDate.format(new Date(c.created_at))}</dd>
              </div>
            </dl>
            <Link href="/dashboard/answers/uscis-receipt-number-letters" className={`${link} mt-2`}>
              What the letters mean
              <ArrowRight aria-hidden className="size-3.5" />
            </Link>
          </section>

          <section aria-labelledby="links-title" className={panel}>
            <h2 id="links-title" className={sectionLabel}>
              Helpful links
            </h2>
            <ul className="mt-1.5 flex flex-col">
              {form && (
                <li>
                  <Link href={`/dashboard/forms/${form.slug}`} className={link}>
                    Form {form.form} in plain English
                    <ArrowRight aria-hidden className="size-3.5" />
                  </Link>
                </li>
              )}
              <li>
                <a href={USCIS_PROCESSING_TIMES} target="_blank" rel="noopener noreferrer" className={link}>
                  Official processing times
                  <ArrowUpRight aria-hidden className="size-3.5" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
              {form && (
                <li>
                  <a href={officialFormUrl(form)} target="_blank" rel="noopener noreferrer" className={link}>
                    Form {form.form} on uscis.gov
                    <ArrowUpRight aria-hidden className="size-3.5" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              )}
              <li>
                <Link href="/lawyers" className={link}>
                  Find an immigration lawyer
                  <ArrowRight aria-hidden className="size-3.5" />
                </Link>
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </>
  );
}

/** A case with nothing left to watch gets no plan offer; a plan it already has keeps showing. */
function sellable(state: CaseAlertState, c: { current_status: string | null; uscis_not_found: boolean; checks_stopped: boolean }): CaseAlertState {
  if (state.kind !== "off") return state;
  if (caseFinished(c.current_status)) return { kind: "closed", why: "finished" };
  if (c.uscis_not_found || c.checks_stopped) return { kind: "closed", why: "not_found" };
  return state;
}

/** USCIS's sentence, with any uscis.gov address in it made into a link. Other addresses stay plain text. */
function UscisText({ text }: { text: string }) {
  const parts = text.split(/((?<![\w.@-])(?:https?:\/\/)?(?:www\.|my\.|egov\.)?uscis\.gov(?![\w-]|\.[A-Za-z])(?:\/[A-Za-z0-9\-._~/%]*[A-Za-z0-9/])?)/g);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 ? (
          <a
            key={i}
            href={/^https?:/.test(part) ? part.replace(/^http:/, "https:") : `https://${part}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-blue underline underline-offset-2 hover:text-midnight"
          >
            {part}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        ) : (
          part
        ),
      )}
    </>
  );
}
