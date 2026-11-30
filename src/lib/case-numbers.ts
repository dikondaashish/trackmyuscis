import { caseFinished } from "@/lib/case-finished";
import { receivedOn } from "@/lib/case-outlook";
import { lastStatusChange, shortDate, type CaseRow } from "@/lib/cases";

const DAY = 86_400_000;
const utc = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

/** The few numbers worth seeing at a glance under a case's status. Only what we know. */
export function caseNumbers(
  c: Pick<CaseRow, "current_status" | "status_history" | "status_description" | "status_changed_at" | "last_checked_at">,
  now = Date.now(),
): { label: string; value: string }[] {
  if (!c.current_status) return [];
  const today = Math.floor(now / DAY) * DAY;
  const finished = caseFinished(c.current_status);
  const out: { label: string; value: string }[] = [];

  const received = receivedOn(c);
  if (received !== null && received <= today) {
    out.push(finished ? { label: "Received by USCIS", value: utc.format(received) } : { label: "With USCIS for", value: days(Math.round((today - received) / DAY)) });
  }

  const changed = lastStatusChange(c);
  const since = changed ? Date.parse(`${changed} UTC`) : NaN;
  if (changed && Number.isFinite(since) && since <= today + DAY) {
    out.push(finished ? { label: "Last update", value: changed } : { label: "In this status for", value: days(Math.max(0, Math.round((today - since) / DAY))) });
  }

  const updates = (Array.isArray(c.status_history) ? c.status_history : []).filter((h) => h && typeof h.completedText === "string" && h.completedText.trim()).length;
  if (updates > 0) out.push({ label: "Updates from USCIS", value: String(updates) });

  if (c.last_checked_at) out.push({ label: "Last checked", value: shortDate.format(new Date(c.last_checked_at)) });
  return out;
}
