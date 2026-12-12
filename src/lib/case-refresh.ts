/**
 * "Refresh" on the case page: a fresh USCIS lookup of one saved case, right away. It comes with a
 * paid plan (Case Pass, Monthly or a Family Pass case); free launch plans don't include it.
 * Safe to import in the browser.
 */

/** One refresh per case in this many seconds, enforced by the server. */
export const REFRESH_SECONDS = 60;

/** Plan kinds that include Refresh. */
export const refreshIncluded = (kind: "monthly" | "pass" | "launch") => kind !== "launch";
