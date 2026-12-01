/**
 * Lawyers for a person's own cases: turns saved cases into a starting search for the dashboard's
 * lawyer directory (kind of case and state). The matching rules live in lawyer-match.ts.
 */
import { caseTitle, type CaseRow } from "@/lib/cases";
import { US_STATES } from "@/lib/directory";
import { fieldOffice } from "@/lib/field-office";
import { caseToMatch, lawyerSearchHref, practiceAreaFor } from "@/lib/lawyer-match";

export const LAWYERS_BASE = "/dashboard/lawyers";

type LawyerCase = Pick<CaseRow, "label" | "form_type" | "filing_category" | "current_status" | "field_office">;

const stateFullName = (code: string | null) => (code ? (US_STATES.find(([c]) => c === code)?.[1] ?? null) : null);
const officeState = (c: LawyerCase) => stateFullName(fieldOffice(c.field_office)?.state ?? null);

/** The starting search for the directory, and a line saying which case it came from. Null when we know nothing useful. */
export function lawyerStart(cases: LawyerCase[]): { start: { location: string; kind: string }; note: string } | null {
  const match = caseToMatch(cases.map((c) => ({ ...c, officeState: officeState(c) })));
  if (!match || (!match.area && !match.state)) return null;
  return {
    start: { location: match.state ?? "", kind: match.area ?? "" },
    note: `Picked for your case: ${caseTitle(match.c)}.`,
  };
}

/** A link to lawyers for one case: its kind and its office's state, when we know them. */
export function lawyersForCase(c: LawyerCase) {
  return lawyerSearchHref(LAWYERS_BASE, { area: practiceAreaFor(c.form_type, c.filing_category), location: officeState(c) });
}
