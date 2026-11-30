import type { EngineMonth } from "@/lib/case-engine/client";
import { ChartCard } from "@/components/app/charts/ChartCard";
import { Legend } from "@/components/app/charts/chart-core";
import { SplitBar } from "@/components/app/charts/Pieces";

const count = new Intl.NumberFormat("en-US");
const monthName = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

const COLORS = { approved: "#087F79", switched: "#285AC7", waiting: "#DDE6F0" };

/** Only well-formed months, oldest first. */
export function validMonths(months: unknown): EngineMonth[] {
  if (!Array.isArray(months)) return [];
  return months.filter(
    (m): m is EngineMonth =>
      m &&
      typeof m.month === "string" &&
      /^\d{4}-\d{2}$/.test(m.month) &&
      Number.isFinite(m.cases) &&
      m.cases > 0 &&
      Number.isFinite(m.approved) &&
      Number.isFinite(m.switched),
  );
}

/**
 * How far USCIS has got: of the real cases it received each month, the share approved so far.
 * Shows which months it is working on now, with the person's own month marked. Each bar grows
 * in on view and shows its counts on hover.
 */
export function MonthProgress({ months, yours, name }: { months: EngineMonth[]; yours: string | null; name: string }) {
  const total = months.reduce((n, m) => n + m.cases, 0);
  // The newest month USCIS has approved at least half of: roughly where it is working now.
  const front = [...months].reverse().find((m) => m.approved / m.cases >= 0.5);
  return (
    <ChartCard
      id="months"
      wide
      title="How far USCIS has got"
      right={
        <Legend
          items={[
            { label: "Approved", color: COLORS.approved },
            { label: "Switched to premium", color: COLORS.switched },
            { label: "Still waiting", color: COLORS.waiting },
          ]}
        />
      }
      sub={
        front
          ? `Real ${name} cases approved so far, by the month USCIS received them. It has approved most cases received up to ${monthName.format(Date.parse(`${front.month}-01T00:00:00Z`))}.`
          : `Real ${name} cases approved so far, by the month USCIS received them.`
      }
      note={`From ${count.format(total)} cases on regular processing that we track. Months with fewer than 30 cases are left out. A case that switched to premium counts as switched, even if it was approved later. It shows what happened to other cases, not your chances.`}
    >
      <ul className="flex flex-col gap-1">
        {months.map((m) => {
          const approved = m.approved / m.cases;
          const mine = m.month === yours;
          const label = monthName.format(Date.parse(`${m.month}-01T00:00:00Z`));
          return (
            <li
              key={m.month}
              className={`grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 rounded-lg px-2 py-2 transition-colors duration-150 hover:bg-cloud sm:grid-cols-[8rem_1fr_10rem] ${mine ? "bg-ice hover:bg-ice" : ""}`}
            >
              <p className="text-small font-medium text-midnight tabular-nums">
                {label}
                {mine && <span className="ml-1.5 rounded-full bg-blue px-1.5 py-0.5 text-caption font-medium text-white">Yours</span>}
              </p>
              <div className="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto">
                <SplitBar
                  size="sm"
                  label={label}
                  parts={[
                    { label: "Approved", value: m.approved, color: COLORS.approved },
                    { label: "Switched to premium", value: m.switched, color: COLORS.switched },
                    { label: "Still waiting", value: Math.max(0, m.cases - m.approved - m.switched), color: COLORS.waiting },
                  ]}
                />
              </div>
              <p className="text-right text-caption text-slate tabular-nums">
                {m.approved === 0 ? (
                  <span className="font-medium text-midnight">None approved yet</span>
                ) : (
                  <>
                    <span className="font-semibold text-midnight">{Math.round(approved * 100)}%</span> approved
                  </>
                )}
                <span className="block">{m.median !== null ? `half within ${m.median} days` : `${count.format(m.cases)} cases`}</span>
              </p>
            </li>
          );
        })}
      </ul>
    </ChartCard>
  );
}
