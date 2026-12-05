"use client";

import { useId, useState } from "react";
import { Plus, X } from "lucide-react";
import { isDate } from "@/lib/opt-dates";
import { unemployment, type Job } from "@/lib/more-tools";
import { card, focusRing } from "@/lib/ui";
import { DateField, Facts, Points, Verdict, days, longDate, useToday } from "./ToolBits";

type Row = Job & { key: number };

/** Counts OPT unemployment days the way SEVIS does: every day from the OPT start with no job. */
export function UnemploymentCounter() {
  const id = useId();
  const today = useToday();
  const [optStart, setOptStart] = useState("");
  const [stem, setStem] = useState(false);
  const [jobs, setJobs] = useState<Row[]>([{ key: 1, start: "", end: null }]);
  const [next, setNext] = useState(2);

  const update = (key: number, patch: Partial<Job>) => setJobs((all) => all.map((j) => (j.key === key ? { ...j, ...patch } : j)));
  const add = () => {
    setJobs((all) => [...all, { key: next, start: "", end: null }]);
    setNext((n) => n + 1);
  };
  const remove = (key: number) =>
    setJobs((all) => (all.length > 1 ? all.filter((j) => j.key !== key) : [{ key: next, start: "", end: null }]));

  const valid = jobs
    .filter((j) => isDate(j.start))
    .map((j) => ({
      start: j.start,
      end: j.end && isDate(j.end) ? j.end : null,
    }));
  const u = today && isDate(optStart) ? unemployment(optStart, today, valid, stem) : null;

  return (
    <div className={`${card} @container overflow-hidden`}>
      <div className="grid gap-5 p-5 sm:p-6">
        <div className="grid gap-4 @lg:grid-cols-2">
          <DateField
            id={`${id}-start`}
            label="OPT start date"
            value={optStart}
            onChange={setOptStart}
            help="The start date on your work permit (EAD)."
          />
          <label
            htmlFor={`${id}-stem`}
            className="flex min-h-11 w-fit cursor-pointer items-center gap-3 self-end text-body text-midnight @lg:mb-7"
          >
            <input
              id={`${id}-stem`}
              type="checkbox"
              checked={stem}
              onChange={(e) => setStem(e.target.checked)}
              className="size-5 shrink-0 cursor-pointer accent-blue"
            />
            I&apos;m on the STEM OPT extension
          </label>
        </div>

        <fieldset className="grid gap-3">
          <legend className="float-left w-full text-body font-semibold text-midnight">Your jobs</legend>
          <p className="clear-both -mt-1 text-small text-slate">
            At least 20 hours a week. Leave the end date empty if you still work there.
          </p>
          {jobs.map((j, i) => (
            <div key={j.key} className="grid items-end gap-3 rounded-xl border border-border p-4 @lg:grid-cols-[1fr_1fr_auto]">
              <DateField
                id={`${id}-js-${j.key}`}
                label={`Job ${i + 1} started`}
                value={j.start}
                onChange={(v) => update(j.key, { start: v })}
              />
              <DateField
                id={`${id}-je-${j.key}`}
                label="Ended"
                optional
                value={j.end ?? ""}
                onChange={(v) => update(j.key, { end: v || null })}
              />
              <button
                type="button"
                onClick={() => remove(j.key)}
                aria-label={`Remove job ${i + 1}`}
                className={`flex min-h-11 w-fit cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-small font-medium text-slate hover:bg-cloud hover:text-midnight @lg:size-11 @lg:px-0 ${focusRing}`}
              >
                <X aria-hidden className="size-4" />
                <span aria-hidden className="@lg:hidden">
                  Remove
                </span>
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={add}
            className={`flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-lg px-3 text-small font-semibold text-blue hover:bg-ice ${focusRing}`}
          >
            <Plus aria-hidden className="size-4" />
            Add a job
          </button>
        </fieldset>
      </div>

      <div className="grid gap-6 border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
        {u ? (
          <>
            <div>
              <p className="text-small text-slate">Unemployment days used</p>
              <p className="mt-1 text-h3 text-midnight tabular-nums">
                {u.used} <span className="text-body font-normal text-slate">of {u.limit}</span>
              </p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-border" aria-hidden>
                <div
                  className={`grow-x h-full rounded-full ${u.left <= 15 ? "bg-amber" : "bg-teal"}`}
                  style={{
                    width: `${Math.min(100, (u.used / u.limit) * 100)}%`,
                  }}
                />
              </div>
            </div>
            {u.left === 0 ? (
              <Verdict
                tone="warning"
                badge="Limit reached"
                text="By this count you've used all your days. Talk to your DSO today: they see your actual SEVIS count."
              />
            ) : u.working ? (
              <Verdict
                tone="success"
                badge="Count paused"
                text={`You're working, so no days are being added. You have ${days(u.left)} left.`}
              />
            ) : (
              <Verdict
                tone={u.left <= 15 ? "warning" : "info"}
                badge={`${days(u.left)} left`}
                text={`Without a job, you'd reach ${u.limit} days on ${longDate(u.limitDay!)}.`}
              />
            )}
            <Facts
              items={[
                { term: "Counting from", value: longDate(optStart) },
                {
                  term: "Limit",
                  value: stem ? "150 days across OPT and STEM OPT" : "90 days on OPT",
                },
              ]}
            />
            <Points
              title="Good to know"
              items={[
                "Every day without a job counts, weekends and holidays too.",
                "The count only stops once your school has your job in SEVIS. Report it right away.",
                "With STEM OPT, the days you used on regular OPT carry over into the 150.",
              ]}
            />
          </>
        ) : (
          <p className="text-body text-slate">Enter your OPT start date to count your days.</p>
        )}
      </div>
    </div>
  );
}
