import Link from "next/link";
import { ArrowRight, Lock, Timer } from "lucide-react";
import type { CaseOutlook as Outlook } from "@/lib/case-outlook";
import { PT_CHECKED } from "@/lib/processing-times";
import { longDate } from "@/lib/seo";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { appBtnPrimary, appLink, appPanel } from "@/lib/ui";

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const on = (t: number) => day.format(t);

function waited(days: number) {
  if (days < 60) return `${days} ${days === 1 ? "day" : "days"}`;
  const months = Math.round((days / 30.44) * 2) / 2;
  return `${months} months`;
}

/** "About 1 in 7", or a percentage once it is a third or more. */
function share(part: number) {
  if (part < 0.02) return "Almost none";
  if (part >= 0.3) return `About ${Math.round(part * 100)}%`;
  return `About 1 in ${Math.round(1 / part)}`;
}

const MISSING: Record<NonNullable<Outlook["missing"]>, string> = {
  received: "This shows once USCIS gives the date it received your case, usually with the first status.",
  purpose: "Tell us what this case is for, in the box below, and we'll work out when most cases like it are decided.",
  office: "The time for this kind of case depends on your local field office.",
  none: "USCIS doesn't post a separate processing time for this kind of case.",
};

/**
 * When to expect a decision: USCIS's posted time applied to this case's own received date,
 * whether the case is past the date USCIS takes questions about, and the premium-processing
 * deadline when there is one. USCIS shows none of this for a single case.
 */
export function CaseOutlook({ outlook }: { outlook: Outlook }) {
  const { offices, premium, late, real } = outlook;
  const one = offices.length === 1 ? offices[0] : null;
  const count = new Intl.NumberFormat("en-US");
  // Past the time 8 in 10 cases take, at every office listed, but not yet past USCIS's own cut-off.
  const slow = offices.length > 0 && offices.every((o) => o.elapsed > 1);

  return (
    <section aria-labelledby="outlook-title" className={appPanel}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="outlook-title" className="text-caption font-medium text-slate">
          When to expect a decision
        </h2>
        {late !== null && !premium && (
          <StatusBadge tone={late ? "warning" : slow ? "info" : "success"}>{late ? "Past normal time" : slow ? "Longer than most" : "Within normal time"}</StatusBadge>
        )}
      </div>

      {premium && (
        <div className="mt-3 flex items-start gap-3 rounded-lg bg-ice p-3">
          <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-blue">
            <Timer className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-small font-semibold text-midnight">
              {premium.daysLeft >= 0
                ? `Premium processing: USCIS should act by about ${on(premium.due)}`
                : `Premium processing: the ${premium.days} business days ended about ${on(premium.due)}`}
            </p>
            <p className="mt-0.5 text-small text-slate">
              {premium.daysLeft >= 0
                ? `${premium.daysLeft} of ${premium.days} business days left, counted from ${on(premium.startedOn)}, when the clock started. `
                : `The clock started ${on(premium.startedOn)}. `}
              In that time USCIS has to approve, deny or ask for more evidence. A request for evidence stops the clock; it starts again when USCIS gets your
              reply. Federal holidays can move the date a day or two.
            </p>
          </div>
        </div>
      )}

      {real?.soFar && (
        <>
          <p className="mt-3 text-body font-semibold text-midnight">
            {share(real.soFar.approved)} of cases like yours were approved in the next {real.soFar.days} days
          </p>
          <p className="mt-0.5 max-w-prose text-small text-slate">
            This comes from {count.format(real.soFar.waiting)} real {real.name} cases that had waited as long as yours
            {real.premium ? ", counted from the day premium processing started" : ""}.
            {!real.premium && real.soFar.switched >= 0.05 ? ` ${share(real.soFar.switched)} switched to premium processing instead.` : ""} Too few cases have waited
            longer than that for us to give a date yet. This fills in as more are decided.
            {outlook.receivedOn !== null && ` Yours was received ${on(outlook.receivedOn)}, ${waited(outlook.daysWaiting ?? 0)} ago.`}
          </p>
          {one && !premium && (
            <p className="mt-3 text-small text-slate">
              USCIS&apos;s own posted time for these cases is {one.time}, which is {on(one.by)}.
            </p>
          )}
        </>
      )}

      {real && real.half !== null && (
        <>
          <p className="mt-3 text-body font-semibold text-midnight">Half of cases like yours are approved by {on(real.half)}</p>
          <p className="mt-0.5 max-w-prose text-small text-slate">
            {real.most !== null ? `9 in 10 are approved by ${on(real.most)}. ` : ""}
            This comes from {count.format(real.cases)} real {real.name} cases, looking only at the ones that had waited as long as yours
            {real.premium ? ", counted from the day premium processing started" : ""}.
            {outlook.receivedOn !== null && ` Yours was received ${on(outlook.receivedOn)}, ${waited(outlook.daysWaiting ?? 0)} ago.`}
          </p>
          <Bar elapsed={real.elapsed} label="of the usual wait has passed" />
          {one && !premium && (
            <p className="mt-3 text-small text-slate">
              USCIS&apos;s own posted time for these cases is {one.time}, which is {on(one.by)}.
            </p>
          )}
        </>
      )}

      {!real && one && outlook.receivedOn !== null && (
        <>
          <p className="mt-3 text-body font-semibold text-midnight">
            {premium ? "Without premium processing, most" : "Most"} cases like this {one.elapsed > 1 ? "were" : "are"} decided by {on(one.by)}
          </p>
          <p className="mt-0.5 max-w-prose text-small text-slate">
            USCIS finishes 8 in 10 of these cases within {one.time}. Yours was received {on(outlook.receivedOn)}, {waited(outlook.daysWaiting ?? 0)} ago.
          </p>
          <Bar elapsed={one.elapsed} />
        </>
      )}

      {!real && offices.length > 1 && outlook.receivedOn !== null && (
        <>
          <p className="mt-3 max-w-prose text-small text-slate">
            Yours was received {on(outlook.receivedOn)}, {waited(outlook.daysWaiting ?? 0)} ago. USCIS finishes 8 in 10 of these cases within the time below, which
            depends on the office that has it.
          </p>
          <ul className="mt-3 flex flex-col gap-3">
            {offices.map((o) => (
              <li key={o.office}>
                <p className="flex flex-wrap items-baseline justify-between gap-x-3 text-small">
                  <span className="font-semibold text-midnight">{o.office}</span>
                  <span className="text-slate">
                    {o.time}, so by {on(o.by)}
                  </span>
                </p>
                <Bar elapsed={o.elapsed} />
              </li>
            ))}
          </ul>
        </>
      )}

      {outlook.missing && !premium && <p className="mt-2 max-w-prose text-small text-slate">{MISSING[outlook.missing]}</p>}
      {outlook.missing === "office" && (
        <Link href="/dashboard/processing-times" className={`${appLink} mt-2`}>
          Find your office&apos;s time
          <ArrowRight aria-hidden className="size-3.5" />
        </Link>
      )}

      {late !== null && offices[0]?.inquiry != null && (
        <div className="mt-4 border-t border-border pt-3">
          <p className="max-w-prose text-small text-slate">
            {late ? (
              <>
                <span className="font-semibold text-midnight">You can ask USCIS about this case now.</span> It takes questions about cases received before{" "}
                {on(Math.max(...offices.map((o) => o.inquiry ?? 0)))}, and yours was.
              </>
            ) : (
              <>
                <span className="font-semibold text-midnight">Too early to ask USCIS about a delay.</span> Right now it only takes questions about cases
                received before {on(Math.min(...offices.map((o) => o.inquiry ?? 0)))}. USCIS moves that date about once a month.
              </>
            )}
          </p>
          {late && (
            <Link href="/dashboard/answers/contact-uscis-about-delayed-case" className={`${appLink} mt-1.5`}>
              How to ask USCIS about a late case
              <ArrowRight aria-hidden className="size-3.5" />
            </Link>
          )}
        </div>
      )}

      {real && (
        <p className="mt-3 text-caption text-slate">
          Real cases are ones tracked through our service with USCIS&apos;s own case status data. An estimate, not a promise.
        </p>
      )}
      {!real && offices.length > 0 && (
        <p className="mt-3 text-caption text-slate">
          {outlook.category ? `USCIS category: ${outlook.category.replace(/\.$/, "")}. ` : ""}From USCIS&apos;s posted processing times, read {longDate(PT_CHECKED)}. An estimate, not
          a promise.
        </p>
      )}
    </section>
  );
}

/** How much of the usual time has gone: teal while inside it, amber once past. */
function Bar({ elapsed, label = "of that time has passed" }: { elapsed: number; label?: string }) {
  const percent = Math.round(Math.min(1, Math.max(0, elapsed)) * 100);
  const over = elapsed > 1;
  return (
    <div className="mt-2.5">
      <div
        role="progressbar"
        aria-label="Share of that time that has passed"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="h-1.5 overflow-hidden rounded-full bg-border"
      >
        <div className={`h-full rounded-full ${over ? "bg-amber" : "bg-teal"}`} style={{ width: `${Math.max(percent, 2)}%` }} />
      </div>
      <p className="mt-1 text-caption text-slate">{over ? "Longer than 8 in 10 cases take" : `${percent}% ${label}`}</p>
    </div>
  );
}

const SAMPLE_DAY = Date.UTC(2027, 0, 15);

/**
 * The same panel, blurred, for a case with no plan. The dates under the blur are stand-ins, not
 * this case's (so nothing paid for is sitting readable in the page); only the layout is real:
 * a premium block when the clock is running, one bar per office.
 */
export function CaseOutlookLocked({ outlook }: { outlook: Outlook }) {
  const sample: Outlook = {
    ...outlook,
    receivedOn: SAMPLE_DAY - 150 * 86_400_000,
    daysWaiting: 150,
    category: null,
    missing: null,
    late: null,
    real: outlook.real && { ...outlook.real, cases: 500, half: SAMPLE_DAY, soFar: null, most: SAMPLE_DAY + 20 * 86_400_000, elapsed: 0.6 },
    offices: (outlook.offices.length ? outlook.offices : [{ office: "USCIS", time: "", by: 0, elapsed: 0, inquiry: null }]).map((o) => ({
      ...o,
      time: "8 months",
      by: SAMPLE_DAY,
      elapsed: 0.6,
      inquiry: null,
    })),
    premium: outlook.premium && { ...outlook.premium, startedOn: SAMPLE_DAY - 10 * 86_400_000, due: SAMPLE_DAY, daysLeft: 7 },
  };
  return (
    <div className="relative min-h-52 overflow-hidden rounded-xl border border-border bg-white">
      <div aria-hidden inert className="pointer-events-none blur-[5px] select-none [&>section]:border-0">
        <CaseOutlook outlook={sample} />
      </div>
      <section aria-labelledby="outlook-locked-title" className="absolute inset-0 flex items-center justify-center p-4">
        <div className="max-w-xs rounded-xl border border-border bg-white p-4 text-center shadow-[0_12px_32px_-12px_rgb(16_34_61/0.25)]">
          <span aria-hidden className="mx-auto flex size-9 items-center justify-center rounded-lg bg-ice text-blue">
            <Lock className="size-4" />
          </span>
          <h2 id="outlook-locked-title" className="mt-2 text-small font-semibold text-midnight">
            When to expect a decision
          </h2>
          <p className="mt-1 text-caption text-slate">
            {outlook.real ? "When real cases like yours are approved" : "The date most cases like yours are decided by"}, whether yours is late{outlook.premium ? ", and your premium processing deadline" : ""}.
          </p>
          <a href="#alerts-title" className={`${appBtnPrimary} mt-3 w-full`}>
            Upgrade to unlock
          </a>
        </div>
      </section>
    </div>
  );
}
