"use client";

import { useId, useState } from "react";
import { Plus, X } from "lucide-react";
import { isDate } from "@/lib/opt-dates";
import { cptTotals, FULL_TIME_CPT_LIMIT, type CptPeriod } from "@/lib/status-checks";
import { card, focusRing } from "@/lib/ui";
import { DateField, Facts, Points, Segmented, Verdict, days } from "./ToolBits";

type Row = { key: number; start: string; end: string; fullTime: "full" | "part" };

/** Adds up CPT: one year or more of full-time CPT means no post-completion OPT. */
export function CptCounter() {
  const id = useId();
  const [rows, setRows] = useState<Row[]>([{ key: 1, start: "", end: "", fullTime: "full" }]);
  const [next, setNext] = useState(2);

  const update = (key: number, patch: Partial<Row>) => setRows((all) => all.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const add = () => {
    setRows((all) => [...all, { key: next, start: "", end: "", fullTime: "full" }]);
    setNext((n) => n + 1);
  };
  const remove = (key: number) =>
    setRows((all) => (all.length > 1 ? all.filter((r) => r.key !== key) : [{ key: next, start: "", end: "", fullTime: "full" }]));

  const periods: CptPeriod[] = rows
    .filter((r) => isDate(r.start) && isDate(r.end) && r.end >= r.start)
    .map((r) => ({ start: r.start, end: r.end, fullTime: r.fullTime === "full" }));
  const t = periods.length ? cptTotals(periods) : null;

  return (
    <div className={`${card} @container overflow-hidden`}>
      <fieldset className="grid gap-3 p-5 sm:p-6">
        <legend className="float-left w-full text-body font-semibold text-midnight">Your CPT</legend>
        <p className="clear-both -mt-1 text-small text-slate">
          Each period from your I-20, with its dates and whether it was full-time (more than 20 hours a week).
        </p>
        {rows.map((r, i) => (
          <div key={r.key} className="grid gap-3 rounded-xl border border-border p-4">
            <div className="grid gap-3 @lg:grid-cols-2">
              <DateField
                id={`${id}-s-${r.key}`}
                label={`CPT ${i + 1} started`}
                value={r.start}
                onChange={(v) => update(r.key, { start: v })}
              />
              <DateField id={`${id}-e-${r.key}`} label="Ended (or ends)" value={r.end} onChange={(v) => update(r.key, { end: v })} />
            </div>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <Segmented
                name={`${id}-t-${r.key}`}
                legend="Hours"
                value={r.fullTime}
                onChange={(v) => update(r.key, { fullTime: v })}
                options={[
                  { value: "full", label: "Full-time" },
                  { value: "part", label: "Part-time" },
                ]}
              />
              <button
                type="button"
                onClick={() => remove(r.key)}
                aria-label={`Remove CPT ${i + 1}`}
                className={`flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-small font-medium text-slate hover:bg-cloud hover:text-midnight ${focusRing}`}
              >
                <X aria-hidden className="size-4" />
                <span aria-hidden>Remove</span>
              </button>
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={add}
          className={`flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-lg px-3 text-small font-semibold text-blue hover:bg-ice ${focusRing}`}
        >
          <Plus aria-hidden className="size-4" />
          Add a CPT period
        </button>
      </fieldset>

      <div className="grid gap-6 border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
        {!t ? (
          <p className="text-body text-slate">Enter your CPT dates to add them up.</p>
        ) : (
          <>
            {t.optOk ? (
              <Verdict
                tone={t.left <= 60 ? "warning" : "success"}
                badge="OPT still possible"
                text={`${days(t.fullTime)} of full-time CPT so far. You can use ${days(t.left - 1)} more and keep OPT.`}
              />
            ) : (
              <Verdict
                tone="warning"
                badge="No OPT after this"
                text="One year or more of full-time CPT means you can't get post-completion OPT for this degree. Talk to your DSO."
              />
            )}
            <Facts
              items={[
                { term: "Full-time CPT", value: `${days(t.fullTime)} of ${FULL_TIME_CPT_LIMIT}` },
                { term: "Part-time CPT", value: `${days(t.partTime)} (doesn't count)` },
              ]}
            />
            <Points
              title="Good to know"
              items={[
                "Only full-time CPT counts toward the year. Part-time CPT doesn't affect OPT.",
                "Your DSO marks each period full-time or part-time in SEVIS: check what your I-20 says.",
                "This counts a year as 365 days. If you're close, ask your DSO how they count it.",
              ]}
            />
          </>
        )}
      </div>
    </div>
  );
}
