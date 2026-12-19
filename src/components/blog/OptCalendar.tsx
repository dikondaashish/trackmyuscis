"use client";

import { toolUsed } from "@/lib/tool-events";
import { useState } from "react";
import { DAY_MS, excludedDay, optWindow } from "@/lib/filing-calendar";
import { btnPrimary, focusRing, textLink } from "@/lib/ui";

function format(day: number) {
  return new Date(day).toLocaleDateString("en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
}

function Breakdown({ start, end }: { start: number; end: number }) {
  let count = 0;
  const rows = [];
  for (let day = start + DAY_MS; day <= end; day += DAY_MS) {
    const reason = excludedDay(day);
    rows.push(<li key={day} className="flex flex-wrap justify-between gap-x-3 border-b border-border py-1">
      <span>{format(day)}</span><span className={reason ? "text-slate" : "font-semibold text-midnight"}>{reason ?? "Day " + ++count}</span>
    </li>);
  }
  return <details><summary className="cursor-pointer py-3 font-semibold text-blue">See all days and exclusions</summary>
    <ol className="max-h-64 overflow-y-auto pr-2 text-small tabular-nums" tabIndex={0} aria-label="Daily count">{rows}</ol></details>;
}

export function OptCalendar({ kind }: { kind: "premium" | "stem" }) {
  const stem = kind === "stem";
  const [date, setDate] = useState("");
  const [result, setResult] = useState<ReturnType<typeof optWindow>>(null);
  const [today, setToday] = useState(0);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  function clear() { setResult(null); setError(""); }
  return (
    <section id="calculator" aria-labelledby="calendar-title" className="mt-5 max-w-3xl scroll-mt-28 rounded-2xl border border-blue/20 bg-ice p-5 sm:p-6">
      <h2 id="calendar-title" className="text-title text-midnight">{stem ? "STEM OPT 180-day countdown" : "OPT premium processing calculator"}</h2>
      <p className="mt-2 text-small text-slate">{stem
        ? "For a timely filed STEM extension that is still pending. Day one is the day after your current OPT card expires. The automatic extension ends earlier if USCIS decides the case."
        : "Estimate the 30th business day for an eligible OPT or STEM OPT I-765. Use the latest confirmed premium clock start, including any restart after a response to USCIS."}</p>
      <form className="mt-4" onSubmit={event => {
        event.preventDefault();
        const now = new Date();
        const current = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
        const r = optWindow(kind, date, current);
        if (!r || (!stem && r.start > current)) {
          setError("Use a valid date" + (stem ? "." : " on or before today.")); return;
        }
        if (!confirmed) {
          setError(stem ? "If you are unsure about eligibility or filing dates, check with your DSO before relying on an extension." : "Check the latest USCIS notice first. A request for evidence or notice of intent to deny can reset the period.");
          return;
        }
        setToday(current); setResult(r); setError(""); toolUsed(kind);
      }}>
        <label className="block text-small font-semibold text-midnight" htmlFor="opt-start">{stem ? "Current OPT EAD expiration date" : "USCIS premium clock start date"}</label>
        <input id="opt-start" type="date" required min="2025-01-01" max="2099-12-31" className={`mt-1 block min-h-11 w-full min-w-0 rounded-lg border border-border bg-white px-3 text-midnight sm:max-w-xs ${focusRing}`}
          value={date} onChange={e => {setDate(e.target.value); clear();}} />
        <label className="my-3 flex items-start gap-2 text-small text-midnight">
          <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-blue" checked={confirmed} onChange={e=>{setConfirmed(e.target.checked);clear();}} />
          {stem ? "I filed the STEM extension on time and it is still pending." : "I confirmed the start date and the clock is running."}
        </label>
        <button className={btnPrimary} type="submit">{stem ? "Calculate day 180" : "Calculate day 30"}</button>
        <span className="mt-2 block text-caption text-slate">Your date stays in this browser. No account needed.</span>
      </form>
      {error && <p role="alert" className="mt-3 text-small font-semibold text-midnight">{error}</p>}
      <div role="status" aria-live="polite" aria-atomic="true">
        {result && <div className="mt-4 rounded-xl border border-border bg-white p-4">
          <p className="text-small font-medium text-slate">{stem ? "Day 180 if the case stays pending" : "Estimated 30th business day"}</p>
          <p className="mt-1 text-title text-midnight">{format(result.end)}</p>
          <p className="mt-2 text-small text-midnight">{today > result.end ? (stem ? "Day 180 has passed. Do not rely on this automatic extension to work. Contact your DSO." : "The estimated date has passed. Review your notices and confirm your clock with USCIS.")
            : today === result.end ? "That date is today."
            : today < result.start ? "The period would begin on " + format(result.start + DAY_MS) + "."
            : result.remaining + (stem ? " calendar days" : " business days") + " left after today."}</p>
          {stem && <p className="mt-2 text-small text-slate">Day 181 falls on {format(result.end + DAY_MS)}. This count cannot establish your permission to work.</p>}
          <a href="#track-receipt" className={textLink}>Track my I-765 for free</a>
        </div>}
      </div>
      {!stem && result && <Breakdown start={result.start} end={result.end}/>}
      <p className="mt-3 text-caption text-slate">{stem ? <>Confirm eligibility and dates with your designated school official (DSO) and <a className="underline" href="https://www.uscis.gov/opt">USCIS</a>.</>
        : <>Counting starts the day after the start date. We skip weekends, <a className="underline" href="https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/">observed federal holidays</a> and known national closures. Other closures can change the date. USCIS action can include a request for evidence. Approval and delivery dates are separate.</>}</p>
    </section>
  );
}
