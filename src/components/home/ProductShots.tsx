import { BookOpen, Check, Clock, FileText, LayoutList, Mail, Plus, Scale } from "lucide-react";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { AppWindow } from "@/components/home/AppWindow";

/*
 * Pictures of the signed-in app for the homepage, drawn in code from the real dashboard and
 * case page so they stay sharp and match the product. Every value is made up and each window
 * says "Example". When the case page changes, change these with it.
 */

const pill = "shrink-0 rounded-full px-2 py-0.5 text-caption font-medium";
const planPill = `${pill} bg-ice text-blue`;
const tile = "rounded-xl border border-border bg-white p-3";

/** The app's left sidebar, shortened. */
function MiniSidebar() {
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

/** The four steps most cases of a form go through, with the current one marked. */
function MiniSteps({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="grid grid-cols-4 gap-1">
      {steps.map((s, i) => {
        const done = i < current;
        const here = i === current;
        return (
          <li key={s} className="relative flex flex-col items-center text-center">
            {i > 0 && (
              <span className={`absolute top-3 right-1/2 h-0.5 w-full -translate-y-1/2 ${i <= current ? "bg-teal" : "bg-border"}`} />
            )}
            <span
              className={`relative z-10 flex size-6 items-center justify-center rounded-full text-caption font-semibold ${
                done ? "bg-teal text-white" : here ? "bg-blue text-white" : "border border-border bg-white text-slate"
              }`}
            >
              {done ? <Check className="size-3.5" /> : i + 1}
            </span>
            <span className={`mt-1.5 text-caption ${here ? "font-semibold text-midnight" : "text-slate"}`}>{s}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** Hero: one saved case's page, with the email a plan sends floating beside it. */
export function HeroShot() {
  return (
    <div className="relative">
      <AppWindow
        path="/dashboard/cases"
        description="Example of a saved case in TrackMyUSCIS: a work permit with its current USCIS status, our predicted decision month, USCIS's usual time, days with USCIS and the case's steps."
      >
        <div className="flex">
          <MiniSidebar />
          <div className="grid min-w-0 flex-1 gap-3 bg-cloud p-3 sm:p-5 lg:grid-cols-[1fr_15rem]">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-small font-semibold text-midnight">Work permit</span>
              <span className={`${pill} border border-border bg-white text-slate`}>I-765</span>
            </div>
            <p className="mt-0.5 text-caption text-slate tabular-nums">IOE0912345678</p>

            <div className="mt-3 rounded-xl border border-border bg-white p-3 sm:p-4">
              <div className="flex items-center justify-between gap-2">
                <StatusBadge tone="info">Processing</StatusBadge>
                <span className="text-caption text-slate">Checked today</span>
              </div>
              <p className="mt-2 text-small font-semibold text-midnight sm:text-body">Case Is Being Actively Reviewed By USCIS</p>
              <p className="mt-0.5 text-caption text-slate">In this status since Oct 2 · 62 days</p>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-blue/25 bg-ice p-3">
                <p className="text-caption text-slate">Our prediction</p>
                <p className="mt-1 text-small font-semibold text-midnight sm:text-title">Jan 2027</p>
                <p className="mt-0.5 hidden text-caption text-slate sm:block">From real decided cases</p>
              </div>
              <div className={tile}>
                <p className="text-caption text-slate">USCIS&apos;s usual time</p>
                <p className="mt-1 text-small font-semibold text-midnight sm:text-title">5 months</p>
                <p className="mt-0.5 hidden text-caption text-slate sm:block">Posted by USCIS</p>
              </div>
              <div className={tile}>
                <p className="text-caption text-slate">With USCIS</p>
                <p className="mt-1 text-small font-semibold text-midnight sm:text-title tabular-nums">96 days</p>
                <p className="mt-0.5 hidden text-caption text-slate sm:block">Since Aug 29</p>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-border bg-white p-3 sm:p-4">
              <p className="mb-3 text-caption text-slate">
                Step 3 of 4: <span className="font-semibold text-midnight">Decision</span>
              </p>
              <MiniSteps steps={["Received", "Biometrics", "Decision", "Card mailed"]} current={2} />
            </div>
          </div>
          <div className="hidden rounded-xl border border-border bg-white p-4 lg:block">
            <p className="text-small font-semibold text-midnight">Status history</p>
            <ol className="mt-3 space-y-3">
              {[
                { s: "Case Is Being Actively Reviewed By USCIS", d: "Oct 2" },
                { s: "Fingerprints Were Taken", d: "Sep 19" },
                { s: "Biometrics appointment scheduled", d: "Sep 6" },
                { s: "Case Was Received", d: "Aug 29" },
              ].map((h, i) => (
                <li key={h.s} className="relative flex gap-2.5 pl-0.5">
                  {i < 3 && <span className="absolute top-3 left-[6px] h-full w-px bg-teal/30" />}
                  <span className={`relative mt-1 size-2.5 shrink-0 rounded-full ${i === 0 ? "bg-teal ring-4 ring-teal/15" : "bg-teal"}`} />
                  <span className="min-w-0">
                    <span className={`block text-caption ${i === 0 ? "font-semibold text-midnight" : "text-midnight"}`}>{h.s}</span>
                    <span className="block text-caption text-slate">{i === 0 ? "Current status" : h.d}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-caption text-slate">From USCIS, newest first.</p>
          </div>
          </div>
        </div>
      </AppWindow>

      {/* The email a plan sends, floating over the corner. */}
      <div
        aria-hidden
        className="enter enter-delay-2 absolute -right-4 -bottom-8 hidden w-72 rounded-xl border border-border bg-white p-3 shadow-[0_24px_48px_-24px_rgb(16_34_61/0.45)] sm:block lg:-right-10"
      >
        <div className="flex items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-ice text-blue">
            <Mail className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="flex items-center justify-between gap-2 text-caption text-slate">
              <span>Email · just now</span>
              <span className={planPill}>Plan</span>
            </p>
            <p className="mt-0.5 truncate text-small font-semibold text-midnight">New status for your Work permit</p>
            <p className="mt-0.5 truncate text-caption text-teal">Now: Case Was Approved</p>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Every saved case in one list, as on /dashboard. */
export function CaseListShot() {
  const cases = [
    { title: "Green card", form: "I-485", receipt: "IOE0912345678", tone: "info" as const, status: "Actively Being Reviewed", changed: "Nov 18" },
    { title: "Work permit", form: "I-765", receipt: "IOE0923456789", tone: "success" as const, status: "Case Was Approved", changed: "Nov 26" },
    { title: "Travel document", form: "I-131", receipt: "IOE0934567890", tone: "warning" as const, status: "Request for Evidence Sent", changed: "Oct 30" },
  ];
  return (
    <AppWindow
      path="/dashboard"
      description="Example of the case list: three saved cases, a green card, a work permit and a travel document, each with its receipt number, latest USCIS status and the date it changed."
    >
      <div className="bg-cloud p-3 sm:p-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-caption text-slate">Hi Priya</p>
            <p className="text-title text-midnight">Your cases</p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg bg-blue px-2.5 py-1.5 text-caption font-semibold text-white">
            <Plus className="size-3.5" /> Add case
          </span>
        </div>
        <div className="mt-3 divide-y divide-border overflow-hidden rounded-xl border border-border bg-white">
          {cases.map((c) => (
            <div key={c.receipt} className="flex items-center justify-between gap-3 px-3 py-3 sm:px-4">
              <div className="min-w-0">
                <p className="truncate text-small font-semibold text-midnight">
                  {c.title} <span className="font-normal text-slate">· {c.form}</span>
                </p>
                <p className="text-caption text-slate tabular-nums">{c.receipt}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <StatusBadge tone={c.tone}>{c.status}</StatusBadge>
                <span className="text-caption text-slate">Changed {c.changed}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppWindow>
  );
}

/** "When to expect a decision": USCIS's own estimate, then ours from real cases. */
export function EstimateShot() {
  const bars = [2, 4, 7, 11, 15, 18, 16, 12, 8, 5, 3, 2];
  return (
    <AppWindow
      path="/dashboard/cases"
      description="Example of a case's decision estimate: USCIS's posted time with how far along the case is, and our estimate from real decided cases, likely by January 14, 2027."
    >
      <div className="space-y-3 bg-cloud p-3 sm:p-5">
        <div className="rounded-xl border border-border bg-white p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-small font-semibold text-midnight">USCIS&apos;s estimate for your case</p>
            <span className={`${pill} bg-teal/10 text-teal`}>Free</span>
          </div>
          <p className="mt-2 text-small text-midnight">
            Most cases like this are decided within <span className="font-semibold">5 months</span>
          </p>
          <div className="relative mt-3 h-2 rounded-full bg-border">
            <span className="absolute inset-y-0 left-0 w-[64%] rounded-full bg-teal" />
            <span className="absolute top-1/2 left-[64%] size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-teal" />
          </div>
          <div className="mt-1.5 flex justify-between text-caption text-slate">
            <span>Received Aug 29</span>
            <span>Day 96 today</span>
            <span>5 months</span>
          </div>
        </div>

        <div className="rounded-xl border border-blue/25 bg-white p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-small font-semibold text-midnight">Our estimate, from real cases</p>
            <span className={planPill}>Plan</span>
          </div>
          <p className="mt-2 text-h3 text-midnight">Likely by Jan 14, 2027</p>
          <p className="mt-0.5 text-caption text-slate">From 120 decided cases like yours that waited as long</p>
          <div className="mt-3 flex h-16 items-end gap-1">
            {bars.map((h, i) => (
              <span
                key={i}
                style={{ height: `${(h / 18) * 100}%` }}
                className={`flex-1 rounded-t ${i === 6 ? "bg-blue" : i < 4 ? "bg-border" : "bg-blue/30"}`}
              />
            ))}
          </div>
          <div className="mt-1.5 flex justify-between text-caption text-slate">
            <span>Day 90</span>
            <span className="font-semibold text-blue">Most likely</span>
            <span>Day 180</span>
          </div>
        </div>
      </div>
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
      <div className="space-y-3 bg-cloud p-3 sm:p-5">
        <div className="rounded-xl border border-border bg-white p-3 sm:p-4">
          <p className="text-small font-semibold text-midnight">Recent decisions for cases like yours</p>
          <div className="mt-2 grid grid-cols-[1fr_1fr_auto_auto] text-caption [&>span]:px-2 [&>span]:py-1">
            <span className="text-slate">Received</span>
            <span className="text-slate">Decided</span>
            <span className="text-right text-slate">Days</span>
            <span className="text-slate">Outcome</span>
            {recent.flatMap((r) => [
              <span key={`${r.decided}-r`} className="text-midnight tabular-nums">{r.received}</span>,
              <span key={`${r.decided}-d`} className="text-midnight tabular-nums">{r.decided}</span>,
              <span key={`${r.decided}-n`} className="text-right font-semibold text-midnight tabular-nums">{r.days}</span>,
              <span key={`${r.decided}-o`} className="font-semibold text-teal">Approved</span>,
            ])}
            <span className="col-span-2 mt-1 rounded-l-md bg-ice font-semibold text-blue">Your case</span>
            <span className="mt-1 bg-ice text-right font-semibold text-blue tabular-nums">96</span>
            <span className="mt-1 rounded-r-md bg-ice text-blue">Waiting</span>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-white p-3 sm:p-4">
          <p className="text-small font-semibold text-midnight">What happened after this status</p>
          <div className="mt-3 space-y-3">
            {[
              { label: "Approved", share: 81, bar: "bg-teal", note: "Half by day 41" },
              { label: "Request for evidence", share: 14, bar: "bg-amber", note: "Half by day 22" },
              { label: "Something else", share: 5, bar: "bg-slate/40", note: "" },
            ].map((r) => (
              <div key={r.label}>
                <div className="flex items-baseline justify-between gap-2 text-caption">
                  <span className="font-semibold text-midnight">
                    {r.label} <span className="font-normal text-slate tabular-nums">{r.share}%</span>
                  </span>
                  <span className="text-slate">{r.note}</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-cloud">
                  <span style={{ width: `${r.share}%` }} className={`block h-full rounded-full ${r.bar}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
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
      <div className="bg-cloud p-3 sm:p-5">
        <div className="flex items-center gap-2 border-b border-border pb-3">
          <span className="flex size-8 items-center justify-center rounded-full bg-midnight text-caption font-semibold text-white">T</span>
          <div className="min-w-0">
            <p className="truncate text-small font-semibold text-midnight">New status for your Work permit</p>
            <p className="text-caption text-slate">TrackMyUSCIS · 7:42 AM</p>
          </div>
        </div>
        <div className="mt-3 rounded-xl border border-border bg-white p-3 sm:p-4">
          <p className="text-caption text-slate">USCIS updated your case Work permit (IOE•••••5678).</p>
          <div className="mt-3 rounded-lg bg-ice p-3">
            <p className="text-caption text-slate">Before: Case Is Being Actively Reviewed By USCIS</p>
            <p className="mt-1 text-caption text-slate">Now</p>
            <p className="text-small font-semibold text-midnight">Case Was Approved</p>
          </div>
          <span className="mt-3 inline-flex rounded-lg bg-blue px-3 py-1.5 text-caption font-semibold text-white">See your case</span>
        </div>
      </div>
    </AppWindow>
  );
}

/** The plan for a late case: the steps that usually help, in order. */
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
      <div className="bg-cloud p-3 sm:p-5">
        <div className="rounded-xl border border-border bg-white p-3 sm:p-4">
          <StatusBadge tone="warning">Taking longer than normal</StatusBadge>
          <p className="mt-2 text-caption text-slate">USCIS has had it for 214 days. The time it posts for this kind of case is 6 months.</p>
          <ol className="mt-3 space-y-2">
            {steps.map((s, i) => (
              <li key={s} className="flex items-center gap-2.5 rounded-lg border border-border px-2.5 py-2">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-ice text-caption font-semibold text-blue">
                  {i + 1}
                </span>
                <span className="text-caption text-midnight">{s}</span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-caption text-slate">With the official links and letters you can copy.</p>
        </div>
      </div>
    </AppWindow>
  );
}
