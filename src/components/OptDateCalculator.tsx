"use client";

import { useId, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { isDate, optPlan, OPT_RULES, windowState, type OptPlan } from "@/lib/opt-dates";
import { longDate } from "@/lib/seo";
import { card, field, fieldLabel, focusRing, textLink } from "@/lib/ui";

type Saved = { programEnd: string; start: string; stem: boolean };

const EMPTY: Saved = { programEnd: "", start: "", stem: false };
const KEY = "tmu:opt-dates";

/** What is typed lives in this browser only (localStorage); nothing is sent anywhere. */
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  window.addEventListener("storage", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", fn);
  };
};
// When storage is blocked, the dates are kept here until the page is closed.
let memory = "";
const read = () => {
  try {
    return localStorage.getItem(KEY) ?? "";
  } catch {
    return memory;
  }
};
const write = (value: Saved | null) => {
  memory = value ? JSON.stringify(value) : "";
  try {
    if (memory) localStorage.setItem(KEY, memory);
    else localStorage.removeItem(KEY);
  } catch {
    // Blocked storage: `memory` above still holds the dates for this page.
  }
  listeners.forEach((fn) => fn());
};
const parse = (raw: string): Saved => {
  try {
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<Saved>) } : EMPTY;
  } catch {
    return EMPTY;
  }
};

/** Today in the visitor's own time zone; empty while prerendering so nothing date-dependent renders on the server. */
const todayNow = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const noop = () => () => {};

const days = (n: number) => `${n.toLocaleString("en-US")} ${n === 1 ? "day" : "days"}`;
const range = (a: string, b: string) => `${longDate(a)} to ${longDate(b)}`;

/** One line saying whether a filing window is open today. */
function WindowNote({ today, opens, closes }: { today: string; opens: string; closes: string }) {
  const w = windowState(today, opens, closes);
  if (w.state === "before") return <StatusBadge tone="info">Opens in {days(w.days)}</StatusBadge>;
  if (w.state === "open")
    return <StatusBadge tone="success">{w.days === 0 ? "Open: last day today" : `Open now: ${days(w.days)} left`}</StatusBadge>;
  return <StatusBadge tone="warning">Closed {days(w.days)} ago</StatusBadge>;
}

function Facts({ items }: { items: { term: string; value: string }[] }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 @lg:grid-cols-2">
      {items.map((f) => (
        <div key={f.term} className="border-t border-border pt-3">
          <dt className="text-small text-slate">{f.term}</dt>
          <dd className="mt-0.5 text-body font-semibold text-midnight tabular-nums">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Result({ p, today, chosen, stem, inApp }: { p: OptPlan; today: string; chosen: boolean; stem: boolean; inApp: boolean }) {
  const r = OPT_RULES;
  return (
    <div className="grid gap-8">
      <div>
        <p className="text-small text-slate">File Form I-765 for OPT</p>
        <p className="mt-1 text-h3 text-midnight tabular-nums">{range(p.fileOpens, p.fileCloses)}</p>
        <div className="mt-2">
          <WindowNote today={today} opens={p.fileOpens} closes={p.fileCloses} />
        </div>
        <p className="mt-3 max-w-2xl text-body text-slate">
          From {r.fileBefore} days before your program end date to {r.fileAfter} days after it. USCIS also has to receive it within{" "}
          {r.dsoDays} days of the day your DSO enters the OPT recommendation in SEVIS, so file soon after you get your new I-20.
        </p>
      </div>

      {p.startOutside && (
        <div className="rounded-lg border border-amber/30 bg-amber/10 p-4">
          <StatusBadge tone="warning">Start date</StatusBadge>
          <p className="mt-2 text-body text-midnight">
            You can only ask for a start date from {range(p.startEarliest, p.startLatest)}. The dates below use the date you entered;
            pick one in that range.
          </p>
        </div>
      )}

      <div>
        <h3 className="text-title text-midnight">Your OPT</h3>
        <div className="mt-3">
          <Facts
            items={[
              { term: chosen ? "Start date" : "Earliest start date", value: longDate(p.start) },
              { term: "Last day of OPT", value: longDate(p.optEnd) },
              { term: "90th day without a job, if you have none from the start", value: longDate(p.unemployedLast) },
              { term: `${r.departDays} days after OPT ends`, value: longDate(p.departBy) },
            ]}
          />
        </div>
        <p className="mt-3 max-w-2xl text-small text-slate">
          {chosen ? "" : `You can ask for any start date up to ${longDate(p.startLatest)}. `}
          If USCIS approves after your start date, OPT starts on the approval day and still can&apos;t run past {longDate(p.finishBy)}, 14
          months after your program ends. Days without a job count only after OPT starts.
        </p>
      </div>

      {stem && (
        <div>
          <h3 className="text-title text-midnight">STEM OPT extension</h3>
          <p className="mt-3 text-small text-slate">File Form I-765 for STEM OPT</p>
          <p className="mt-1 text-body font-semibold text-midnight tabular-nums">{range(p.stem.fileOpens, p.stem.fileBy)}</p>
          <div className="mt-2">
            <WindowNote today={today} opens={p.stem.fileOpens} closes={p.stem.fileBy} />
          </div>
          <div className="mt-4">
            <Facts
              items={[
                { term: "STEM OPT runs", value: range(p.stem.start, p.stem.end) },
                { term: "You can keep working while it's pending until", value: longDate(p.stem.pendingUntil) },
                { term: "Validation reports to your DSO", value: p.stem.reports.map(longDate).join(", ") },
                { term: "First Form I-983 self-evaluation", value: longDate(p.stem.evaluation) },
                { term: "Days without a job, OPT and STEM together", value: `${r.stemUnemployment} at most` },
                { term: `${r.departDays} days after STEM OPT ends`, value: longDate(p.stem.departBy) },
              ]}
            />
          </div>
          <p className="mt-3 max-w-2xl text-small text-slate">
            File before your OPT ends and within {r.stemDsoDays} days of your DSO&apos;s STEM recommendation. Working on past your OPT end
            date only applies to the same employer, and only while USCIS hasn&apos;t decided. Each report and evaluation is due within 10
            days of its date, and a final evaluation is due when STEM OPT ends.
          </p>
        </div>
      )}

      {!inApp && (
        <Link href="/blog/opt-processing-time-2026" className={`w-fit ${textLink}`}>
          How long OPT approval takes
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      )}
    </div>
  );
}

/**
 * Enter the program end date from the I-20 (and, if you have one in mind, the OPT start date) and
 * see every OPT and STEM OPT deadline. Worked out in the browser; the dates stay on this device.
 */
/** inApp: inside the dashboard, so no link out to the blog. */
export function OptDateCalculator({ inApp = false }: { inApp?: boolean } = {}) {
  const endId = useId();
  const startId = useId();
  const stemId = useId();
  const raw = useSyncExternalStore(subscribe, read, () => "");
  const today = useSyncExternalStore(noop, todayNow, () => "");
  const s = parse(raw);
  const set = (patch: Partial<Saved>) => write({ ...s, ...patch });

  const plan = today && isDate(s.programEnd) ? optPlan(s.programEnd, isDate(s.start) ? s.start : undefined) : null;
  const anything = raw !== "" && raw !== JSON.stringify(EMPTY);

  return (
    <div className={`${card} @container overflow-hidden`}>
      <div className="grid gap-5 p-5 sm:p-6">
        <div className="grid gap-4 @lg:grid-cols-2">
          <div className="min-w-0">
            <label htmlFor={endId} className={fieldLabel}>
              Program end date
            </label>
            <input
              id={endId}
              type="date"
              min="2000-01-01"
              max="2100-12-31"
              value={s.programEnd}
              onChange={(e) => set({ programEnd: e.target.value })}
              aria-describedby={`${endId}-help`}
              className={`${field} mt-2`}
            />
            <p id={`${endId}-help`} className="mt-2 text-small text-slate">
              The date on your Form I-20. Ask your DSO if you finish earlier.
            </p>
          </div>
          <div className="min-w-0">
            <label htmlFor={startId} className={fieldLabel}>
              OPT start date <span className="font-normal text-slate">(optional)</span>
            </label>
            <input
              id={startId}
              type="date"
              min="2000-01-01"
              max="2100-12-31"
              value={s.start}
              onChange={(e) => set({ start: e.target.value })}
              aria-describedby={`${startId}-help`}
              aria-invalid={plan?.startOutside || undefined}
              className={`${field} mt-2`}
            />
            <p id={`${startId}-help`} className="mt-2 text-small text-slate">
              {plan ? `Any day from ${range(plan.startEarliest, plan.startLatest)}.` : "The day you want OPT to begin."}
            </p>
          </div>
        </div>
        <label htmlFor={stemId} className="flex min-h-11 w-fit cursor-pointer items-center gap-3 text-body text-midnight">
          <input
            id={stemId}
            type="checkbox"
            checked={s.stem}
            onChange={(e) => set({ stem: e.target.checked })}
            className="size-5 shrink-0 cursor-pointer accent-blue"
          />
          Show STEM OPT extension dates
        </label>
      </div>

      <div className="border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
        {plan ? (
          <Result p={plan} today={today} chosen={isDate(s.start)} stem={s.stem} inApp={inApp} />
        ) : (
          <p className="text-body text-slate">Enter your program end date to see your OPT dates.</p>
        )}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border pt-4">
          <p className="text-small text-slate">Your dates stay in this browser. Nothing is sent to us.</p>
          {anything && (
            <button
              type="button"
              onClick={() => write(null)}
              className={`no-print inline-flex min-h-11 cursor-pointer items-center rounded text-small font-medium text-slate transition-colors duration-200 hover:text-midnight ${focusRing}`}
            >
              Clear my dates
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
