import { Check, RefreshCw } from "lucide-react";
import { InView } from "@/components/home/motion";
import { delay } from "@/components/home/delay";

/** Three steps from a receipt number to a likely decision date, each with a small picture of that step. */
const STEPS = [
  {
    title: "Add your receipt number",
    text: "The 13-character number on your USCIS receipt notice. A free account keeps every case you add.",
    picture: (
      <div className="flex gap-2">
        <span className="flex h-9 flex-1 items-center rounded-lg border border-blue bg-white px-3 text-caption tracking-wide text-midnight ring-4 ring-blue/10 tabular-nums">
          <span className="mo-type" style={delay(500)}>
            IOE0912345678
          </span>
          <span className="ml-0.5 h-4 w-px bg-midnight motion-safe:animate-pulse" />
        </span>
        <span className="mo-pop flex h-9 items-center rounded-lg bg-blue px-3 text-caption font-semibold text-white" style={delay(1700)}>
          Track Case
        </span>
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
            <RefreshCw className="mo-spin size-3.5 text-slate" style={delay(800)} /> Checked today
          </span>
          <span className="mo-pop font-semibold text-teal" style={delay(1500)}>
            Status changed
          </span>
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
      <div className="mo-pop rounded-lg border border-blue/25 bg-white px-3 py-2" style={delay(1200)}>
        <p className="text-caption text-slate">Our prediction</p>
        <p className="text-title text-midnight">Likely by Jan 2027</p>
        <div className="mt-2 h-1.5 rounded-full bg-border">
          <span className="mo-grow-x block h-full w-[64%] rounded-full bg-blue" style={delay(1500)} />
        </div>
      </div>
    ),
  },
];

export function HowItWorks() {
  return (
    <InView as="ol" className="relative mt-10 grid gap-4 md:grid-cols-3">
      {/* A line joining the three steps, drawn as they arrive. */}
      <span aria-hidden className="absolute top-9 right-[16%] left-[16%] hidden h-px bg-border md:block">
        <span className="mo-grow-x block h-full bg-blue/40" style={delay(300)} />
      </span>
      {STEPS.map((s, i) => (
        <li
          key={s.title}
          style={delay(i * 150)}
          className="mo-rise relative flex flex-col rounded-xl border border-border bg-cloud p-5 transition-[translate,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-blue/30 hover:shadow-[0_24px_48px_-32px_rgb(16_34_61/0.45)] sm:p-6"
        >
          <span aria-hidden className="mo-pop flex size-8 items-center justify-center rounded-full bg-midnight text-small font-semibold text-white tabular-nums" style={delay(150 + i * 150)}>
            {i + 1}
          </span>
          <h3 className="mt-5 text-title text-midnight">{s.title}</h3>
          <p className="mt-1.5 text-body text-slate">{s.text}</p>
          <div aria-hidden className="mt-auto pt-6">
            {s.picture}
          </div>
        </li>
      ))}
    </InView>
  );
}
