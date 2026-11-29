import Link from "next/link";
import { ArrowRight, Check, Lock, Timer } from "lucide-react";
import type { CaseOutlook as Outlook } from "@/lib/case-outlook";
import { PT_CHECKED } from "@/lib/processing-times";
import { longDate } from "@/lib/seo";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { appLink, appPanel } from "@/lib/ui";

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const on = (t: number) => day.format(t);

function waited(days: number) {
  if (days < 60) return `${days} ${days === 1 ? "day" : "days"}`;
  const months = Math.round((days / 30.44) * 2) / 2;
  return `${months} months`;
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
  const { offices, premium, late } = outlook;
  const one = offices.length === 1 ? offices[0] : null;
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

      {one && outlook.receivedOn !== null && (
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

      {offices.length > 1 && outlook.receivedOn !== null && (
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

      {offices.length > 0 && (
        <p className="mt-3 text-caption text-slate">
          {outlook.category ? `USCIS category: ${outlook.category.replace(/\.$/, "")}. ` : ""}From USCIS&apos;s posted processing times, read {longDate(PT_CHECKED)}. An estimate, not
          a promise.
        </p>
      )}
    </section>
  );
}

/** How much of the usual time has gone: teal while inside it, amber once past. */
function Bar({ elapsed }: { elapsed: number }) {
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
      <p className="mt-1 text-caption text-slate">{over ? "Longer than 8 in 10 cases take" : `${percent}% of that time has passed`}</p>
    </div>
  );
}

const LOCKED = [
  "The date most cases like yours are decided by",
  "Whether your case is past normal time, and when you can ask USCIS about it",
  "Your premium processing deadline, while that clock is running",
];

/** Shown in place of the panel when the case has no plan and there is something to show once it does. */
export function CaseOutlookLocked() {
  return (
    <section aria-labelledby="outlook-title" className={appPanel}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="outlook-title" className="text-caption font-medium text-slate">
          When to expect a decision
        </h2>
        <span className="inline-flex items-center gap-1 rounded-full bg-ice px-2 text-caption leading-5 font-medium text-blue">
          <Lock aria-hidden className="size-3" />
          With a plan
        </span>
      </div>
      <p className="mt-2 text-small font-semibold text-midnight">We&apos;ve worked this out for your case.</p>
      <ul className="mt-2 flex flex-col gap-1.5">
        {LOCKED.map((item) => (
          <li key={item} className="flex items-start gap-2 text-small text-slate">
            <Check aria-hidden className="mt-0.5 size-3.5 shrink-0 text-teal" strokeWidth={2.5} />
            {item}
          </li>
        ))}
      </ul>
      <a href="#alerts-title" className={`${appLink} mt-3`}>
        Turn on alerts to see it
        <ArrowRight aria-hidden className="size-3.5" />
      </a>
    </section>
  );
}
