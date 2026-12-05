/**
 * Rules for four more dashboard checks. Worked out in the browser only. Checked 2026-12-05:
 * - Job change (AC21): uscis.gov/i-485supj and 8 CFR 245.25 (LII copy): the I-485 "pending for 180
 *   days or more"; the I-140 approved, or pending and later approved, and not revoked; the new job "in
 *   the same or a similar occupational classification"; tell USCIS with Form I-485 Supplement J.
 * - Travel abroad: 8 CFR 211.1(a)(2) (a green card works for re-entry after "a temporary absence of
 *   less than 1 year"), 8 CFR 223.2(b)(1) (file the re-entry permit "while in the United States"),
 *   223.3(a)(1) (valid "2 years from the date of issuance"), USCIS "International travel as a
 *   permanent resident" (abandonment can be found in shorter trips). Naturalization: an absence over 6
 *   months is presumed to break continuous residence, 1 year or more breaks it (see naturalization.ts).
 * - CPT: 8 CFR 214.2(f)(10)(i): "one year or more of full time curricular practical training" ends
 *   eligibility for post-completion OPT; the paragraph doesn't count part-time CPT.
 * - Family categories: uscis.gov/family/family-of-us-citizens and family-of-green-card-holders.
 */
import { BREAK_TRIP_DAYS, LONG_TRIP_DAYS } from "./naturalization.ts";
import { addDays, daysBetween } from "./opt-dates.ts";

/* ------------------------------------------------------------------ job change (AC21) */

export const PORT_DAYS = 180;

export type I140State = "approved" | "pending" | "revoked";

export type JobChange =
  | { kind: "ready"; since: string }
  | { kind: "wait"; from: string; daysLeft: number }
  | { kind: "pending-i140"; from: string }
  | { kind: "no"; reason: "revoked" | "different-job" };

/** Whether someone with a pending employment-based I-485 can move to a new job and keep the case. */
export function jobChange(i485Filed: string, today: string, i140: I140State, sameOrSimilar: boolean): JobChange {
  if (i140 === "revoked") return { kind: "no", reason: "revoked" };
  if (!sameOrSimilar) return { kind: "no", reason: "different-job" };
  const from = addDays(i485Filed, PORT_DAYS);
  if (today < from) return { kind: "wait", from, daysLeft: daysBetween(today, from) };
  return i140 === "approved" ? { kind: "ready", since: from } : { kind: "pending-i140", from };
}

/* ------------------------------------------------------------------ travel abroad */

export type TravelRisk = "short" | "long" | "year";

export type Travel = {
  /** Whole days outside the U.S. (the days you leave and come back don't count). */
  days: number;
  risk: TravelRisk;
  /** The day the trip reaches 6 months (181 days abroad) and 1 year (365 days abroad). */
  sixMonthsOn: string;
  yearOn: string;
};

export function travelCheck(left: string, back: string): Travel {
  const days = Math.max(0, daysBetween(left, back) - 1);
  return {
    days,
    risk: days >= BREAK_TRIP_DAYS ? "year" : days > LONG_TRIP_DAYS ? "long" : "short",
    sixMonthsOn: addDays(left, LONG_TRIP_DAYS + 1),
    yearOn: addDays(left, BREAK_TRIP_DAYS),
  };
}

/* ------------------------------------------------------------------ CPT */

export const FULL_TIME_CPT_LIMIT = 365;

export type CptPeriod = { start: string; end: string; fullTime: boolean };

/** Days of full-time and part-time CPT (each day counted once), and whether OPT is still possible. */
export function cptTotals(periods: CptPeriod[]) {
  const count = (full: boolean) => {
    const days = new Set<string>();
    for (const p of periods)
      if (p.fullTime === full && p.end >= p.start)
        for (let d = p.start; d <= p.end; d = addDays(d, 1)) {
          days.add(d);
          if (days.size > 5000) break;
        }
    return days.size;
  };
  const fullTime = count(true);
  return { fullTime, partTime: count(false), left: Math.max(0, FULL_TIME_CPT_LIMIT - fullTime), optOk: fullTime < FULL_TIME_CPT_LIMIT };
}

/* ------------------------------------------------------------------ family categories */

export type Petitioner = "citizen" | "resident";
export type Relative = "spouse" | "child" | "parent" | "sibling";

export type FamilyAnswer =
  | { kind: "immediate" }
  | { kind: "preference"; category: "F1" | "F2A" | "F2B" | "F3" | "F4" }
  | { kind: "not-yet"; reason: string }
  | { kind: "none"; reason: string };

/**
 * Which family category applies. `relativeUnder21` and `relativeMarried` matter for children;
 * `petitionerAdult` (21 or older) matters for parents and siblings.
 */
export function familyCategory(
  petitioner: Petitioner,
  relative: Relative,
  opts: { relativeUnder21?: boolean; relativeMarried?: boolean; petitionerAdult?: boolean },
): FamilyAnswer {
  const { relativeUnder21 = false, relativeMarried = false, petitionerAdult = true } = opts;
  if (relative === "spouse") return petitioner === "citizen" ? { kind: "immediate" } : { kind: "preference", category: "F2A" };
  if (relative === "child") {
    if (petitioner === "citizen") {
      if (relativeMarried) return { kind: "preference", category: "F3" };
      return relativeUnder21 ? { kind: "immediate" } : { kind: "preference", category: "F1" };
    }
    if (relativeMarried) return { kind: "none", reason: "A green card holder can't petition for a married son or daughter." };
    return { kind: "preference", category: relativeUnder21 ? "F2A" : "F2B" };
  }
  if (petitioner === "resident")
    return {
      kind: "none",
      reason: `A green card holder can't petition for a ${relative === "parent" ? "parent" : "brother or sister"}. Once they become a citizen, they can.`,
    };
  if (!petitionerAdult)
    return {
      kind: "not-yet",
      reason: `A citizen has to be 21 or older to petition for a ${relative === "parent" ? "parent" : "brother or sister"}.`,
    };
  return relative === "parent" ? { kind: "immediate" } : { kind: "preference", category: "F4" };
}
