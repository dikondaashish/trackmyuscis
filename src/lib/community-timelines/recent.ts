/**
 * "Our prediction" and "Recent decisions for cases like yours": the newest decided cases that
 * match a case, and the decision date they point to for it. The cases come from the
 * cases people track here and from timelines people shared publicly, put together BEFORE the
 * newest ten are taken, so the list is the true ten most recent whatever their source.
 *
 * A match has the same form and the same kind of case, and the same processing (regular or
 * premium) where the form offers premium. An unknown is never counted as a match: a timeline that
 * doesn't say whether it used premium is set aside (and the count shown), not read as regular,
 * and a different kind of case never fills the list. The office is compared only when both the
 * case and the timeline give one.
 *
 * No imports from the app, so it can be tested on its own.
 */
import { dayOf, isoDay, median } from "./days.ts";

export const SHOWN = 10;
/** With fewer than this many, a middle value says little: the timelines are shown one by one. */
export const MEDIAN_FROM = 5;

export type Candidate = {
  source: "platform" | "reddit";
  category: string | null;
  /** null: not known. */
  premium: boolean | null;
  office: string | null;
  receivedOn: string;
  decidedOn: string;
  outcome: "approved" | "denied";
};

export type Criteria = {
  form: string;
  /** The case's own kind; null when the owner hasn't said. */
  category: string | null;
  /** The site asks for a kind on this form, so a match needs the same one. */
  asksCategory: boolean;
  /** Whether this kind of case can use premium processing at all (null when that depends on the kind). */
  premiumOffered: boolean | null;
  /** Whether this case is on premium processing. */
  premium: boolean;
  /** The case's field office, when the form is handled by field offices and the owner gave it. */
  office: string | null;
};

export type DecisionRow = {
  source: "platform" | "reddit";
  receivedOn: string;
  decidedOn: string;
  days: number;
  outcome: "approved" | "denied";
  office: string | null;
};

export type Recent =
  | {
      state: "ok";
      rows: DecisionRow[];
      /** Every match found, including those beyond the ten shown. */
      matches: number;
      /** The middle wait of the rows shown; null with fewer than MEDIAN_FROM. */
      median: number | null;
      /** Earliest and latest decision date among the rows shown. */
      from: string | null;
      to: string | null;
      /** Same form and kind, left out because something isn't known or differs. */
      setAside: { premiumUnknown: number; otherProcessing: number; otherOffice: number };
    }
  /** The owner hasn't said what kind of case this is, so nothing can be called "like yours". */
  | { state: "needs_category" }
  /** The data couldn't be read. Never shown as "no matching cases". */
  | { state: "error" };

/** The newest matching decisions, from every source together. */
export function pickRecent(criteria: Criteria, candidates: Candidate[]): Recent {
  if (criteria.asksCategory && !criteria.category) return { state: "needs_category" };
  const setAside = { premiumUnknown: 0, otherProcessing: 0, otherOffice: 0 };
  const rows: DecisionRow[] = [];
  for (const c of candidates) {
    if (c.category !== criteria.category) continue;
    const received = dayOf(c.receivedOn);
    const decided = dayOf(c.decidedOn);
    if (received === null || decided === null || decided <= received) continue;
    if (criteria.premiumOffered !== false) {
      if (c.premium === null) {
        setAside.premiumUnknown++;
        continue;
      }
      if (c.premium !== criteria.premium) {
        setAside.otherProcessing++;
        continue;
      }
    }
    if (criteria.office && c.office && c.office !== criteria.office) {
      setAside.otherOffice++;
      continue;
    }
    rows.push({ source: c.source, receivedOn: c.receivedOn, decidedOn: c.decidedOn, days: decided - received, outcome: c.outcome, office: c.office });
  }
  // Newest decision first; on the same day, the later received date, then the source name, so the order never shifts between loads.
  rows.sort((a, b) => b.decidedOn.localeCompare(a.decidedOn) || b.receivedOn.localeCompare(a.receivedOn) || a.source.localeCompare(b.source));
  const shown = rows.slice(0, SHOWN);
  const dates = shown.map((r) => r.decidedOn).sort();
  return {
    state: "ok",
    rows: shown,
    matches: rows.length,
    median: shown.length >= MEDIAN_FROM ? median(shown.map((r) => r.days)) : null,
    from: dates[0] ?? null,
    to: dates[dates.length - 1] ?? null,
    setAside,
  };
}

export type Sources = {
  /** Decided cases people track here, of this form. Throws when they can't be read. */
  platform: () => Promise<Candidate[]>;
  /** Published shared timelines of this form. Throws when they can't be read. */
  shared: () => Promise<Candidate[]>;
};

/**
 * Read both sources and pick. If either can't be read the answer is "error", never a shorter
 * list: half the data would look like a real, smaller sample.
 */
export async function recentDecisions(criteria: Criteria, sources: Sources): Promise<Recent> {
  if (criteria.asksCategory && !criteria.category) return { state: "needs_category" };
  try {
    const [platform, shared] = await Promise.all([sources.platform(), sources.shared()]);
    return pickRecent(criteria, [...platform, ...shared]);
  } catch {
    return { state: "error" };
  }
}

/** Days added on top of the typical wait, so the date errs on the late side. Always shown to the person. */
export const MARGIN_DAYS = 3;

export type Prediction = {
  /**
   * date: the predicted day is still ahead. soon: it has passed, but cases like this one have
   * taken longer. late: this case has waited longer than every one of them.
   */
  kind: "date" | "soon" | "late";
  /** The predicted decision day: received + typical + margin. */
  on: string;
  /** The median wait of the matching cases, in whole days. */
  typical: number;
  margin: number;
  /** typical + margin. */
  total: number;
  cases: number;
  shortest: number;
  longest: number;
};

/**
 * Our prediction for a case still waiting: the day USCIS received it, plus the median wait of the
 * matching decisions shown, plus MARGIN_DAYS. Made from however many matches there are (one is
 * enough), so the count always goes with it. Null with no matches or no received date.
 */
export function predictDecision(rows: DecisionRow[], receivedOn: string, waited: number): Prediction | null {
  const received = dayOf(receivedOn);
  const middle = median(rows.map((r) => r.days));
  if (received === null || middle === null) return null;
  const typical = Math.round(middle);
  const total = typical + MARGIN_DAYS;
  const waits = rows.map((r) => r.days);
  const [shortest, longest] = [Math.min(...waits), Math.max(...waits)];
  const kind = waited > longest + MARGIN_DAYS ? "late" : waited > total ? "soon" : "date";
  return { kind, on: isoDay(received + total), typical, margin: MARGIN_DAYS, total, cases: rows.length, shortest, longest };
}
