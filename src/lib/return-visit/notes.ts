/**
 * Return-visit emails: the two short notes a saved case with NO plan can get, so a free account
 * has a reason to come back.
 *
 *   prediction     "Our prediction for your case is ready", about a day after the case is saved,
 *                  and only when a prediction really exists for it. Sent by the daily job.
 *   status_change  "USCIS updated your case", the first time its status changes. Sent when the
 *                  change arrives from the case engine.
 *
 * Neither says the prediction or the new status: those come with a plan (the status is also free
 * to see on the case page, which is where the note sends people).
 *
 * The limits, all decided here:
 * - one of each per account and receipt number, ever (the record is written before sending);
 * - one return-visit email per account per day, whatever the kind or case;
 * - nothing for a case with a plan, an account holding a paid case it hasn't used yet, a case
 *   USCIS has decided, or a receipt number USCIS doesn't recognize;
 * - nothing when case emails are off for the account (Settings, or the link in any email).
 *
 * No imports from the app, so it can be tested on its own.
 */
import { caseFinished } from "../case-finished.ts";

export type NoteKind = "prediction" | "status_change";

const DAY_MS = 86_400_000;
/** The prediction note waits until the case has been saved for this long. */
export const PREDICTION_AFTER_MS = DAY_MS;
/** A case saved longer ago than this no longer gets the prediction note. */
export const PREDICTION_WINDOW_MS = 30 * DAY_MS;
/** An account gets at most one return-visit email in this long. */
export const ACCOUNT_GAP_MS = DAY_MS;

/** A saved case, as much of it as the notes need. */
export type NoteCase = {
  id: string;
  userId: string;
  receiptNumber: string;
  /** What we call the case in lists ("Initial OPT"). */
  title: string;
  /** When it was saved (ISO). */
  createdAt: string;
  status: string | null;
  notFound: boolean;
  checksStopped: boolean;
};

/** covered: a plan is on this case. spare: its owner has a paid case not yet used on any case. */
export type PlanState = "covered" | "spare" | "none";
export type Person = { email: string | null; firstName: string | null; emailsOn: boolean };
export type SentNote = { userId: string; receiptNumber: string; kind: NoteKind; sentAt: string };

/** That a prediction exists, and what may be said about it. Never the prediction itself. */
export type Ready = {
  /** How many decided cases it is worked out from. */
  cases: number;
  /** It is a date (not "any day now" or "taking longer"), so the note may say "decision date". */
  dated: boolean;
};

export type Skip =
  | "has_plan"
  | "paid_case_unused"
  | "not_found"
  | "no_status"
  | "decided"
  | "emails_off"
  | "no_address"
  | "already_sent"
  | "sent_today"
  | "too_new"
  | "too_old"
  | "no_prediction";

const sameReceipt = (a: string, b: string) => a.trim().toUpperCase() === b.trim().toUpperCase();

/**
 * Why this case does not get this note now, or null when it does. `sent` is every return-visit
 * email already recorded for the case's owner.
 */
export function whyNot(
  kind: NoteKind,
  c: NoteCase,
  facts: { plan: PlanState; person: Person | undefined; sent: SentNote[] },
  now: number,
): Skip | null {
  if (facts.plan === "covered") return "has_plan";
  if (facts.plan === "spare") return "paid_case_unused";
  if (c.notFound || c.checksStopped) return "not_found";
  if (!c.status) return "no_status";
  if (caseFinished(c.status)) return "decided";
  if (!facts.person?.emailsOn) return "emails_off";
  if (!facts.person.email) return "no_address";
  const mine = facts.sent.filter((s) => s.userId === c.userId);
  if (mine.some((s) => s.kind === kind && sameReceipt(s.receiptNumber, c.receiptNumber))) return "already_sent";
  if (mine.some((s) => now - Date.parse(s.sentAt) < ACCOUNT_GAP_MS)) return "sent_today";
  if (kind === "prediction") {
    const age = now - Date.parse(c.createdAt);
    if (!(age >= PREDICTION_AFTER_MS)) return "too_new";
    if (age > PREDICTION_WINDOW_MS) return "too_old";
  }
  return null;
}

export interface NoteStore {
  /** Cases saved between the two times (ISO), oldest first. */
  casesSavedBetween(from: string, to: string, limit: number): Promise<NoteCase[]>;
  /** By case ID: whether a plan covers it, or its owner holds a paid case not yet used. */
  plans(cases: NoteCase[]): Promise<Map<string, PlanState>>;
  /** By account ID. */
  people(userIds: string[]): Promise<Map<string, Person>>;
  /** Every return-visit email recorded for these accounts. */
  sent(userIds: string[]): Promise<SentNote[]>;
  /** Records the note before it is sent. False when it was already recorded. */
  claim(c: NoteCase, kind: NoteKind, at: string): Promise<boolean>;
  /** Takes the record back after a failed send, so a later try can send it. */
  release(c: NoteCase, kind: NoteKind): Promise<void>;
}

export type Note = { kind: "prediction"; ready: Ready } | { kind: "status_change" };
export type Deliver = (to: { email: string; firstName: string | null }, c: NoteCase, note: Note) => Promise<void>;

export type RunCounts = { sent: number; failed: number; skipped: Partial<Record<Skip | "out_of_time", number>> };

const iso = (t: number) => new Date(t).toISOString();

/**
 * The daily job: the prediction note for every case that is due one. With `dryRun` nothing is
 * recorded or sent, and `sent` counts the notes that would have gone out.
 */
export async function runPredictionNotes(o: {
  store: NoteStore;
  /** That a prediction exists for the case, by the same rule as its own page. Null when none does. */
  predict: (c: NoteCase) => Promise<Ready | null>;
  deliver: Deliver;
  now?: () => number;
  /** Most cases looked at in one run. */
  limit?: number;
  /** No new case is started after this long. */
  budgetMs?: number;
  dryRun?: boolean;
}): Promise<RunCounts> {
  const clock = o.now ?? Date.now;
  const started = clock();
  const counts: RunCounts = { sent: 0, failed: 0, skipped: {} };
  const skip = (why: Skip | "out_of_time") => void (counts.skipped[why] = (counts.skipped[why] ?? 0) + 1);

  const cases = await o.store.casesSavedBetween(iso(started - PREDICTION_WINDOW_MS), iso(started - PREDICTION_AFTER_MS), o.limit ?? 500);
  if (cases.length === 0) return counts;
  const userIds = [...new Set(cases.map((c) => c.userId))];
  const [plans, people, sent] = await Promise.all([o.store.plans(cases), o.store.people(userIds), o.store.sent(userIds)]);
  // One note per account per run: a second case of the same account waits for another day.
  const emailed = new Set<string>();

  for (const c of cases) {
    if (o.budgetMs !== undefined && clock() - started > o.budgetMs) {
      skip("out_of_time");
      continue;
    }
    const person = people.get(c.userId);
    const why = emailed.has(c.userId) ? "sent_today" : whyNot("prediction", c, { plan: plans.get(c.id) ?? "none", person, sent }, started);
    if (why) {
      skip(why);
      continue;
    }
    const ready = await o.predict(c).catch(() => null);
    if (!ready || ready.cases < 1) {
      skip("no_prediction");
      continue;
    }
    if (o.dryRun) {
      emailed.add(c.userId);
      counts.sent++;
      continue;
    }
    if (!(await o.store.claim(c, "prediction", iso(clock())))) {
      skip("already_sent");
      continue;
    }
    try {
      await o.deliver({ email: person!.email!, firstName: person!.firstName }, c, { kind: "prediction", ready });
      emailed.add(c.userId);
      counts.sent++;
    } catch {
      await o.store.release(c, "prediction").catch(() => {});
      counts.failed++;
    }
  }
  return counts;
}

export type StatusNoteResult = { outcome: "sent" } | { outcome: "skipped"; why: Skip } | { outcome: "failed" };

/**
 * The status-change note for one case whose status has just changed (`c.status` is the new one).
 * "failed" means the email could not be sent and nothing is recorded, so the caller may try again.
 */
export async function sendStatusNote(o: { store: NoteStore; deliver: Deliver; c: NoteCase; now?: () => number }): Promise<StatusNoteResult> {
  const now = (o.now ?? Date.now)();
  const { c, store } = o;
  const [plans, people, sent] = await Promise.all([store.plans([c]), store.people([c.userId]), store.sent([c.userId])]);
  const person = people.get(c.userId);
  const why = whyNot("status_change", c, { plan: plans.get(c.id) ?? "none", person, sent }, now);
  if (why) return { outcome: "skipped", why };
  if (!(await store.claim(c, "status_change", iso(now)))) return { outcome: "skipped", why: "already_sent" };
  try {
    await o.deliver({ email: person!.email!, firstName: person!.firstName }, c, { kind: "status_change" });
    return { outcome: "sent" };
  } catch {
    await store.release(c, "status_change").catch(() => {});
    return { outcome: "failed" };
  }
}
