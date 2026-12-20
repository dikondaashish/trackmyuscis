/**
 * The engine checks every saved case about once a day but only posts back when a status changes,
 * so our copy of last_checked_at goes stale on quiet cases and the case page would show an old
 * "Checked" date. This copies the engine's own check dates across. Only the date: statuses still
 * arrive through the signed webhook, which also sends the emails.
 *
 * No imports through "@/", so the tests can load it directly.
 */

export type CheckDateRow = { id: string; receipt_number: string; last_checked_at: string | null };
export type RemoteCheck = { receiptNumber: string; lastCheckedAt: string | null };

/** The rows whose engine check is newer than ours, with the engine's date. */
export function newerCheckDates(rows: CheckDateRow[], remote: RemoteCheck[]): { id: string; last_checked_at: string }[] {
  const byReceipt = new Map(remote.map((r) => [r.receiptNumber, r.lastCheckedAt]));
  const out: { id: string; last_checked_at: string }[] = [];
  for (const row of rows) {
    const theirs = byReceipt.get(row.receipt_number);
    if (!theirs) continue;
    const t = Date.parse(theirs);
    if (!Number.isFinite(t)) continue;
    const ours = row.last_checked_at ? Date.parse(row.last_checked_at) : NaN;
    if (Number.isFinite(ours) && ours >= t) continue;
    out.push({ id: row.id, last_checked_at: new Date(t).toISOString() });
  }
  return out;
}

/** Rows grouped by account, in the order first seen. */
export function byAccount<T extends { user_id: string }>(rows: T[]): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const list = groups.get(row.user_id);
    if (list) list.push(row);
    else groups.set(row.user_id, [row]);
  }
  return groups;
}
