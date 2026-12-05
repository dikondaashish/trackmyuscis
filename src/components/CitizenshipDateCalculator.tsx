"use client";

import { useId, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowRight, Plus, X } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  BREAK_TRIP_DAYS,
  dayNumber,
  daysAbroad,
  earliestFiling,
  isDate,
  isTrip,
  LONG_TRIP_DAYS,
  PATHS,
  type Answer,
  type PathId,
  type Trip,
} from "@/lib/naturalization";
import { longDate } from "@/lib/seo";
import { btnSecondary, card, field, fieldLabel, focusRing, textLink } from "@/lib/ui";

type Saved = { path: PathId; greenCard: string; married: string; spouseLater: boolean; spouseCitizen: string; trips: Trip[] };

const EMPTY: Saved = { path: "5", greenCard: "", married: "", spouseLater: false, spouseCitizen: "", trips: [] };
const KEY = "tmu:n400-dates";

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

function DateField({
  id,
  label,
  help,
  value,
  onChange,
  wide = false,
}: {
  id: string;
  label: string;
  help?: string;
  value: string;
  onChange: (v: string) => void;
  /** Take the whole row when nothing sits beside it. */
  wide?: boolean;
}) {
  return (
    <div className={`min-w-0 ${wide ? "@lg:col-span-2" : ""}`}>
      <label htmlFor={id} className={fieldLabel}>
        {label}
      </label>
      <input
        id={id}
        type="date"
        min="1950-01-01"
        max="2100-12-31"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={help ? `${id}-help` : undefined}
        className={`${field} mt-2`}
      />
      {help && (
        <p id={`${id}-help`} className="mt-2 text-small text-slate">
          {help}
        </p>
      )}
    </div>
  );
}

function TripRow({ trip, n, onChange, onRemove }: { trip: Trip; n: number; onChange: (t: Trip) => void; onRemove: () => void }) {
  const id = useId();
  const backwards = isDate(trip.left) && isDate(trip.back) && trip.back <= trip.left;
  const away = isTrip(trip) ? daysAbroad(trip) : null;
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] gap-3 py-4 first:pt-0 last:pb-0 @lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] @lg:items-end">
      <div className="col-span-2 min-w-0 @lg:col-span-1">
        <label htmlFor={`${id}-left`} className={fieldLabel}>
          Trip {n}: left the U.S.
        </label>
        <input
          id={`${id}-left`}
          type="date"
          min="1950-01-01"
          max="2100-12-31"
          value={trip.left}
          onChange={(e) => onChange({ ...trip, left: e.target.value })}
          className={`${field} mt-2`}
        />
      </div>
      <div className="min-w-0">
        <label htmlFor={`${id}-back`} className={fieldLabel}>
          Came back
        </label>
        <input
          id={`${id}-back`}
          type="date"
          min="1950-01-01"
          max="2100-12-31"
          value={trip.back}
          onChange={(e) => onChange({ ...trip, back: e.target.value })}
          aria-invalid={backwards || undefined}
          aria-describedby={`${id}-days`}
          className={`${field} mt-2`}
        />
      </div>
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove trip ${n}`}
        className={`inline-flex size-11 cursor-pointer items-center justify-center self-end rounded-lg text-slate transition-colors duration-200 hover:bg-cloud hover:text-midnight ${focusRing}`}
      >
        <X aria-hidden className="size-5" />
      </button>
      <p id={`${id}-days`} className="-mt-1 col-span-2 flex flex-wrap items-center gap-2 text-small text-slate @lg:col-span-3">
        {backwards ? (
          <span className="text-red">The day you came back has to be after the day you left.</span>
        ) : away === null ? (
          "Add both dates to count this trip."
        ) : (
          <>
            <span className="tabular-nums">{days(away)} outside the U.S.</span>
            {away >= BREAK_TRIP_DAYS ? (
              <StatusBadge tone="error">A year or more</StatusBadge>
            ) : away > LONG_TRIP_DAYS ? (
              <StatusBadge tone="warning">More than 6 months</StatusBadge>
            ) : null}
          </>
        )}
      </p>
    </li>
  );
}

const PATH_NOTE: Record<PathId, string> = {
  "5": "Most green card holders",
  "3": "Married to and living with the same U.S. citizen for 3 years",
};

function why(a: Answer): string {
  const years = PATHS[a.path].years;
  switch (a.reason) {
    case "anniversary":
      return `90 days before your ${years}-year green card anniversary on ${longDate(a.anniversary)}. USCIS accepts Form N-400 from this day.`;
    case "marriage":
      return `The day you'll have been married to a U.S. citizen for 3 years. That has to be complete when you file, even though the green card part opens on ${longDate(a.earlyOpen)}.`;
    case "presence":
      return `The first day you'll have spent ${a.need.toLocaleString("en-US")} days in the U.S. in the ${years} years before filing. Before then, your trips leave too few.`;
    case "trip":
      return `The first day your trip of a year or more no longer falls fully inside the ${years} years before filing.`;
    case "today":
      return `Your early filing date, ${longDate(a.earlyOpen)}, has passed, and your days in the U.S. and trips work for a filing today.`;
    default:
      return "";
  }
}

function Result({ a, today, inApp }: { a: Answer; today: string; inApp: boolean }) {
  const e = a.earliest;
  if (!e) {
    return (
      <p className="text-body text-midnight">
        With these trips there is no day in the next 15 years with enough time in the U.S. Check the dates you entered.
      </p>
    );
  }
  const wait = dayNumber(e.file) - dayNumber(today);
  const years = PATHS[a.path].years;
  const facts = [
    { term: `${years}-year green card anniversary`, value: longDate(a.anniversary) },
    { term: "USCIS accepts your N-400 from", value: longDate(a.earlyOpen) },
    ...(a.marriageReady ? [{ term: "3 years married to a citizen", value: longDate(a.marriageReady) }] : []),
    { term: `Days in the U.S. by ${longDate(e.file)}`, value: `${e.present.toLocaleString("en-US")} (${a.need.toLocaleString("en-US")} needed)` },
  ];
  return (
    <div className="grid gap-5">
      <div>
        <p className="text-small text-slate">Earliest day to send Form N-400</p>
        <p className="mt-1 text-h2 text-midnight tabular-nums">{longDate(e.file)}</p>
        <p className="mt-1 text-body font-semibold text-teal">{wait <= 0 ? "You can file now." : `In ${days(wait)}.`}</p>
        <p className="mt-2 max-w-2xl text-body text-slate">{why(a)}</p>
      </div>
      {e.longest > LONG_TRIP_DAYS && (
        <div className="rounded-lg border border-amber/30 bg-amber/10 p-4">
          <StatusBadge tone="warning">Long trip</StatusBadge>
          <p className="mt-2 text-body text-midnight">
            A trip of {days(e.longest)} falls in the {years} years before that date. USCIS presumes it broke your continuous residence
            unless you show you kept your home here, for example your job, your lease or home, and your family stayed in the U.S.
          </p>
          {a.clear && (
            <p className="mt-2 text-body text-midnight">
              From <strong className="font-semibold">{longDate(a.clear.file)}</strong>, no trip of more than 6 months is in the period,
              so the question doesn&apos;t come up.
            </p>
          )}
        </div>
      )}
      <dl className="grid gap-x-6 gap-y-3 @lg:grid-cols-2">
        {facts.map((f) => (
          <div key={f.term} className="border-t border-border pt-3">
            <dt className="text-small text-slate">{f.term}</dt>
            <dd className="mt-0.5 text-body font-semibold text-midnight tabular-nums">{f.value}</dd>
          </div>
        ))}
      </dl>
      <p className="text-small text-slate">
        You also need to have lived in your state for 3 months before you file. Between filing and your oath, keep living here: a trip of
        more than 6 months then counts against you too.
      </p>
      <Link href={inApp ? "/dashboard/citizenship-test" : "/citizenship-test"} className={`w-fit ${textLink}`}>
        Practice the citizenship test
        <ArrowRight aria-hidden className="size-4" />
      </Link>
    </div>
  );
}

/**
 * Enter a green card date, how you're applying and your trips abroad, and see the first day Form
 * N-400 can go in. Worked out in the browser; the dates are kept on this device so trips don't have
 * to be typed again, and never sent anywhere.
 */
/** inApp: inside the dashboard, so the test link stays in the dashboard. */
export function CitizenshipDateCalculator({ inApp = false }: { inApp?: boolean } = {}) {
  const pathName = useId();
  const greenCardId = useId();
  const marriedId = useId();
  const spouseLaterId = useId();
  const spouseCitizenId = useId();
  const raw = useSyncExternalStore(
    subscribe,
    read,
    () => "",
  );
  const today = useSyncExternalStore(noop, todayNow, () => "");
  const s = parse(raw);

  const set = (patch: Partial<Saved>) => {
    write({ ...s, ...patch });
  };
  const setTrip = (i: number, t: Trip) => set({ trips: s.trips.map((x, j) => (j === i ? t : x)) });

  const ready = today && isDate(s.greenCard) && (s.path === "5" || isDate(s.married)) && (!s.spouseLater || isDate(s.spouseCitizen));
  const answer = ready
    ? earliestFiling({
        path: s.path,
        greenCard: s.greenCard,
        trips: s.trips,
        married: s.path === "3" ? s.married : undefined,
        spouseCitizen: s.path === "3" && s.spouseLater ? s.spouseCitizen : undefined,
        today,
      })
    : null;
  const anything = raw !== "" && raw !== JSON.stringify(EMPTY);

  return (
    <div className={`${card} @container overflow-hidden`}>
      <div className="grid gap-5 p-5 sm:p-6">
        <fieldset>
          <legend className={fieldLabel}>How you&apos;re applying</legend>
          <div className="mt-2 grid gap-3 @lg:grid-cols-2">
            {(["5", "3"] as PathId[]).map((p) => (
              <label
                key={p}
                className="flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border border-border p-4 transition-colors duration-200 hover:border-blue/50 has-[:checked]:border-blue has-[:checked]:bg-ice has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue"
              >
                <input
                  type="radio"
                  name={pathName}
                  value={p}
                  checked={s.path === p}
                  onChange={() => set({ path: p })}
                  className="mt-0.5 size-5 shrink-0 cursor-pointer accent-blue focus:outline-none"
                />
                <span>
                  <span className="block text-body font-semibold text-midnight">{PATHS[p].label}</span>
                  <span className="mt-0.5 block text-small text-slate">{PATH_NOTE[p]}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-4 @lg:grid-cols-2">
          <DateField
            id={greenCardId}
            label="Green card date"
            help={'"Resident Since" on your green card. If you had a 2-year card first, use that date.'}
            value={s.greenCard}
            onChange={(v) => set({ greenCard: v })}
            wide={s.path === "5"}
          />
          {s.path === "3" && (
            <DateField id={marriedId} label="Date you married" value={s.married} onChange={(v) => set({ married: v })} />
          )}
        </div>

        {s.path === "3" && (
          <div className="grid gap-4 @lg:grid-cols-2">
            <label htmlFor={spouseLaterId} className="flex min-h-11 cursor-pointer items-center gap-3 text-small text-midnight @lg:mt-7">
              <input
                id={spouseLaterId}
                type="checkbox"
                checked={s.spouseLater}
                onChange={(e) => set({ spouseLater: e.target.checked })}
                className="size-5 shrink-0 cursor-pointer accent-blue"
              />
              My spouse became a citizen after we married
            </label>
            {s.spouseLater && (
              <DateField
                id={spouseCitizenId}
                label="Date your spouse became a citizen"
                value={s.spouseCitizen}
                onChange={(v) => set({ spouseCitizen: v })}
              />
            )}
          </div>
        )}
      </div>

      <div className="border-t border-border p-5 sm:p-6">
        <h3 className="text-title text-midnight">Trips outside the U.S.</h3>
        <p className="mt-1 max-w-2xl text-small text-slate">
          Add every trip of 24 hours or more since your green card date, and any you&apos;re planning. The days you leave and come back
          count as days in the U.S.
        </p>
        {s.trips.length > 0 && (
          <ol className="mt-5 divide-y divide-border">
            {s.trips.map((t, i) => (
              <TripRow
                key={i}
                n={i + 1}
                trip={t}
                onChange={(next) => setTrip(i, next)}
                onRemove={() => set({ trips: s.trips.filter((_, j) => j !== i) })}
              />
            ))}
          </ol>
        )}
        <button type="button" onClick={() => set({ trips: [...s.trips, { left: "", back: "" }] })} className={`mt-5 ${btnSecondary}`}>
          <Plus aria-hidden className="size-4" />
          Add a trip
        </button>
      </div>

      <div className="border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
        {answer ? (
          <Result a={answer} today={today} inApp={inApp} />
        ) : (
          <p className="text-body text-slate">
            {s.path === "3"
              ? "Enter your green card date and the date you married to see your date."
              : "Enter your green card date to see the first day you can file."}
          </p>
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
