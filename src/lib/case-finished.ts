/**
 * Has USCIS finished with a case? Read from the status title alone, so it works for titles we
 * have no page for. Safe to import in the browser.
 *
 * Finished means USCIS has decided the case, or is past the decision: a card or document is
 * being made, is in the mail or has arrived. After that a case gets at most a few delivery
 * updates, so we don't sell email alerts for it, and a monthly plan stops renewing.
 */

/** Titles that use a decision word about something other than the case itself, or undo a decision. */
const NOT_THE_CASE = /\b(expedite|reschedul\w*|fee waiver|premium processing|reopen\w*|recommended)\b/i;

/** USCIS decided the case, or the person ended it. */
const DECIDED = /\b(approved|denied|rejected|withdrawn|withdrawal|revoked|terminated|abandoned)\b|\bcase (was )?closed\b/i;

/** After an approval: the card, travel document or certificate is made, mailed or delivered. */
const DELIVERY = /\b(card|document|certificate)\b.*\b(produced|mailed|delivered|picked up|issued|returned|destroyed)\b/i;

export function caseFinished(status: string | null | undefined): boolean {
  if (!status || NOT_THE_CASE.test(status)) return false;
  return DECIDED.test(status) || DELIVERY.test(status);
}
