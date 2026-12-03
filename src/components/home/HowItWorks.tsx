import { Check, RefreshCw } from "lucide-react";

/** Three steps from a receipt number to a likely decision date, each with a small picture of that step. */
const STEPS = [
  {
    title: "Add your receipt number",
    text: "The 13-character number on your USCIS receipt notice. A free account keeps every case you add.",
    picture: (
      <div className="flex gap-2">
        <span className="flex h-9 flex-1 items-center rounded-lg border border-border bg-white px-3 text-caption tracking-wide text-midnight tabular-nums">
          IOE0912345678
        </span>
        <span className="flex h-9 items-center rounded-lg bg-blue px-3 text-caption font-semibold text-white">Track Case</span>
      </div>
    ),
  },
  {
    title: "We check USCIS for you",
    text: "We check each saved case with USCIS about once a day and keep its full history, so you don't have to.",
    picture: (
      <div className="space-y-1.5 text-caption">
        <p className="flex items-center justify-between rounded-lg border border-border bg-white px-3 py-2">
          <span className="flex items-center gap-2 text-midnight">
            <RefreshCw className="size-3.5 text-slate" /> Checked today
          </span>
          <span className="font-semibold text-teal">Status changed</span>
        </p>
        <p className="flex items-center justify-between rounded-lg border border-border bg-white px-3 py-2 text-slate">
          <span className="flex items-center gap-2">
            <Check className="size-3.5" /> Checked yesterday
          </span>
          <span>No change</span>
        </p>
      </div>
    ),
  },
  {
    title: "See when your decision is likely",
    text: "USCIS's own estimate for every case, and our estimate from real decided cases like yours where we have enough of them.",
    picture: (
      <div className="rounded-lg border border-blue/25 bg-white px-3 py-2">
        <p className="text-caption text-slate">Our prediction</p>
        <p className="text-title text-midnight">Likely by Jan 2027</p>
      </div>
    ),
  },
];

export function HowItWorks() {
  return (
    <ol className="stagger mt-10 grid gap-4 md:grid-cols-3">
      {STEPS.map((s, i) => (
        <li key={s.title} className="flex flex-col rounded-xl border border-border bg-cloud p-5 sm:p-6">
          <span aria-hidden className="flex size-8 items-center justify-center rounded-full bg-midnight text-small font-semibold text-white tabular-nums">
            {i + 1}
          </span>
          <h3 className="mt-5 text-title text-midnight">{s.title}</h3>
          <p className="mt-1.5 text-body text-slate">{s.text}</p>
          <div aria-hidden className="mt-auto pt-6">
            {s.picture}
          </div>
        </li>
      ))}
    </ol>
  );
}
