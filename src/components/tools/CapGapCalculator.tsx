"use client";

import { useId, useState } from "react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { capGap, type CapGap } from "@/lib/h1b-dates";
import { isDate } from "@/lib/opt-dates";
import { card } from "@/lib/ui";
import { DateField, Facts, Points, longDate } from "./ToolBits";

/** What the H-1B cap-gap gives an F-1 student on OPT or STEM OPT. */
export function CapGapCalculator() {
  const optId = useId();
  const startId = useId();
  const filedId = useId();
  const [optEnd, setOptEnd] = useState("");
  const [start, setStart] = useState("");
  const [filed, setFiled] = useState("");

  const g = isDate(optEnd) && isDate(start) ? capGap(optEnd, start, isDate(filed) ? filed : undefined) : null;

  return (
    <div className={`${card} @container overflow-hidden`}>
      <div className="grid gap-4 p-5 sm:p-6 @lg:grid-cols-3">
        <DateField id={optId} label="OPT or STEM OPT ends" value={optEnd} onChange={setOptEnd} help="The end date on your work permit." />
        <DateField id={startId} label="H-1B start date" value={start} onChange={setStart} help="On the petition. Usually October 1." />
        <DateField id={filedId} label="Petition filed on" optional value={filed} onChange={setFiled} help="Leave empty if it isn't filed yet." />
      </div>

      <div className="grid gap-6 border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
        {g ? (
          <>
            <Answer g={g} />
            <Points
              title="The cap-gap only applies if"
              items={[
                "The petition is cap-subject (not from a cap-exempt employer such as many universities).",
                "It's based on a registration selected for you, and filed from April 1.",
                "It asks for a change of status to H-1B, not consular processing abroad.",
              ]}
            />
            <Points
              title="Good to know"
              items={[
                "It's automatic: no form and no new work permit. Your DSO gives you an updated I-20 as proof.",
                "Don't leave the U.S. while the petition is pending: it abandons the change of status.",
                "If the petition is denied, withdrawn or rejected, the cap-gap ends and you have 60 days to leave or change status.",
              ]}
            />
          </>
        ) : (
          <p className="text-body text-slate">Enter your OPT end date and your H-1B start date to see what the cap-gap gives you.</p>
        )}
      </div>
    </div>
  );
}

function Answer({ g }: { g: CapGap }) {
  switch (g.kind) {
    case "no-gap":
      return <Verdict tone="success" badge="No gap" text="Your OPT lasts until your H-1B starts, so you don't need the cap-gap." />;
    case "deadlines":
      return (
        <div className="grid gap-4">
          <Verdict tone="info" badge="Not filed yet" text="When the petition is filed decides what the cap-gap gives you." />
          <Facts
            items={[
              { term: "Filed by this day: keep working", value: longDate(g.workIfFiledBy) },
              { term: "Filed by this day: stay, but no work", value: longDate(g.statusIfFiledBy) },
              { term: "Cap-gap lasts until", value: longDate(g.until) },
            ]}
          />
        </div>
      );
    case "work":
      return (
        <div className="grid gap-4">
          <Verdict tone="success" badge="Keep working" text="It was filed while your OPT was valid, so your F-1 status and work permission continue." />
          <Facts items={[{ term: "Until", value: longDate(g.until) }]} />
        </div>
      );
    case "status-only":
      return (
        <div className="grid gap-4">
          <Verdict
            tone="warning"
            badge="Stay, but no work"
            text="It was filed after your OPT ended, in the 60 days after it. Your F-1 status continues, but you can't work until the H-1B starts."
          />
          <Facts
            items={[
              { term: "Stop working from", value: longDate(g.stopWork) },
              { term: "Status continues until", value: longDate(g.until) },
            ]}
          />
        </div>
      );
    case "too-late":
      return (
        <Verdict
          tone="warning"
          badge="Cap-gap doesn't apply"
          text={`It was filed after the 60 days after your OPT ended (${longDate(g.graceEnded)}). Talk to an immigration lawyer about your options.`}
        />
      );
  }
}

function Verdict({ tone, badge, text }: { tone: "success" | "warning" | "info"; badge: string; text: string }) {
  return (
    <div>
      <StatusBadge tone={tone}>{badge}</StatusBadge>
      <p className="mt-2 text-body text-midnight">{text}</p>
    </div>
  );
}
