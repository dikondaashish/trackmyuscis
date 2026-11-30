/**
 * Where an employment-based I-485 sits in USCIS's inventory of pending employment-based I-485s:
 * by preference, country of chargeability and priority-date month, and whether a visa number was
 * available for that month under the visa bulletin USCIS used. The owner gives the three answers
 * on the case page (cases.eb_preference, chargeability, priority_date). Refresh the data with
 * scripts/uscis-eb-inventory-to-json.py (see docs/uscis-quarterly-refresh.md).
 */
import data from "@/lib/uscis-eb-inventory-data.json";
import { lineName, priorityMonth } from "@/lib/eb-line";

export { asksGreenCardLine, CHARGEABILITY, EB_PREFERENCES, lineName, priorityMonth } from "@/lib/eb-line";

/** [visa available, waiting for a visa]; null is a count USCIS hides because it is very small. */
type Pair = [number | null, number | null];
type Line = { before: number; prior: Pair; months: Record<string, Pair> };
const LINES = data.lines as unknown as Record<string, Line>;

/** A sum that remembers whether any part was hidden, so the page can say "at least". */
type Tally = { n: number; hidden: boolean };
const tally = (pairs: Pair[]): Tally => ({ n: pairs.flat().reduce<number>((s, v) => s + (v ?? 0), 0), hidden: pairs.flat().some((v) => v === null) });

export type EbYear = { label: string; available: number; waiting: number; you: boolean };
export type EbPlace = {
  /** "October 5, 2026". */
  asOf: string;
  /** "EB-2, India". */
  line: string;
  /** "March 2015". */
  priority: string;
  total: Tally;
  /** Earlier priority dates; null when the date falls in the years USCIS groups together. */
  ahead: Tally | null;
  same: Tally | null;
  behind: Tally;
  /** The years USCIS groups together ("before 2017") and how many are in them, when the date falls there. */
  grouped: { before: number; count: Tally } | null;
  /** Under the visa bulletin USCIS used: a visa number was available for this month, or not, or the cut-off falls inside it. Null when it can't be told. */
  status: "available" | "waiting" | "split" | null;
  years: EbYear[];
};

/** The case's place in its line, or null without all three answers or a line in the report. */
export function ebPlace(preference: string | null, country: string | null, priorityDate: string | null): EbPlace | null {
  if (!preference || !country || !priorityDate) return null;
  const line = LINES[`${country}|${preference}`];
  if (!line) return null;
  const mine = priorityDate.slice(0, 7);
  const year = Number(mine.slice(0, 4));
  const keys = Object.keys(line.months).sort();
  const pairs = (pick: (k: string) => boolean) => keys.filter(pick).map((k) => line.months[k]);

  const inGroup = year < line.before;
  const total = tally([line.prior, ...pairs(() => true)]);
  const ahead = inGroup ? null : tally([line.prior, ...pairs((k) => k < mine)]);
  const same = inGroup ? null : tally(pairs((k) => k === mine));
  const behind = tally(pairs((k) => (inGroup ? true : k > mine)));

  // The first month USCIS counted as waiting for a visa: everything earlier had one available.
  const waitingFrom = keys.find((k) => line.months[k][1] !== 0);
  const priorWaits = line.prior[1] !== 0;
  let status: EbPlace["status"];
  if (inGroup) status = priorWaits ? null : "available";
  else if (priorWaits) status = "waiting";
  else if (line.months[mine] && line.months[mine][0] !== 0 && line.months[mine][1] !== 0) status = "split";
  else status = !waitingFrom || mine < waitingFrom ? "available" : "waiting";

  const lastYear = keys.length ? Number(keys.at(-1)!.slice(0, 4)) : line.before;
  const years: EbYear[] = [
    { label: `Before ${line.before}`, available: line.prior[0] ?? 0, waiting: line.prior[1] ?? 0, you: inGroup },
    ...Array.from({ length: Math.max(lastYear, year) - line.before + 1 }, (_, i) => {
      const y = line.before + i;
      const t = keys.filter((k) => k.startsWith(`${y}-`)).map((k) => line.months[k]);
      return {
        label: String(y),
        available: t.reduce((s, p) => s + (p[0] ?? 0), 0),
        waiting: t.reduce((s, p) => s + (p[1] ?? 0), 0),
        you: y === year,
      };
    }),
  ];

  return {
    asOf: data.label,
    line: lineName(preference, country),
    priority: priorityMonth(priorityDate),
    total,
    ahead,
    same,
    behind,
    grouped: inGroup ? { before: line.before, count: tally([line.prior]) } : null,
    status,
    years,
  };
}
