/**
 * USCIS's "Historical National Median Processing Time (in Months) for All USCIS Offices for Select
 * Forms By Fiscal Year", read from https://egov.uscis.gov/processing-times/historic-pt.
 * These are medians (half of cases finished within the time) for the whole country and a whole
 * fiscal year, so they are not comparable with the 80% figures in the monthly snapshots.
 * Labels and numbers are USCIS's own. Recheck after each fiscal year ends (September 30).
 */

/** Date we read the page (YYYY-MM-DD). */
export const PT_HISTORY_CHECKED = "2026-11-28";
export const USCIS_HISTORIC_TIMES = "https://egov.uscis.gov/processing-times/historic-pt";

/** Fiscal years of the columns, oldest first. A fiscal year runs October 1 to September 30. */
export const PT_HISTORY_YEARS = [2021, 2022, 2023, 2024, 2025, 2026];
/** USCIS's note on the newest column. */
export const PT_HISTORY_LATEST_NOTE = "FY 2026 uses data from October 1, 2025 to September 30, 2026.";

export type PtHistoryRow = { label: string; months: number[]; note?: string };

const I131_NOTE =
  "USCIS says the Form I-131 time reflects most request types, but not specific ones such as parole requests for people outside the United States.";

/** Keyed by form number. */
const HISTORY: Record<string, PtHistoryRow[]> = {
  "N-400": [
    { label: "All Other Application for Naturalization", months: [11.5, 10.5, 6.0, 5.0, 5.6, 7.6] },
    { label: "Military Application for Naturalization", months: [7.0, 5.6, 4.9, 3.0, 2.5, 3.5] },
  ],
  "I-130": [
    { label: "Immediate Relative", months: [10.2, 10.3, 11.8, 11.7, 14.4, 12.7], note: "USCIS says the immediate relative figure does not include preference-based I-130s." },
    { label: "Adoptions", months: [27.7, 35.4, 49.2, 37.3, 45.9, 45.6] },
  ],
  "I-485": [
    { label: "Family-based adjustment applications", months: [12.9, 10.6, 11.4, 8.9, 7.4, 6.4] },
    { label: "Employment-based adjustment applications", months: [9.9, 11.0, 8.6, 6.6, 7.2, 6.0] },
    { label: "Based on grant of asylum more than 1 year ago", months: [12.9, 22.6, 22.9, 13.4, 10.3, 20.8] },
    { label: "Based on refugee admission more than 1 year ago", months: [7.1, 14.1, 21.6, 13.2, 7.5, 7.8] },
    { label: "Based on Cuban Adjustment Act of 1966 (CAA)", months: [8.5, 5.5, 3.3, 4.6, 7.0, 12.9] },
    { label: "All Other Adjustment of Status", months: [8.7, 5.4, 7.0, 9.7, 11.6, 6.9], note: "USCIS says the “All Other Adjustment of Status” line excludes adjustment applications filed in immigration court (EOIR)." },
  ],
  "I-765": [
    { label: "Based on a pending I-485 adjustment application", months: [7.1, 6.7, 5.5, 3.7, 2.2, 6.6] },
    { label: "Based on a pending asylum application", months: [3.2, 9.2, 1.6, 0.5, 0.7, 0.8] },
    { label: "Based on parole", months: [0.6, 1.1, 1.3, 0.8, 0.9, 6.9] },
    { label: "Based on an approved, concurrently filed, I-821D (DACA) (c)(33)", months: [1.9, 0.5, 1.0, 1.8, 0.5, 3.8] },
    { label: "All other applications for employment authorization", months: [3.0, 4.7, 3.2, 3.1, 2.8, 4.2] },
  ],
  "I-140": [
    { label: "Immigrant Petition (non Premium filed)", months: [8.2, 9.3, 4.3, 7.1, 7.9, 3.6] },
    { label: "Immigrant Petition (Premium filed)", months: [0.4, 0.3, 0.3, 0.3, 0.7, 1.0] },
  ],
  "I-131": [
    { label: "Advance Parole Document", months: [7.7, 7.3, 5.8, 5.9, 6.0, 6.1], note: I131_NOTE },
    { label: "Travel Document", months: [7.2, 10.6, 15.9, 14.3, 13.6, 14.9] },
    { label: "Parole in Place", months: [4.9, 4.7, 5.4, 4.1, 4.5, 13.6] },
  ],
  "I-751": [
    {
      label: "Removal of conditions on lawful permanent resident status (spouses and children of U.S. citizens and lawful permanent residents)",
      months: [13.6, 18.2, 20.8, 23.5, 21.0, 22.2],
    },
  ],
  "I-90": [{ label: "Replacement or renewal of a Form I-551", months: [5.2, 1.2, 9.1, 1.1, 4.1, 6.8] }],
  "I-129": [
    { label: "Nonimmigrant Petition (non Premium filed)", months: [1.8, 2.3, 2.5, 2.2, 3.5, 4.9] },
    { label: "Nonimmigrant Petition (Premium filed)", months: [0.3, 0.3, 0.2, 0.3, 0.4, 0.6] },
  ],
};

/** A form's national medians by fiscal year; empty when USCIS doesn't list the form. */
export const formHistory = (form: string): PtHistoryRow[] => HISTORY[form] ?? [];

const months = (n: number) => `${n} ${n === 1 ? "month" : "months"}`;

/** One sentence on the first (lead) line: where it started, where it is now, and its high and low. */
export function historySentence(form: string) {
  const row = formHistory(form)[0];
  if (!row) return undefined;
  const years = PT_HISTORY_YEARS;
  const first = row.months[0];
  const last = row.months[row.months.length - 1];
  const hi = Math.max(...row.months);
  const lo = Math.min(...row.months);
  const at = (v: number) => `fiscal year ${years[row.months.indexOf(v)]}`;
  const moved = last === first ? "the same as" : last < first ? `down from ${months(first)} in` : `up from ${months(first)} in`;
  return `For Form ${form} (${row.label.toLowerCase()}), USCIS's national median was ${months(last)} in fiscal year ${years[years.length - 1]}, ${moved} fiscal year ${years[0]}. The highest year was ${at(hi)} (${months(hi)}) and the lowest was ${at(lo)} (${months(lo)}).`;
}
