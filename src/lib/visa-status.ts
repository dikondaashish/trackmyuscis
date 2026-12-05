import { caseFinished } from "./case-finished.ts";

/** The statuses a person can pick under the logo in the dashboard. Saved in user_metadata.visa_status. */
export const VISA_STATUSES = [
  { value: "f1", label: "F-1 student" },
  { value: "f1-opt", label: "F-1 OPT" },
  { value: "f1-stem-opt", label: "F-1 STEM OPT" },
  { value: "h1b", label: "H-1B" },
  { value: "h4", label: "H-4" },
  { value: "l1", label: "L-1" },
  { value: "o1", label: "O-1" },
  { value: "gc-pending", label: "Green card pending" },
  { value: "gc-holder", label: "Green card holder" },
  { value: "other", label: "Other" },
] as const;

export type VisaStatus = (typeof VISA_STATUSES)[number]["value"];

export function asVisaStatus(value: unknown): VisaStatus | null {
  return VISA_STATUSES.some((s) => s.value === value) ? (value as VisaStatus) : null;
}

/** Forms that mean the person is on the way to a green card, whatever the category. */
const GREEN_CARD_PENDING = new Set(["I-485", "I-140", "I-130", "I-360", "I-526", "I-526E", "I-829", "I-601", "I-730"]);
/** Forms only a green card holder files. */
const GREEN_CARD_HOLDER = new Set(["N-400", "I-90", "I-751"]);

/**
 * The status one case points to, from its form and what it's for (filing-category.ts).
 * Null when the case doesn't say enough (an I-765 with no category, a K-1 petition, an appeal).
 */
export function statusFromCase(formType: string | null, category: string | null): VisaStatus | null {
  if (!formType) return null;
  if (GREEN_CARD_PENDING.has(formType)) return "gc-pending";
  if (GREEN_CARD_HOLDER.has(formType)) return "gc-holder";
  switch (formType) {
    case "I-765":
      return (
        ({ c3a: "f1", c3b: "f1-opt", c3c: "f1-stem-opt", c9: "gc-pending", c26: "h4" } as Record<string, VisaStatus>)[category ?? ""] ?? null
      );
    case "I-129":
      if (!category || category.startsWith("i129-h1b")) return "h1b"; // Most I-129s people save here are H-1B.
      return category === "i129-l1" ? "l1" : category === "i129-o1" ? "o1" : null;
    case "I-539":
      if (category === "i539-h4" || category === "i539-h4-cos") return "h4";
      return category === "i539-f1-j1" || category === "i539-fmj-ext" ? "f1" : null;
    case "I-131":
      return category === "i131-reentry" ? "gc-holder" : category === "i131-advance-parole" ? "gc-pending" : null;
    default:
      return null;
  }
}

export type StatusCase = {
  form_type: string | null;
  filing_category: string | null;
  current_status: string | null;
  status_changed_at: string | null;
  created_at: string;
  uscis_not_found?: boolean;
};

/**
 * The status the person's cases point to: the newest case USCIS hasn't decided yet that says
 * enough. Decided cases (approved, denied, card mailed…) never count, and neither does how many
 * cases of one kind there are: one open STEM OPT case beats five open H-1B cases saved before it.
 */
export function statusFromCases(cases: StatusCase[]): { status: VisaStatus; form: string } | null {
  const open = cases
    .filter((c) => !c.uscis_not_found && !caseFinished(c.current_status))
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  for (const c of open) {
    const status = statusFromCase(c.form_type, c.filing_category);
    if (status) return { status, form: c.form_type! };
  }
  return null;
}

/** The newest thing that happened to any case: one was added, or its status changed. */
function lastCaseChange(cases: StatusCase[]): number | null {
  let last: number | null = null;
  for (const c of cases)
    for (const t of [c.created_at, c.status_changed_at]) {
      const ms = t ? Date.parse(t) : NaN;
      if (!Number.isNaN(ms) && (last === null || ms > last)) last = ms;
    }
  return last;
}

/**
 * The status shown under the logo. A status the person picked stays until a case is added or
 * changes after they picked it; then the cases decide again. With no case that says enough,
 * their pick (or nothing) is kept.
 */
export function effectiveStatus(
  picked: VisaStatus | null,
  pickedAt: string | null,
  cases: StatusCase[],
): { status: VisaStatus | null; fromForm: string | null } {
  const auto = statusFromCases(cases);
  if (!auto) return { status: picked, fromForm: null };
  const changed = lastCaseChange(cases);
  const pickedMs = pickedAt ? Date.parse(pickedAt) : NaN;
  if (picked && !Number.isNaN(pickedMs) && (changed === null || pickedMs >= changed)) return { status: picked, fromForm: null };
  return { status: auto.status, fromForm: auto.form };
}
