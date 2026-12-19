"use client";

import { useEffect, useState } from "react";
import { calendarDay, excludedDay } from "@/lib/filing-calendar";
import { textLink } from "@/lib/ui";

export function ContactHours() {
  const [now, setNow] = useState<Date>();
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 60_000);
    return () => clearInterval(timer);
  }, []);
  const zone = "America/New_York";
  const parts = now ? new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(now) : [];
  const part = (key: string) => parts.find(p=>p.type === key)?.value;
  const date = calendarDay(part("year")+"-"+part("month")+"-"+part("day"));
  const hour = Number(part("hour"));
  const closed = date === null ? null : excludedDay(date);
  // Both endpoints are after any Eastern time change. Compute each offset at that time.
  function local(target: number) {
    const candidate = new Date(date! + (target+5)*3600000);
    const eastern = Number(candidate.toLocaleTimeString("en-US",{timeZone:zone,hour:"2-digit",hourCycle:"h23"}));
    return new Date(candidate.getTime()+(target-eastern)*3600000).toLocaleString("en-US",{weekday:"short",hour:"numeric",minute:"2-digit",timeZoneName:"short"});
  }
  return <section className="mt-5 max-w-3xl rounded-2xl border border-blue/20 bg-ice p-5">
    <h2 className="text-title text-midnight">Is the USCIS Contact Center open now?</h2>
    <a href="tel:+18003755283" className={textLink}>800-375-5283</a>
    <p className="text-small text-slate">Live agents normally answer Monday through Friday, 8 a.m. to 8 p.m. Eastern, except federal holidays.</p>
    {date !== null && <p className="mt-2 font-medium text-midnight">{closed ? "Outside regular hours today in Washington, DC. " + closed + "." :
      (hour>=8 && hour<20 ? "Within scheduled hours. " : "Outside scheduled hours. ") + "Today’s hours on your device: " + local(8) + " to " + local(20) + "."}</p>}
    <p className="mt-2 text-caption text-slate">This is a schedule estimate. Check <a className="underline" href="https://www.uscis.gov/contactcenter">USCIS</a> for changes. Agent availability and wait times vary.</p>
  </section>;
}
