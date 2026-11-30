import Link from "next/link";
import { ArrowRight, Lock, Timer } from "lucide-react";
import type { CaseOutlook as Outlook } from "@/lib/case-outlook";
import { PT_CHECKED } from "@/lib/processing-times";
import { longDate } from "@/lib/seo";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { appBtnPrimary, appLink, appPanel } from "@/lib/ui";
import { InView, SplitBar } from "@/components/app/charts/Pieces";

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
  const { offices, premium, late, real } = outlook;
  const one = offices.length === 1 ? offices[0] : null;
  const count = new Intl.NumberFormat("en-US");
  // The day USCIS takes questions from: the latest across offices once late, else the earliest.
  const days = offices.map((o) => o.inquiry).filter((d): d is number => d !== null);
  const asked = late === null || !days.length ? null : late ? Math.max(...days) : Math.min(...days);
  // Past the time 8 in 10 cases take, at every office listed, but not yet past USCIS's own cut-off.
  const slow = offices.length > 0 && offices.every((o) => o.elapsed > 1);

  return (
    <section aria-labelledby="outlook-title" className={appPanel}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="outlook-title" className="text-caption font-medium text-slate">
          Estimate for your case
        </h3>
        {late !== null && !premium && (
          <StatusBadge tone={late ? "warning" : slow ? "info" : "success"}>
            {late ? "Past normal time" : slow ? "Longer than most" : "Within normal time"}
          </StatusBadge>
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
              In that time USCIS has to approve, deny or ask for more evidence. It is not a promise of approval. A request for evidence pauses the clock.
            </p>
          </div>
        </div>
      )}

      {real?.soFar && (
        <>
          <p className="mt-3 text-body font-semibold text-midnight">
            {1 - real.soFar.approved - real.soFar.switched >= 0.5 ? "Most cases like yours were still waiting" : "No clear date yet for cases like yours"}{" "}
            {real.soFar.days} days later
          </p>
          <p className="mt-0.5 max-w-prose text-small text-slate">
            We can&apos;t give a date yet: too few cases have waited longer than yours. One will show here as more are decided.
          </p>
          <Outcomes soFar={real.soFar} premium={real.premium} />
        </>
      )}

      {real && real.half !== null && (
        <>
          <p className="mt-3 text-body font-semibold text-midnight">Half of cases like yours are approved by {on(real.half)}</p>
          <p className="mt-0.5 max-w-prose text-small text-slate">
            {real.most !== null ? `9 in 10 by ${on(real.most)}. ` : ""}Based on what happened to real cases after they had waited as long as yours.
          </p>
          <Bar elapsed={real.elapsed} label="of the usual wait has passed" />
        </>
      )}

      {!real && one && outlook.receivedOn !== null && (
        <>
          <p className="mt-3 text-body font-semibold text-midnight">
            {premium ? "Without premium processing, most" : "Most"} cases like this {one.elapsed > 1 ? "were" : "are"} decided by {on(one.by)}
          </p>
          <p className="mt-0.5 max-w-prose text-small text-slate">USCIS finishes 8 in 10 of these cases within {one.time}.</p>
          <Bar elapsed={one.elapsed} />
        </>
      )}

      {!real && offices.length > 1 && outlook.receivedOn !== null && (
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
      )}

      {outlook.missing && !premium && <p className="mt-2 max-w-prose text-small text-slate">{MISSING[outlook.missing]}</p>}
      {outlook.missing === "office" && (
        <Link href="/dashboard/processing-times" className={`${appLink} mt-2`}>
          Find your office&apos;s time
          <ArrowRight aria-hidden className="size-3.5" />
        </Link>
      )}

      {(outlook.receivedOn !== null || asked !== null) && (
        <dl className="mt-4 divide-y divide-border border-t border-border text-small">
          {outlook.receivedOn !== null && (
            <Fact label="Received">
              {on(outlook.receivedOn)} · {waited(outlook.daysWaiting ?? 0)} ago
            </Fact>
          )}
          {real && one && !premium && (
            <Fact label="USCIS's posted time">
              {one.time} · {on(one.by)}
            </Fact>
          )}
          {asked !== null && (
            <Fact label="Ask USCIS about a delay" hint={late ? undefined : "USCIS moves this date about once a month."}>
              {late ? (
                <Link href="/dashboard/answers/contact-uscis-about-delayed-case" className="font-medium text-blue underline-offset-2 hover:underline">
                  You can now. See how
                </Link>
              ) : (
                <>Not yet · only cases received before {on(asked)}</>
              )}
            </Fact>
          )}
        </dl>
      )}

      {(real || offices.length > 0) && (
        <p className="mt-3 text-caption text-slate">
          {real
            ? `From ${count.format(real.soFar ? real.soFar.waiting : real.cases)} real ${real.name} cases that had waited as long as yours${real.premium ? ", counted from the premium start" : ""}.`
            : `From USCIS's posted processing times, read ${longDate(PT_CHECKED)}.`}{" "}
          An estimate, not a promise.
        </p>
      )}
    </section>
  );
}

/** One line of the facts list: label on the left, value on the right. */
function Fact({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 py-2">
      <dt className="text-slate">{label}</dt>
      <dd className="font-medium text-midnight">{children}</dd>
      {hint && <dd className="w-full text-caption text-slate">{hint}</dd>}
    </div>
  );
}

/** What happened to the real cases: one bar split into approved, switched to premium and still waiting. */
function Outcomes({ soFar, premium }: { soFar: NonNullable<NonNullable<Outlook["real"]>["soFar"]>; premium: boolean }) {
  const parts = [
    { label: "Approved", value: soFar.approved, color: "#087F79" },
    ...(premium ? [] : [{ label: "Switched to premium", value: soFar.switched, color: "#285AC7" }]),
    { label: "Still waiting", value: Math.max(0, 1 - soFar.approved - (premium ? 0 : soFar.switched)), color: "#DDE6F0" },
  ];
  const shown = parts.filter((p) => p.value >= 0.005);
  return (
    <div className="mt-3">
      <SplitBar parts={parts} label="What happened to cases like yours" format="pct" />
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-caption text-slate">
        {shown.map((p) => (
          <li key={p.label} className="inline-flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-full" style={{ background: p.color }} />
            <span>
              <span className="font-semibold text-midnight">{Math.round(p.value * 100)}%</span> {p.label.toLowerCase()}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** How much of the usual time has gone: teal while inside it, amber once past. It fills in on view. */
function Bar({ elapsed, label = "of that time has passed" }: { elapsed: number; label?: string }) {
  const percent = Math.round(Math.min(1, Math.max(0, elapsed)) * 100);
  const over = elapsed > 1;
  return (
    <InView className="mt-3">
      <div
        role="progressbar"
        aria-label="Share of that time that has passed"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="relative h-2 overflow-hidden rounded-full bg-border"
      >
        <div className={`grow-on-view h-full rounded-full ${over ? "bg-amber" : "bg-teal"}`} style={{ width: `${Math.max(percent, 2)}%` }} />
      </div>
      <div className="mt-1.5 flex justify-between text-caption text-slate">
        <span>{over ? "Longer than 8 in 10 cases take" : `${percent}% ${label}`}</span>
        {!over && <span className="tabular-nums">{100 - percent}% to go</span>}
      </div>
    </InView>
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
          <h3 id="outlook-locked-title" className="mt-2 text-small font-semibold text-midnight">
            When to expect a decision
          </h3>
          <p className="mt-1 text-caption text-slate">
            {outlook.real ? "When real cases like yours are approved" : "The date most cases like yours are decided by"}, whether yours is late
            {outlook.premium ? ", and your premium processing deadline" : ""}.
          </p>
          <a href="#alerts-title" className={`${appBtnPrimary} mt-3 w-full`}>
            Upgrade to unlock
          </a>
        </div>
      </section>
    </div>
  );
}
