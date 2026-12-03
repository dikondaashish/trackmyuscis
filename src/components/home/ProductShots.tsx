import { BookOpen, Check, Clock, FileText, LayoutList, Mail, Plus, Scale } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AppWindow } from "@/components/home/AppWindow";
import { DecisionBars } from "@/components/home/DemoCharts";
import { CountUp, InView } from "@/components/home/motion";
import { delay } from "@/components/home/delay";

/*
 * Pictures of the signed-in app for the homepage, drawn in code from the real dashboard and
 * case page so they stay sharp and match the product. Every value is made up and each window
 * says "Example". Each one plays in when it scrolls into view (mo-* classes, <InView>).
 * When the case page changes, change these and HeroDemo with it.
 */

const pill = "shrink-0 rounded-full px-2 py-0.5 text-caption font-medium";
const planPill = `${pill} bg-ice text-blue`;

/** The app's left sidebar, shortened. */
export function MiniSidebar() {
  const items = [
    { icon: LayoutList, label: "Cases", active: true },
    { icon: FileText, label: "Documents" },
    { icon: Scale, label: "Find a lawyer" },
  ];
  const guides = [
    { icon: BookOpen, label: "Case statuses" },
    { icon: Clock, label: "Processing times" },
  ];
  return (
    <div className="hidden w-40 shrink-0 flex-col border-r border-border bg-white p-3 md:flex">
      {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG logo inside a picture */}
      <img src="/brand/logo-primary.svg" alt="" width={112} height={19} className="mb-4 ml-1 h-auto w-28" />
      {items.map((i) => (
        <span
          key={i.label}
          className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-caption ${i.active ? "bg-ice font-semibold text-midnight" : "text-slate"}`}
        >
          <i.icon className="size-3.5" />
          {i.label}
        </span>
      ))}
      <span className="mt-3 mb-1 px-2 text-caption text-slate">Guides</span>
      {guides.map((i) => (
        <span key={i.label} className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-caption text-slate">
          <i.icon className="size-3.5" />
          {i.label}
        </span>
      ))}
    </div>
  );
}

/** Every saved case in one list, as on /dashboard. Rows arrive one by one, then a new status lands. */
export function CaseListShot() {
  const cases = [
    { title: "Green card", form: "I-485", receipt: "IOE0912345678", tone: "info" as const, status: "Actively Being Reviewed", changed: "Nov 18" },
    { title: "Work permit", form: "I-765", receipt: "IOE0923456789", tone: "success" as const, status: "Case Was Approved", changed: "Today", fresh: true },
    { title: "Travel document", form: "I-131", receipt: "IOE0934567890", tone: "warning" as const, status: "Request for Evidence Sent", changed: "Oct 30" },
  ];
  return (
    <AppWindow
      path="/dashboard"
      description="Example of the case list: three saved cases, a green card, a work permit and a travel document, each with its receipt number, latest USCIS status and the date it changed."
    >
      <InView className="bg-cloud p-3 sm:p-5">
        <div className="mo-rise flex items-end justify-between gap-3">
          <div>
            <p className="text-caption text-slate">Hi Priya</p>
            <p className="text-title text-midnight">Your cases</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg bg-blue px-2.5 py-1.5 text-caption font-semibold text-white">
            <Plus className="size-3.5" /> Add case
          </span>
        </div>
        <div className="mt-3 divide-y divide-border overflow-hidden rounded-xl border border-border bg-white">
          {cases.map((c, i) => (
            <div
              key={c.receipt}
              style={delay(150 + i * 140)}
              className={`mo-rise flex items-center justify-between gap-3 px-3 py-3 transition-colors duration-200 hover:bg-cloud sm:px-4 ${c.fresh ? "bg-teal/5" : ""}`}
            >
              <div className="min-w-0">
                <p className="truncate text-small font-semibold text-midnight">
                  {c.title} <span className="font-normal text-slate">· {c.form}</span>
                </p>
                <p className="text-caption text-slate tabular-nums">{c.receipt}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className={c.fresh ? "mo-pop" : ""} style={c.fresh ? delay(900) : undefined}>
                  <StatusBadge tone={c.tone}>{c.status}</StatusBadge>
                </span>
                <span className={`text-caption ${c.fresh ? "font-semibold text-teal" : "text-slate"}`}>Changed {c.changed}</span>
              </div>
            </div>
          ))}
        </div>
      </InView>
    </AppWindow>
  );
}

/** "When to expect a decision": USCIS's own estimate, then ours from real cases, as a chart to point at. */
export function EstimateShot() {
  return (
    <AppWindow
      path="/dashboard/cases"
      description="Example of a case's decision estimate: USCIS's posted time with how far along the case is, and our estimate from real decided cases, likely by January 14, 2027, with a chart of when similar cases were decided."
    >
      <InView className="space-y-3 bg-cloud p-3 sm:p-5">
        <div className="mo-rise rounded-xl border border-border bg-white p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-small font-semibold text-midnight">USCIS&apos;s estimate for your case</p>
            <span className={`${pill} bg-teal/10 text-teal`}>Free</span>
          </div>
          <p className="mt-2 text-small text-midnight">
            Most cases like this are decided within <span className="font-semibold">5 months</span>
          </p>
          <div className="relative mt-3 h-2 rounded-full bg-border">
            <span className="mo-grow-x absolute inset-y-0 left-0 w-[64%] rounded-full bg-teal" style={delay(300)} />
          </div>
          <div className="mt-1.5 flex justify-between text-caption text-slate">
            <span>Received Aug 29</span>
            <span>
              Day <CountUp value={96} delay={300} /> today
            </span>
            <span>5 months</span>
          </div>
        </div>

        <div className="mo-rise rounded-xl border border-blue/25 bg-white p-3 sm:p-4" style={delay(150)}>
          <div className="flex items-center justify-between gap-2">
            <p className="text-small font-semibold text-midnight">Our estimate, from real cases</p>
            <span className={planPill}>Plan</span>
          </div>
          <p className="mt-2 text-h3 text-midnight">Likely by Jan 14, 2027</p>
          <p className="mt-0.5 mb-5 text-caption text-slate">From decided cases like yours that waited as long. Point at a bar.</p>
          <DecisionBars height="h-24" />
        </div>
      </InView>
    </AppWindow>
  );
}

/** "Real cases like yours": recent decisions and where cases went after this status. */
export function RealCasesShot() {
  const recent = [
    { received: "Jul 14", decided: "Nov 21", days: 130 },
    { received: "Jul 22", decided: "Nov 25", days: 126 },
    { received: "Aug 2", decided: "Nov 28", days: 118 },
    { received: "Jul 9", decided: "Dec 1", days: 145 },
  ];
  return (
    <AppWindow
      path="/dashboard/cases"
      description="Example of real cases like yours: the most recent decided cases of the same kind with days taken, and the share of cases approved after the current status."
    >
      <InView className="space-y-3 bg-cloud p-3 sm:p-5">
        <div className="mo-rise rounded-xl border border-border bg-white p-3 sm:p-4">
          <p className="text-small font-semibold text-midnight">Recent decisions for cases like yours</p>
          <div className="mt-2 grid grid-cols-[1fr_1fr_auto_auto] text-caption [&>span]:px-2 [&>span]:py-1">
            <span className="text-slate">Received</span>
            <span className="text-slate">Decided</span>
            <span className="text-right text-slate">Days</span>
            <span className="text-slate">Outcome</span>
            {recent.flatMap((r, i) => {
              const d = delay(200 + i * 100);
              return [
                <span key={`${r.decided}-r`} style={d} className="mo-fade text-midnight tabular-nums">{r.received}</span>,
                <span key={`${r.decided}-d`} style={d} className="mo-fade text-midnight tabular-nums">{r.decided}</span>,
                <span key={`${r.decided}-n`} style={d} className="mo-fade text-right font-semibold text-midnight tabular-nums">{r.days}</span>,
                <span key={`${r.decided}-o`} style={d} className="mo-fade font-semibold text-teal">Approved</span>,
              ];
            })}
            <span className="mo-fade col-span-2 mt-1 rounded-l-md bg-ice font-semibold text-blue" style={delay(700)}>Your case</span>
            <span className="mo-fade mt-1 bg-ice text-right font-semibold text-blue tabular-nums" style={delay(700)}>96</span>
            <span className="mo-fade mt-1 rounded-r-md bg-ice text-blue" style={delay(700)}>Waiting</span>
          </div>
        </div>

        <div className="mo-rise rounded-xl border border-border bg-white p-3 sm:p-4" style={delay(150)}>
          <p className="text-small font-semibold text-midnight">What happened after this status</p>
          <div className="mt-3 space-y-3">
            {[
              { label: "Approved", share: 81, bar: "bg-teal", note: "Half by day 41" },
              { label: "Request for evidence", share: 14, bar: "bg-amber", note: "Half by day 22" },
              { label: "Something else", share: 5, bar: "bg-slate/40", note: "" },
            ].map((r, i) => (
              <div key={r.label}>
                <div className="flex items-baseline justify-between gap-2 text-caption">
                  <span className="font-semibold text-midnight">
                    {r.label} <span className="font-normal text-slate"><CountUp value={r.share} suffix="%" delay={400 + i * 150} /></span>
                  </span>
                  <span className="text-slate">{r.note}</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-cloud">
                  <span style={{ width: `${r.share}%`, ...delay(400 + i * 150) }} className={`mo-grow-x block h-full rounded-full ${r.bar}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </InView>
    </AppWindow>
  );
}

/** The status email a plan sends, as it lands. */
export function EmailShot() {
  return (
    <AppWindow
      path=""
      description="Example of the email sent when USCIS changes a case's status: the case name, the status before and now, and a link to the case."
    >
      <InView className="bg-cloud p-3 sm:p-5">
        <div className="mo-rise flex items-center gap-2 border-b border-border pb-3">
          <span className="relative flex size-8 items-center justify-center rounded-full bg-midnight text-caption font-semibold text-white">
            T
            <span className="mo-pop absolute -top-0.5 -right-0.5 size-2.5 rounded-full border-2 border-cloud bg-blue" style={delay(600)} />
          </span>
          <div className="min-w-0">
            <p className="truncate text-small font-semibold text-midnight">New status for your Work permit</p>
            <p className="text-caption text-slate">TrackMyUSCIS · 7:42 AM</p>
          </div>
          <Mail className="mo-pop ml-auto size-4 text-blue" style={delay(500)} />
        </div>
        <div className="mo-rise mt-3 rounded-xl border border-border bg-white p-3 sm:p-4" style={delay(200)}>
          <p className="text-caption text-slate">USCIS updated your case Work permit (IOE•••••5678).</p>
          <div className="mt-3 rounded-lg bg-ice p-3">
            <p className="text-caption text-slate line-through decoration-slate/50">Before: Case Is Being Actively Reviewed By USCIS</p>
            <p className="mt-1 text-caption text-slate">Now</p>
            <p className="mo-type text-small font-semibold text-midnight" style={delay(700)}>
              Case Was Approved
            </p>
          </div>
          <span className="mo-pop mt-3 inline-flex rounded-lg bg-blue px-3 py-1.5 text-caption font-semibold text-white" style={delay(1300)}>
            See your case
          </span>
        </div>
      </InView>
    </AppWindow>
  );
}

/** The plan for a late case: the steps that usually help, in order, ticked off one by one. */
export function LatePlanShot() {
  const steps = [
    "Ask USCIS about the delay",
    "Ask for an expedite if you qualify",
    "Ask your member of Congress to inquire",
    "Ask the CIS Ombudsman for help",
  ];
  return (
    <AppWindow
      path="/dashboard/cases"
      description="Example of the late-case plan: a case past USCIS's normal time and the four steps that usually help, in order."
    >
      <InView className="bg-cloud p-3 sm:p-5">
        <div className="mo-rise rounded-xl border border-border bg-white p-3 sm:p-4">
          <StatusBadge tone="warning">Taking longer than normal</StatusBadge>
          <p className="mt-2 text-caption text-slate">
            USCIS has had it for <CountUp value={214} suffix=" days" />. The time it posts for this kind of case is 6 months.
          </p>
          <ol className="mt-3 space-y-2">
            {steps.map((s, i) => (
              <li
                key={s}
                style={delay(250 + i * 180)}
                className="mo-rise flex items-center gap-2.5 rounded-lg border border-border px-2.5 py-2 transition-colors duration-200 hover:border-blue/40 hover:bg-ice/50"
              >
                <span className="relative flex size-5 shrink-0 items-center justify-center rounded-full bg-ice text-caption font-semibold text-blue">
                  {i === 0 ? (
                    <span className="mo-pop flex size-5 items-center justify-center rounded-full bg-teal text-white" style={delay(1200)}>
                      <Check className="size-3" />
                    </span>
                  ) : (
                    i + 1
                  )}
                </span>
                <span className="text-caption text-midnight">{s}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-caption text-slate">With the official links and letters you can copy.</p>
        </div>
      </InView>
    </AppWindow>
  );
}
