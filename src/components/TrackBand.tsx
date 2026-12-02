import { Bookmark, CalendarClock, RefreshCw } from "lucide-react";
import { TrackCard } from "@/components/TrackCard";
import { FlowLines } from "@/components/ui/FlowLines";

/** What saving a receipt number does, as three steps. */
const STEPS = [
  { icon: Bookmark, label: "Save your number" },
  { icon: RefreshCw, label: "Checked about once a day" },
  { icon: CalendarClock, label: "See when to expect a decision" },
];

/**
 * The midnight band that closes a page: what tracking does on the left, the receipt check on
 * the right. One per page, near the end.
 */
export function TrackBand({ className = "" }: { className?: string }) {
  return (
    <div className={`reveal relative overflow-hidden rounded-2xl bg-midnight ${className}`}>
      <FlowLines tone="dark" className="absolute inset-0 hidden size-full sm:block" />
      <div className="relative grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-2 lg:gap-12">
        <div>
          <h2 className="text-h2 text-white">Waiting on a case?</h2>
          <p className="mt-3 max-w-xl text-body text-ice/80">
            Save your receipt number and we check it with USCIS about once a day. You see the status, its history and when
            USCIS usually decides cases like yours.
          </p>
          <ol className="stagger mt-6 grid gap-3 sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.label} className="flex items-center gap-3 rounded-xl border border-white/15 bg-midnight/70 p-3 backdrop-blur-sm sm:flex-col sm:items-start">
                <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/10 text-white">
                  <step.icon className="size-5" />
                </span>
                <span className="text-small text-ice">
                  <span className="tabular-nums text-ice/60">{i + 1}. </span>
                  {step.label}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <TrackCard title="Track your case" stacked={false} />
      </div>
    </div>
  );
}
