import { Check } from "lucide-react";

/**
 * Where the case is in the steps most cases of its form go through, like an order tracker: every
 * step in a row on wider screens (a list on phones), done steps ticked in teal, the current one
 * marked "You are here", and the step after it named.
 */
export function CaseProgress({
  form,
  milestones,
  step,
  waiting = false,
  notes = {},
  className = "",
}: {
  form: string;
  milestones: string[];
  step: number;
  /** The current step hasn't happened yet: the case is waiting for it (a decision, an interview). */
  waiting?: boolean;
  /** A short line under a step, by index, such as the day the owner said biometrics were done. */
  notes?: Record<number, string>;
  className?: string;
}) {
  const known = step >= 0;
  const next = known && step < milestones.length - 1 ? milestones[step + 1] : null;
  const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
  const done = known ? Math.min(1, step / Math.max(1, milestones.length - 1)) : 0;
  // Half a column in from each side, so the line runs from the first dot to the last.
  const inset = `calc((100% - ${milestones.length - 1} * 0.75rem) / ${milestones.length} / 2)`;

  return (
    <div className={className}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <h3 className="text-small font-semibold text-midnight">
          {known ? (
            <>
              <span className="text-slate tabular-nums">
                Step {step + 1} of {milestones.length}:
              </span>{" "}
              {waiting ? `Waiting for ${lower(milestones[step])}` : milestones[step]}
            </>
          ) : (
            `Typical steps for Form ${form}`
          )}
        </h3>
        {next && <p className="text-caption text-slate">Next: {next}</p>}
      </div>

      <ol className="relative mt-5 flex flex-col gap-3 md:grid md:gap-3" style={{ gridTemplateColumns: `repeat(${milestones.length}, minmax(0, 1fr))` }}>
        {/* The line behind the dots on wider screens: grey, with the part already done in teal. */}
        <span aria-hidden className="absolute top-[11px] hidden h-0.5 rounded-full bg-border md:block" style={{ left: inset, right: inset }}>
          <span className="grow-x block h-full rounded-full bg-teal" style={{ width: `${done * 100}%` }} />
        </span>
        {milestones.map((m, i) => {
          const isDone = known && i < step;
          const current = known && i === step;
          return (
            <li key={m} className="relative flex gap-3 md:flex-col md:items-center md:gap-2 md:text-center">
              {i < milestones.length - 1 && (
                <span aria-hidden className={`absolute top-6 bottom-[-12px] left-[11px] w-0.5 md:hidden ${isDone ? "bg-teal" : "bg-border"}`} />
              )}
              <span
                className={`pop relative z-10 flex size-6 shrink-0 items-center justify-center rounded-full text-caption font-semibold tabular-nums ring-4 ring-white ${
                  isDone ? "bg-teal text-white" : current ? "bg-blue text-white" : "border border-border bg-white text-slate"
                }`}
                style={{ animationDelay: `${260 + i * 90}ms` }}
              >
                {current && <span aria-hidden className="ping absolute inset-0 rounded-full bg-blue/40" />}
                {isDone ? <Check aria-hidden className="size-3.5" strokeWidth={3} /> : i + 1}
              </span>
              <span className={`min-w-0 pt-0.5 text-small md:pt-0 ${current ? "font-semibold text-midnight" : isDone ? "text-slate" : "text-midnight"}`}>
                {m}
                {isDone && <span className="sr-only"> (done)</span>}
                {current && (
                  <span className="mt-1 block w-fit rounded-full bg-ice px-2 py-0.5 text-caption font-medium text-blue md:mx-auto">You are here</span>
                )}
                {notes[i] && (
                  <span className={`mt-1 flex items-center gap-1 text-caption font-normal md:justify-center ${isDone ? "text-teal" : "text-slate"}`}>
                    {isDone && <Check aria-hidden className="size-3 shrink-0" strokeWidth={3} />}
                    {notes[i]}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-4 text-caption text-slate">Most {form} cases follow these steps. Yours may skip one or add one, like a request for evidence.</p>
    </div>
  );
}
