/**
 * USCIS may have given a pending Form I-130 or I-751 case a new receipt number that starts with
 * IOE, without a new receipt notice (alert on Case Status Online, read 2026-12-24). The person
 * finds the new number and enters it on the case page; the case, its name and its plan stay.
 * We never look for the new number ourselves: only numbers people give us are checked.
 *
 * Rules only, no database or network, so this is safe in the browser and easy to test. The server
 * action replaceMyReceipt (dashboard/actions.ts) supplies the real steps.
 */
import { caseFinished } from "./case-finished.ts";

/** The forms the USCIS alert names. */
const FORMS = ["I-130", "I-751"];

export type ReplaceableCase = {
  receipt_number: string;
  form_type: string | null;
  current_status: string | null;
  uscis_not_found: boolean;
};

/**
 * Can this case have a replaced number? Its number doesn't start with IOE, and it's one of the two
 * forms (or USCIS doesn't recognize the number, so we can't know the form). Decided cases are left
 * out, but not ones that only say "closed": USCIS may close the old number when it moves the case.
 */
export function mayHaveNewNumber(c: ReplaceableCase): boolean {
  if (c.receipt_number.startsWith("IOE")) return false;
  if (caseFinished(c.current_status) && !/\bclosed\b/i.test(c.current_status ?? "")) return false;
  return c.form_type ? FORMS.includes(c.form_type) : c.uscis_not_found;
}

export type ReplaceResult =
  | "replaced"
  | "not-eligible"
  | "invalid"
  | "already-saved"
  | "daily-limit"
  | "not-found"
  | "wrong-form"
  | "failed";

/** What the status checker says about the new number. */
export type LookedUp = { status: string | null; formType: string | null; notFound?: boolean; lastErrorCode: number | null };

export type ReplaceSteps = {
  /** The account already has this number on another case. */
  alreadySaved: (receipt: string) => Promise<boolean>;
  /** Counts this try towards the daily limit on new numbers; false when the limit is reached. */
  countTry: () => Promise<boolean>;
  /** Registers the number with the status checker, which looks it up with USCIS. */
  lookUp: (receipt: string) => Promise<LookedUp>;
  /** Stops the status checker following a number we didn't keep. */
  forget: (receipt: string) => Promise<unknown>;
  /** Puts the new number on the case, only if it still has the old one. */
  swap: (from: string, to: string) => Promise<boolean>;
  /** Makes the status checker's list match the saved cases and copies the statuses. */
  sync: () => Promise<unknown>;
};

/**
 * Checks the new number with USCIS first, and only then puts it on the case. The new number must be
 * for the same form, so a plan can't be moved to a different kind of case.
 */
export async function replaceReceipt(c: ReplaceableCase, receipt: string, steps: ReplaceSteps): Promise<ReplaceResult> {
  if (!mayHaveNewNumber(c)) return "not-eligible";
  if (!/^IOE\d{10}$/.test(receipt)) return "invalid";
  if (await steps.alreadySaved(receipt)) return "already-saved";
  if (!(await steps.countTry())) return "daily-limit";

  const reject = async (why: ReplaceResult) => {
    await steps.forget(receipt).catch(() => {});
    return why;
  };
  const found = await steps.lookUp(receipt).catch(() => null);
  if (!found) return reject("failed");
  if (found.notFound ?? (!found.status && (found.lastErrorCode === 404 || found.lastErrorCode === 422))) return reject("not-found");
  const form = found.formType?.trim().toUpperCase();
  if (!found.status || !form) return reject("failed");
  if (c.form_type ? form !== c.form_type : !FORMS.includes(form)) return reject("wrong-form");

  const swapped = await steps.swap(c.receipt_number, receipt).catch(() => false);
  // Sync either way: it drops the old number, or the new one if the swap didn't happen. If it fails
  // after a swap, the dashboard tries again, because the case is saved as not yet registered.
  await steps.sync().catch(() => {});
  return swapped ? "replaced" : "failed";
}
