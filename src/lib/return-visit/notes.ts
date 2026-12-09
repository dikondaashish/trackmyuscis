/**
 * Return-visit emails: the four short notes a saved case with NO plan can get, so a free account
 * has a reason to come back.
 *
 *   prediction      "Our prediction for your case is ready", about a day after the case is saved,
 *                   and only when a prediction really exists for it. Sent by the daily job.
 *   status_change   "USCIS updated your case", the first time its status changes. Sent when the
 *                   change arrives from the case engine.
 *   welcome_ending  "Your welcome price ends soon", about a day before a new account's welcome
 *                   price (src/lib/billing/welcome.ts) runs out. Sent by the daily job.
 *
 *   checkout_left   "Your plan isn't on yet", when someone opened the payment page for a case and
 *                   left without paying. Sent by the daily job, an hour to three days later.
 *
 * None says the prediction, the new status or a price: the first two come with a plan (the status
 * is also free to see on the case page, which is where the note sends people), and prices stay
 * out of these emails.
 *
 * The limits, all decided here:
 * - one of each per account and receipt number, ever (the record is written before sending);
 *   the welcome note goes once per account, about one of its cases;
 * - one return-visit email per account per day, whatever the kind or case (the welcome note,
 *   which has a deadline, only keeps half a day clear of another note);
 * - nothing for a case with a plan, an account holding a paid case it hasn't used yet, a case
 *   USCIS has decided, or a receipt number USCIS doesn't recognize;
 * - nothing when case emails are off for the account (Settings, or the link in any email).
 *
 * No imports from the app, so it can be tested on its own.
 */
import { caseFinished } from "../case-finished.ts";
import { WELCOME_PRICE } from "../billing/welcome.ts";

export type NoteKind = "prediction" | "status_change" | "welcome_ending" | "checkout_left";

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
/** The prediction note waits until the case has been saved for this long. */
export const PREDICTION_AFTER_MS = DAY_MS;
/** A case saved longer ago than this no longer gets the prediction note. */
export const PREDICTION_WINDOW_MS = 30 * DAY_MS;
/** An account gets at most one return-visit email in this long. */
export const ACCOUNT_GAP_MS = DAY_MS;
/** How long a new account's welcome price lasts. */
export const WELCOME_MS = WELCOME_PRICE.days * DAY_MS;
/**
 * The welcome note goes out when the welcome price has at most this long left. The job runs once
 * a day, so each account meets one run with between 12 and 36 hours left: "the day before".
 */
export const WELCOME_NOTE_BEFORE_MS = 36 * HOUR_MS;
/** With less than this left the note is no longer sent: it would be read after the price is gone. */
export const WELCOME_NOTE_LATEST_MS = 6 * HOUR_MS;
/**
 * The welcome note can't wait for tomorrow, so it only keeps clear of another note sent in the
 * last half day. (Yesterday's run is a few seconds under a day ago, which the full gap would refuse.)
 */
export const WELCOME_GAP_MS = 12 * HOUR_MS;
/** The checkout note waits this long after the payment page was opened: the person may still be on it. */
export const CHECKOUT_NOTE_AFTER_MS = HOUR_MS;
/** A payment page opened longer ago than this no longer gets the checkout note. */
export const CHECKOUT_NOTE_WINDOW_MS = 3 * DAY_MS;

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
  /** The case has its own lower Case Pass price (premium-price.ts), so the welcome price isn't for it. */
  lowerPrice?: boolean;
};

/** covered: a plan is on this case. spare: its owner has a paid case not yet used on any case. */
export type PlanState = "covered" | "spare" | "none";
export type Person = { email: string | null; firstName: string | null; emailsOn: boolean };
export type SentNote = { userId: string; receiptNumber: string; kind: NoteKind; sentAt: string };
/** An account and when it was made (ISO). */
export type Account = { userId: string; createdAt: string };
/** A payment page someone opened for a case and did not pay on. `startedAt` is ISO. */
export type LeftCheckout = { userId: string; caseId: string; startedAt: string };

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
  | "no_prediction"
  | "no_case"
  | "bought_before"
  | "lower_price";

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
  // The welcome note is about the account's price, so one is enough whichever case it named.
  if (mine.some((s) => s.kind === kind && (kind === "welcome_ending" || sameReceipt(s.receiptNumber, c.receiptNumber)))) return "already_sent";
  // The two notes with a short life keep half a day clear of another note; the others a full day.
  const gap = kind === "welcome_ending" || kind === "checkout_left" ? WELCOME_GAP_MS : ACCOUNT_GAP_MS;
  if (mine.some((s) => now - Date.parse(s.sentAt) < gap)) return "sent_today";
  if (kind === "welcome_ending" && c.lowerPrice) return "lower_price";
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
  /** Accounts made between the two times (ISO), oldest first. */
  accountsCreatedBetween(from: string, to: string, limit: number): Promise<Account[]>;
  /** These saved cases, those that still exist. */
  casesById(caseIds: string[]): Promise<NoteCase[]>;
  /** Every saved case of these accounts, oldest first. */
  casesOf(userIds: string[]): Promise<NoteCase[]>;
  /** Which of these accounts have ever bought a plan (a free launch plan doesn't count). */
  buyers(userIds: string[]): Promise<Set<string>>;
  /** Records the note before it is sent. False when it was already recorded. */
  claim(c: NoteCase, kind: NoteKind, at: string): Promise<boolean>;
  /** Takes the record back after a failed send, so a later try can send it. */
  release(c: NoteCase, kind: NoteKind): Promise<void>;
}

export type Note =
  | { kind: "prediction"; ready: Ready }
  | { kind: "status_change" }
  /** `until` is when the welcome price ends (ISO); `predictionReady` that our prediction exists for the case. */
  | { kind: "welcome_ending"; until: string; predictionReady: boolean }
  | { kind: "checkout_left" };
export type Deliver = (to: { email: string; firstName: string | null }, c: NoteCase, note: Note) => Promise<void>;

export type RunCounts = { sent: number; failed: number; skipped: Partial<Record<Skip | "out_of_time", number>> };

/**
 * When an account's welcome price ends (ISO), by the same rule as welcomePriceUntil: a week after
 * the account was made. Null for an account older than the offer.
 */
export function welcomeEndsAt(createdAt: string): string | null {
  const made = Date.parse(createdAt);
  if (!Number.isFinite(made) || made < Date.parse(WELCOME_PRICE.startsAt)) return null;
  return new Date(made + WELCOME_MS).toISOString();
}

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

/**
 * The daily job's second note: "your welcome price ends soon", for every account whose welcome
 * price runs out within the next day and a half and that still has a case a plan could go on.
 * One per account, about its oldest such case. With `dryRun` nothing is recorded or sent.
 */
export async function runWelcomeNotes(o: {
  store: NoteStore;
  /** That a prediction exists for the case; the note then says so. Never the prediction. */
  predict: (c: NoteCase) => Promise<Ready | null>;
  deliver: Deliver;
  now?: () => number;
  /** Most accounts looked at in one run. */
  limit?: number;
  /** No new account is started after this long. */
  budgetMs?: number;
  dryRun?: boolean;
}): Promise<RunCounts> {
  const clock = o.now ?? Date.now;
  const started = clock();
  const counts: RunCounts = { sent: 0, failed: 0, skipped: {} };
  const skip = (why: Skip | "out_of_time") => void (counts.skipped[why] = (counts.skipped[why] ?? 0) + 1);

  // The price ends a week after the account was made, so "ends within 6 to 36 hours" is a window of sign-up times.
  const from = started - WELCOME_MS + WELCOME_NOTE_LATEST_MS;
  const to = started - WELCOME_MS + WELCOME_NOTE_BEFORE_MS;
  const accounts = (await o.store.accountsCreatedBetween(iso(from), iso(to), o.limit ?? 500)).filter((a) => {
    const made = Date.parse(a.createdAt);
    return made > from && made <= to && welcomeEndsAt(a.createdAt) !== null;
  });
  if (accounts.length === 0) return counts;
  const userIds = accounts.map((a) => a.userId);
  const [cases, buyers, people, sent] = await Promise.all([o.store.casesOf(userIds), o.store.buyers(userIds), o.store.people(userIds), o.store.sent(userIds)]);
  const plans = await o.store.plans(cases);

  for (const account of accounts) {
    if (o.budgetMs !== undefined && clock() - started > o.budgetMs) {
      skip("out_of_time");
      continue;
    }
    // Someone who has bought a plan has no welcome price left, whatever their other cases.
    if (buyers.has(account.userId)) {
      skip("bought_before");
      continue;
    }
    const own = cases.filter((c) => c.userId === account.userId);
    if (own.length === 0) {
      skip("no_case");
      continue;
    }
    const person = people.get(account.userId);
    const reasons = own.map((c) => whyNot("welcome_ending", c, { plan: plans.get(c.id) ?? "none", person, sent }, started));
    const at = reasons.indexOf(null);
    if (at < 0) {
      skip(reasons[0]!);
      continue;
    }
    const c = own[at];
    const ready = await o.predict(c).catch(() => null);
    if (o.dryRun) {
      counts.sent++;
      continue;
    }
    if (!(await o.store.claim(c, "welcome_ending", iso(clock())))) {
      skip("already_sent");
      continue;
    }
    try {
      await o.deliver({ email: person!.email!, firstName: person!.firstName }, c, {
        kind: "welcome_ending",
        until: welcomeEndsAt(account.createdAt)!,
        predictionReady: Boolean(ready && ready.cases >= 1),
      });
      counts.sent++;
    } catch {
      await o.store.release(c, "welcome_ending").catch(() => {});
      counts.failed++;
    }
  }
  return counts;
}

/**
 * The daily job's third note: "your plan isn't on yet", for a case whose payment page was opened
 * and left unpaid between an hour and three days ago. Once per account and case; a case that has
 * a plan by now (they came back and paid) gets nothing. With `dryRun` nothing is recorded or sent.
 */
export async function runCheckoutNotes(o: {
  store: NoteStore;
  /** Payment pages opened between the two times (ISO) and not paid on. Read from the payment provider. */
  left: (from: string, to: string) => Promise<LeftCheckout[]>;
  deliver: Deliver;
  now?: () => number;
  /** No new case is started after this long. */
  budgetMs?: number;
  dryRun?: boolean;
}): Promise<RunCounts> {
  const clock = o.now ?? Date.now;
  const started = clock();
  const counts: RunCounts = { sent: 0, failed: 0, skipped: {} };
  const skip = (why: Skip | "out_of_time") => void (counts.skipped[why] = (counts.skipped[why] ?? 0) + 1);

  const from = started - CHECKOUT_NOTE_WINDOW_MS;
  const to = started - CHECKOUT_NOTE_AFTER_MS;
  const inWindow = (await o.left(iso(from), iso(to))).filter((l) => {
    const at = Date.parse(l.startedAt);
    return at >= from && at <= to;
  });
  // Several tries at paying for one case are one case; the newest tries come first.
  const caseIds = [...new Set(inWindow.sort((a, b) => b.startedAt.localeCompare(a.startedAt)).map((l) => l.caseId))];
  if (caseIds.length === 0) return counts;
  const owner = new Map(inWindow.map((l) => [l.caseId, l.userId]));
  // Only a case that still exists and still belongs to the account that opened the payment page.
  const cases = (await o.store.casesById(caseIds)).filter((c) => owner.get(c.id) === c.userId);
  const byId = new Map(cases.map((c) => [c.id, c]));
  const userIds = [...new Set(cases.map((c) => c.userId))];
  const [plans, people, sent] = await Promise.all([o.store.plans(cases), o.store.people(userIds), o.store.sent(userIds)]);
  const emailed = new Set<string>();

  for (const id of caseIds) {
    const c = byId.get(id);
    if (!c) {
      skip("no_case");
      continue;
    }
    if (o.budgetMs !== undefined && clock() - started > o.budgetMs) {
      skip("out_of_time");
      continue;
    }
    const person = people.get(c.userId);
    const why = emailed.has(c.userId) ? "sent_today" : whyNot("checkout_left", c, { plan: plans.get(c.id) ?? "none", person, sent }, started);
    if (why) {
      skip(why);
      continue;
    }
    if (o.dryRun) {
      emailed.add(c.userId);
      counts.sent++;
      continue;
    }
    if (!(await o.store.claim(c, "checkout_left", iso(clock())))) {
      skip("already_sent");
      continue;
    }
    try {
      await o.deliver({ email: person!.email!, firstName: person!.firstName }, c, { kind: "checkout_left" });
      emailed.add(c.userId);
      counts.sent++;
    } catch {
      await o.store.release(c, "checkout_left").catch(() => {});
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
