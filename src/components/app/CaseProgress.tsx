import { Check } from "lucide-react";
import { focusRing } from "@/lib/ui";

/**
 * Where the case is in the steps most cases of its form go through: a segmented bar, the step
 * it is on and the one after it, and the full list one click away.
 */
export function CaseProgress({ form, milestones, step }: { form: string; milestones: string[]; step: number }) {
  const known = step >= 0;
  const next = known && step < milestones.length - 1 ? milestones[step + 1] : null;
  return (
    <div className="mt-4 border-t border-border pt-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <p className="text-small font-semibold text-midnight">
          {known ? (
            <>
              <span className="text-slate tabular-nums">
                Step {step + 1} of {milestones.length}:
              </span>{" "}
              {milestones[step]}
            </>
          ) : (
            `Typical steps for Form ${form}`
          )}
        </p>
        {next && <p className="text-caption text-slate">Next: {next}</p>}
      </div>
      <div aria-hidden className="mt-2 flex gap-0.5">
        {milestones.map((m, i) => (
          <span key={m} className={`h-1.5 flex-1 first:rounded-l-full last:rounded-r-full ${i < step ? "bg-teal" : i === step ? "bg-blue" : "bg-border"}`} />
        ))}
      </div>
      <details className="group mt-2">
        <summary className={`inline-flex min-h-8 cursor-pointer list-none items-center rounded text-small font-medium text-blue underline-offset-2 hover:underline [&::-webkit-details-marker]:hidden ${focusRing}`}>
          <span className="group-open:hidden">See all {milestones.length} steps</span>
          <span className="hidden group-open:inline">Hide the steps</span>
        </summary>
        <ol className="mt-2">
          {milestones.map((m, i) => (
            <li key={m} className="relative flex gap-3 pb-3 last:pb-0">
              {i < milestones.length - 1 && <span aria-hidden className="absolute top-6 bottom-0 left-[11px] w-px bg-border" />}
              <span
                className={`flex size-6 shrink-0 items-center justify-center rounded-full border text-caption font-medium tabular-nums ${
                  i < step ? "border-teal bg-teal text-white" : i === step ? "border-blue bg-blue text-white" : "border-border bg-white text-slate"
                }`}
              >
                {i < step ? <Check aria-hidden className="size-3.5" strokeWidth={3} /> : i + 1}
              </span>
              <span className={`pt-0.5 text-small ${i === step ? "font-semibold text-midnight" : i < step ? "text-slate" : "text-midnight"}`}>
                {m}
                {i === step && <span className="ml-2 rounded-full bg-ice px-2 py-0.5 text-caption font-medium text-blue">You are here</span>}
                {i < step && <span className="sr-only"> (done)</span>}
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-caption text-slate">Most {form} cases follow these steps. Yours may skip one or add one, like a request for evidence.</p>
      </details>
    </div>
  );
}
