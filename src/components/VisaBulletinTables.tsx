import Link from "next/link";
import {
  cutoffAt,
  cutoffText,
  lineHref,
  monthName,
  shortMonth,
  VB_CATEGORIES,
  VB_COUNTRIES,
  VB_LATEST,
  type Chart,
  type Cutoff,
  type HistoryRow,
} from "@/lib/visa-bulletin";
import { focusRing } from "@/lib/ui";

const STATE_BASE = "https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin";

/** Where the dates come from, for every Visa Bulletin page. */
export const BULLETIN_SOURCES = [
  { label: "U.S. Department of State: The Visa Bulletin", href: `${STATE_BASE}.html` },
  {
    label: "USCIS: Adjustment of status filing charts from the Visa Bulletin",
    href: "https://www.uscis.gov/green-card/green-card-processes-and-procedures/visa-availability-priority-dates/adjustment-of-status-filing-charts-from-the-visa-bulletin",
  },
];

const CHART_TITLE: Record<Chart, string> = { final: "Final action dates", filing: "Dates for filing" };
const COLUMN: Record<string, string> = { row: "All other countries", china: "China", india: "India", mexico: "Mexico", philippines: "Philippines" };

const th = "px-3 py-2.5 font-semibold text-midnight sm:px-4";
const td = "px-3 py-2.5 whitespace-nowrap sm:px-4";

/** "Current" reads in teal, "Unavailable" in amber; dates stay plain. */
function Cell({ value }: { value: Cutoff | null }) {
  const tone = value === "C" ? "font-medium text-teal" : value === "U" ? "font-medium text-amber" : "text-midnight";
  return <span className={tone}>{cutoffText(value)}</span>;
}

/** One chart of one bulletin, as the State Department lays it out: categories down, countries across. */
export function BulletinChart({ family, chart, month = VB_LATEST }: { family: boolean; chart: Chart; month?: string }) {
  const categories = VB_CATEGORIES.filter((c) => c.family === family);
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-white">
      <table className="w-full border-collapse text-left text-small">
        <caption className="border-b border-border bg-cloud px-4 py-3 text-left text-small font-semibold text-midnight">
          {family ? "Family" : "Employment"}: {CHART_TITLE[chart].toLowerCase()}, {monthName(month)}
        </caption>
        <thead>
          <tr className="border-b border-border">
            <th scope="col" className={th}>
              Category
            </th>
            {VB_COUNTRIES.map((c) => (
              <th key={c.id} scope="col" className={`${th} whitespace-nowrap`}>
                {COLUMN[c.id]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {categories.map((cat) => {
            const href = lineHref(cat.id, "row");
            return (
              <tr key={cat.id} className="border-b border-border last:border-0 even:bg-cloud/50">
                <th scope="row" className={`${th} font-medium whitespace-nowrap`}>
                  {href ? (
                    <Link href={href} className={`rounded text-blue underline decoration-blue/30 underline-offset-4 hover:decoration-blue ${focusRing}`}>
                      {cat.code}
                    </Link>
                  ) : (
                    cat.code
                  )}
                </th>
                {VB_COUNTRIES.map((c) => (
                  <td key={c.id} className={td}>
                    <Cell value={cutoffAt(chart, cat.id, c.id, month)} />
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Every bulletin for one line, newest first: the two cut-offs, each with how far it moved. */
export function LineHistoryTable({ rows, caption }: { rows: HistoryRow[]; caption: string }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-white">
      <table className="w-full border-collapse text-left text-small">
        <caption className="border-b border-border bg-cloud px-4 py-3 text-left text-small font-semibold text-midnight">{caption}</caption>
        <thead>
          <tr className="border-b border-border">
            <th scope="col" className={th}>
              Bulletin
            </th>
            <th scope="col" className={th}>
              Final action<span className="max-sm:hidden"> date</span>
            </th>
            <th scope="col" className={th}>
              <span className="sm:hidden">Filing</span>
              <span className="max-sm:hidden">Date for filing</span>
            </th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map((r) => (
            <tr key={r.month} className="border-b border-border last:border-0 even:bg-cloud/50">
              <th scope="row" className={`${th} font-medium whitespace-nowrap`}>
                <span className="sm:hidden">{shortMonth(r.month)}</span>
                <span className="max-sm:hidden">{monthName(r.month)}</span>
              </th>
              {([
                [r.final, r.finalMove],
                [r.filing, r.filingMove],
              ] as const).map(([value, move], i) => (
                <td key={i} className={`${td} align-top`}>
                  <Cell value={value} />
                  {move && <span className={`block text-small whitespace-normal ${move.startsWith("Back") ? "text-amber" : "text-slate"}`}>{move}</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
