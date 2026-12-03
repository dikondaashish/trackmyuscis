import Link from "next/link";
import { BellOff, CalendarClock, ChevronDown, ChevronRight, Lock } from "lucide-react";
import { caseStatus, caseTitle, lastStatusChange, premiumSince, receiptFacts, shortDate, statusTimeline, type CaseRow } from "@/lib/cases";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CopyButton } from "@/components/app/CaseActions";
import { TimelineList } from "@/components/app/StatusTimeline";
import { appCard, focusRing } from "@/lib/ui";
import { asksFilingCategory, categoryFor, suggestCategory } from "@/lib/filing-category";
import { asksBiometrics, biometricsScheduledOn } from "@/lib/biometrics";
import { BiometricsQuestion, PurposeQuestion } from "@/components/app/CaseRowQuestions";
import type { CaseHook } from "@/lib/case-prediction";

const biometricsDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

const cols = "sm:grid sm:grid-cols-[minmax(0,1.5fr)_minmax(0,1.2fr)_minmax(0,1.2fr)_6rem_1rem] sm:items-center sm:gap-x-5 sm:gap-y-1";

/** The saved cases as a table (rows stack on phones); each row opens its case. */
export function CaseTable({ cases, hooks = {} }: { cases: CaseRow[]; hooks?: Record<string, CaseHook> }) {
  return (
    <div className={`${appCard} enter enter-delay mt-4 overflow-hidden`}>
      <div className={`hidden border-b border-border bg-cloud/60 px-4 py-2 text-caption font-medium text-slate ${cols}`} aria-hidden>
        <span>Case</span>
        <span>Receipt number</span>
        <span>Status</span>
        <span>Saved</span>
        <span />
      </div>
      <ul className="stagger divide-y divide-border" style={{ "--stagger-base": "180ms" } as React.CSSProperties}>
        {cases.map((c) => {
          const status = caseStatus(c);
          const facts = receiptFacts(c.receipt_number);
          const history = c.status_history?.length ? statusTimeline(c) : [];
          const changed = lastStatusChange(c);
          const asksCategory = asksFilingCategory(c.form_type);
          const category = asksCategory ? categoryFor(c.filing_category, c.form_type) : undefined;
          // Any form can be premium (I-765, I-129, I-140…); USCIS gives the date in the history.
          const premium = premiumSince(c);
          const confirmBiometrics = !c.biometrics_attended_date && asksBiometrics(c.current_status, c.status_history);
          return (
            <li key={c.id} className={`group relative py-3 pr-10 pl-4 sm:py-2.5 sm:pr-4 transition-colors duration-200 hover:bg-cloud/70 ${cols}`}>
              <div className="min-w-0">
                <Link
                  href={`/dashboard/cases/${c.id}`}
                  className={`block truncate rounded text-small font-semibold text-midnight after:absolute after:inset-0 after:content-[''] ${focusRing}`}
                >
                  {caseTitle(c)}
                </Link>
                {category && (
                  <div className="truncate text-caption text-midnight">
                    {category.label}
                    {category.code && <span className="text-slate tabular-nums"> · {category.code}</span>}
                  </div>
                )}
                <div className="truncate text-caption text-slate">{facts.office ?? "USCIS"}</div>
                {premium !== null && (
                  <div className="truncate text-caption font-medium text-teal tabular-nums">
                    {premium ? `Premium processing since ${premium}` : "Premium processing"}
                  </div>
                )}
                {c.biometrics_attended_date && (
                  <div className="truncate text-caption text-slate tabular-nums">
                    Biometrics completed {biometricsDate.format(Date.parse(`${c.biometrics_attended_date}T00:00:00Z`))}
                  </div>
                )}
                {confirmBiometrics && <BiometricsQuestion caseId={c.id} scheduledOn={biometricsScheduledOn(c.status_history)} />}
                {asksCategory && !category && (
                  <PurposeQuestion
                    caseId={c.id}
                    formType={c.form_type!}
                    suggested={suggestCategory(c.form_type, cases.filter((o) => o.id !== c.id).map((o) => o.form_type))}
                  />
                )}
              </div>
              <div className="mt-1 flex items-center gap-0.5 sm:mt-0">
                <span className="text-small font-medium text-midnight tabular-nums tracking-wide">{c.receipt_number}</span>
                {/* Phones copy from the case page. */}
                <span className="hidden sm:block">
                  <CopyButton value={c.receipt_number} />
                </span>
              </div>
              <div className="mt-1.5 sm:mt-0">
                {status ? (
                  <>
                    <StatusBadge tone={status.tone}>{status.name}</StatusBadge>
                    {changed && <p className="mt-0.5 text-caption text-slate tabular-nums">Changed {changed}</p>}
                  </>
                ) : c.uscis_not_found ? (
                  <StatusBadge tone="warning">Not found at USCIS</StatusBadge>
                ) : (
                  <span className="text-small text-slate">Not checked yet</span>
                )}
              </div>
              <p className="hidden text-small text-slate tabular-nums sm:block">{shortDate.format(new Date(c.created_at))}</p>
              <ChevronRight
                aria-hidden
                className="absolute top-5 right-4 size-3.5 text-slate transition-transform duration-200 group-hover:translate-x-0.5 sm:static motion-reduce:transition-none"
              />
              {hooks[c.id] && <RowHook caseId={c.id} hook={hooks[c.id]} />}
              {history.length > 1 && (
                // Above the row's link, so opening it doesn't open the case.
                <details className="group/history relative z-10 mt-1.5 sm:col-span-5 sm:mt-0">
                  <summary
                    className={`-ml-1 inline-flex min-h-8 cursor-pointer list-none items-center gap-1 rounded px-1 text-caption font-medium text-blue hover:text-midnight [&::-webkit-details-marker]:hidden ${focusRing}`}
                  >
                    Status history · {history.length} updates
                    <ChevronDown
                      aria-hidden
                      className="size-3.5 transition-transform duration-200 group-open/history:rotate-180 motion-reduce:transition-none"
                    />
                  </summary>
                  <TimelineList entries={history} className="mt-2 mb-1 max-w-md" />
                </details>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}


/**
 * The line under a case's status. With a plan: our prediction. With none: that the prediction is
 * ready (a blurred shape stands in for it, the real one is not in the page) or that email alerts
 * are off, each with a link that opens the case with its plans showing.
 */
function RowHook({ caseId, hook }: { caseId: string; hook: CaseHook }) {
  const row = "relative z-10 mt-2 sm:col-span-5 sm:mt-1";
  if (hook.kind === "prediction") {
    return (
      <p className={`${row} flex items-center gap-1.5 text-caption text-slate`}>
        <CalendarClock aria-hidden className="size-3.5 shrink-0 text-teal" />
        <span>
          Our prediction: <span className="font-semibold text-midnight tabular-nums">{hook.text}</span>
        </span>
      </p>
    );
  }
  const href = `/dashboard/cases/${caseId}?unlock=1`;
  if (hook.kind === "locked") {
    return (
      <div className={row}>
        <Link
          href={href}
          className={`inline-flex min-h-8 items-start gap-2 rounded-lg bg-ice px-2.5 py-1.5 text-caption text-midnight transition-colors duration-200 hover:bg-blue/15 sm:items-center ${focusRing}`}
        >
          <CalendarClock aria-hidden className="mt-px size-3.5 shrink-0 text-blue sm:mt-0" />
          <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-medium">When will USCIS decide? Our prediction is ready</span>
            <span className="inline-flex items-center gap-2">
              <span aria-hidden className="inline-block h-3 w-16 rounded bg-midnight/30 blur-[3px]" />
              <span className="inline-flex items-center gap-1 font-semibold text-blue">
                <Lock aria-hidden className="size-3" />
                Unlock
              </span>
            </span>
          </span>
        </Link>
      </div>
    );
  }
  return (
    <p className={`${row} flex items-start gap-1.5 text-caption text-slate`}>
      <BellOff aria-hidden className="mt-px size-3.5 shrink-0" />
      <span>
        Email alerts are off, so you&apos;ll need to check this case yourself.{" "}
        <Link href={href} className={`rounded font-semibold text-blue underline-offset-2 hover:underline ${focusRing}`}>
          Turn on alerts
        </Link>
      </span>
    </p>
  );
}
