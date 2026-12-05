"use client";

import { useId, useState } from "react";
import { checkCip, searchCips, STEM_LIST_UPDATED, WHOLE_SERIES } from "@/lib/stem-cip";
import { card, field, fieldLabel } from "@/lib/ui";
import { Points, Verdict, longDate } from "./ToolBits";

/** Whether a degree's CIP code is on the DHS STEM list, by code or by field name. */
export function StemCheck() {
  const id = useId();
  const [code, setCode] = useState("");
  const [query, setQuery] = useState("");

  const result = checkCip(code);
  const matches = query.trim().length >= 2 ? searchCips(query, 10) : [];

  return (
    <div className="grid gap-5">
      <div className={`${card} @container overflow-hidden`}>
        <div className="p-5 sm:p-6">
          <label htmlFor={`${id}-code`} className={fieldLabel}>
            CIP code
          </label>
          <input
            id={`${id}-code`}
            inputMode="decimal"
            autoComplete="off"
            placeholder="e.g. 11.0701"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            aria-describedby={`${id}-code-help`}
            className={`${field} mt-2 max-w-xs tabular-nums`}
          />
          <p id={`${id}-code-help`} className="mt-2 text-small text-slate">
            Six digits, printed on your Form I-20 next to your major.
          </p>
        </div>
        <div className="border-t border-border bg-cloud p-5 sm:p-6" aria-live="polite">
          {!result ? (
            <p className="text-body text-slate">Enter your six-digit CIP code to check it.</p>
          ) : result.kind === "listed" ? (
            <Verdict
              tone="success"
              badge="On the STEM list"
              text={`${result.code} ${result.title}. This degree qualifies for the STEM OPT extension.`}
            />
          ) : result.kind === "series" ? (
            <Verdict
              tone="success"
              badge="On the STEM list"
              text={`${result.code} is in the ${result.series} series (${result.code.slice(0, 2)}), which is on the list in full.`}
            />
          ) : (
            <Verdict
              tone="warning"
              badge="Not on the list"
              text={`${result.code} isn't on the DHS STEM list. Check the code on your I-20 with your DSO.`}
            />
          )}
        </div>
      </div>

      <div className={`${card} @container overflow-hidden`}>
        <div className="p-5 sm:p-6">
          <label htmlFor={`${id}-q`} className={fieldLabel}>
            Or search by field
          </label>
          <input
            id={`${id}-q`}
            type="search"
            autoComplete="off"
            placeholder="e.g. data science"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={`${field} mt-2`}
          />
        </div>
        {query.trim().length >= 2 && (
          <div className="border-t border-border" aria-live="polite">
            {matches.length ? (
              <ul className="divide-y divide-border">
                {matches.map((m) => (
                  <li key={m.code} className="flex gap-4 px-5 py-3 sm:px-6">
                    <span className="w-16 shrink-0 text-small font-semibold text-midnight tabular-nums">{m.code}</span>
                    <span className="text-small text-slate">{m.title}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-4 text-small text-slate sm:px-6">
                No listed field matches. The CIP code on your I-20 is what counts, not the name.
              </p>
            )}
          </div>
        )}
      </div>

      <div className={`${card} p-5 sm:p-6`}>
        <Points
          title="Good to know"
          items={[
            `Every code in ${Object.entries(WHOLE_SERIES)
              .map(([k, v]) => `${v} (${k})`)
              .join(", ")} counts.`,
            "The code on your I-20 decides it, not your degree's name.",
            `From the DHS STEM Designated Degree Program List, last updated ${longDate(STEM_LIST_UPDATED)}.`,
          ]}
        />
      </div>
    </div>
  );
}
