import type { EngineMonth } from "@/lib/case-engine/client";
import { appPanel } from "@/lib/ui";

const count = new Intl.NumberFormat("en-US");
const monthName = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

/** Only well-formed months, oldest first. */
export function validMonths(months: unknown): EngineMonth[] {
  if (!Array.isArray(months)) return [];
  return months.filter(
    (m): m is EngineMonth =>
      m && typeof m.month === "string" && /^\d{4}-\d{2}$/.test(m.month) && Number.isFinite(m.cases) && m.cases > 0 && Number.isFinite(m.approved) && Number.isFinite(m.switched),
  );
}

/**
 * How far USCIS has got: of the real cases it received each month, the share approved so
 * far. Shows which months it is working on now, with the person's own month marked.
 */
export function MonthProgress({ months, yours, name }: { months: EngineMonth[]; yours: string | null; name: string }) {
  const total = months.reduce((n, m) => n + m.cases, 0);
  return (
    <section aria-labelledby="months-title" className={appPanel}>
      <h2 id="months-title" className="text-caption font-medium text-slate">
        How far USCIS has got
      </h2>
      <p className="mt-2 max-w-prose text-small text-slate">
        Real {name} cases approved so far, by the month USCIS received them.
      </p>
      <ul className="mt-3 flex flex-col gap-2.5">
        {months.map((m) => {
          const approved = m.approved / m.cases;
          const switched = m.switched / m.cases;
          const mine = m.month === yours;
          const label = monthName.format(Date.parse(`${m.month}-01T00:00:00Z`));
          const parts = [
            { name: "approved", part: approved, bar: "bg-teal" },
            { name: "switched to premium", part: switched, bar: "bg-blue" },
            { name: "still waiting", part: Math.max(0, 1 - approved - switched), bar: "bg-border" },
          ].filter((p) => p.part >= 0.005);
          return (
            <li key={m.month} className={`grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[7.5rem_1fr_9rem] ${mine ? "-mx-2 rounded-lg bg-ice px-2 py-1.5" : ""}`}>
              <p className="text-small font-medium text-midnight tabular-nums">
                {label}
                {mine && <span className="ml-1.5 rounded-full bg-blue px-1.5 py-0.5 text-caption font-medium text-white">Yours</span>}
              </p>
              <div
                role="img"
                aria-label={`${label}: ${parts.map((p) => `${Math.round(p.part * 100)}% ${p.name}`).join(", ")}`}
                className="col-span-2 row-start-2 flex h-2 gap-0.5 overflow-hidden rounded-full sm:col-span-1 sm:row-start-auto"
              >
                {parts.map((p) => (
                  <div key={p.name} className={`h-full ${p.bar}`} style={{ width: `${Math.max(p.part * 100, 2)}%` }} />
                ))}
              </div>
              <p className="text-right text-caption text-slate tabular-nums">
                <span className="font-semibold text-midnight">{Math.round(approved * 100)}%</span> approved
                {m.median !== null && <span className="block">half within {m.median} days</span>}
              </p>
            </li>
          );
        })}
      </ul>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-caption text-slate">
        {[
          ["Approved", "bg-teal"],
          ["Switched to premium", "bg-blue"],
          ["Still waiting", "bg-border"],
        ].map(([text, bar]) => (
          <li key={text} className="inline-flex items-center gap-1.5">
            <span aria-hidden className={`size-2 rounded-full ${bar}`} />
            {text}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-caption text-slate">
        From {count.format(total)} cases on regular processing that we track. Months with fewer than 30 cases are left out. A case that switched to
        premium counts as switched, even if it was approved later. It shows what happened to other cases, not your chances.
      </p>
    </section>
  );
}
