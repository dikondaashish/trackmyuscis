"use client";

import { toolUsed } from "@/lib/tool-events";
import { useRef, useState } from "react";
import { calendarDay, DAY_MS } from "@/lib/filing-calendar";
import { btnPrimary, focusRing, textLink } from "@/lib/ui";

export function OptMilestones() {
  const filedInput = useRef<HTMLInputElement>(null);
  const appointmentInput = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  return (
    <section id="milestones" className="mt-5 max-w-3xl scroll-mt-28 rounded-2xl border border-blue/20 bg-ice p-5 sm:p-6">
      <h2 className="text-title text-midnight">Your OPT timeline after biometrics</h2>
      <p className="my-2 text-small text-slate">Count time since filing and since your appointment separately. Leave the appointment blank if USCIS reused your fingerprints. We don’t have enough verified appointment dates to publish a reliable filing-month average.</p>
      <form onChange={()=>setMessage("")} onSubmit={e=>{
        e.preventDefault();
        const filed = calendarDay(filedInput.current?.value ?? "");
        const appointment = calendarDay(appointmentInput.current?.value ?? "");
        const now = new Date();
        const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
        if (filed === null || filed > today || (appointment !== null && (appointment < filed || appointment > today))) {
          setMessage("Check your dates. Use a past or current receipt date and an appointment from that date through today.");
          return;
        }
        toolUsed("milestones");
        const days = (time: number) => (today-time)/DAY_MS;
        const month = new Date(filed).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
        setMessage(month + " filing. Calendar days since receipt: " + days(filed) + (appointment !== null ? ". Days since biometrics: " + days(appointment) : "") + ". Neither count predicts approval.");
      }}>
        <div className="grid gap-3 sm:grid-cols-2">
          {["filed", "appointment"].map(field=><label key={field} className="min-w-0 text-small font-medium">
            {field === "filed" ? "I-765 received date" : "Biometrics date (optional)"}
            <input type="date" ref={field === "filed" ? filedInput : appointmentInput} required={field==="filed"} min="2020-01-01" max="2099-12-31" className={`mt-1 block min-h-11 w-full min-w-0 rounded-lg border border-border bg-white px-3 ${focusRing}`} />
          </label>)}
        </div>
        <button type="submit" className={`mt-3 ${btnPrimary}`}>Count my days</button>
      </form>
      <p role="status" className="mt-3 font-medium text-midnight">{message}</p>
      <p className="text-caption text-slate">Your dates stay on this device. Use the original receipt date when checking processing times.</p>
      <a className={textLink} href="#track-receipt">Follow my I-765</a>
    </section>
  );
}
