/**
 * Return-visit emails: who gets which note, that nobody gets one twice, and what the notes say.
 * The store here is in memory; its `claim` refuses a second note of a kind for the same account
 * and receipt number, as the unique index in the database does.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  runCheckoutNotes,
  runPredictionNotes,
  runWelcomeNotes,
  sendStatusNote,
  welcomeEndsAt,
  whyNot,
  type Account,
  type LeftCheckout,
  type Note,
  type NoteCase,
  type NoteStore,
  type Person,
  type PlanState,
  type Ready,
  type SentNote,
} from "../../src/lib/return-visit/notes.ts";
import { checkoutLeftNote, predictionNote, statusChangeNote, unlockUrl, welcomeEndingNote, welcomeLastDay } from "../../src/lib/return-visit/emails.ts";

const DAY = 86_400_000;
const NOW = Date.parse("2026-12-10T15:00:00Z");
const ago = (days: number) => new Date(NOW - days * DAY).toISOString();

const aCase = (more: Partial<NoteCase> = {}): NoteCase => ({
  id: "case-1",
  userId: "asha",
  receiptNumber: "IOE0912345678",
  title: "Initial OPT",
  createdAt: ago(2),
  status: "Case Was Received",
  notFound: false,
  checksStopped: false,
  ...more,
});
const asha: Person = { email: "asha@example.com", firstName: "Asha", emailsOn: true };
const free = { plan: "none" as PlanState, person: asha, sent: [] as SentNote[] };
const READY: Ready = { cases: 14, dated: true };

type Sent = { to: string; caseId: string; note: Note };

/** A store, a mail server and a clock in memory. */
function world(
  o: { cases?: NoteCase[]; people?: Record<string, Person>; plans?: Record<string, PlanState>; sent?: SentNote[]; accounts?: Account[]; buyers?: string[]; left?: LeftCheckout[] } = {},
) {
  const w = {
    now: NOW,
    accounts: o.accounts ?? [],
    left: o.left ?? [],
    buyers: new Set(o.buyers ?? []),
    cases: o.cases ?? [aCase()],
    people: new Map(Object.entries(o.people ?? { asha })),
    plans: new Map(Object.entries(o.plans ?? {})),
    log: [...(o.sent ?? [])],
    mail: [] as Sent[],
    /** Sends that should fail, counted down. */
    failures: 0,
    predictions: new Map<string, Ready | null>(),
  };
  // The welcome note is once per account, whichever case it named (the second unique index).
  const key = (s: { userId: string; receiptNumber: string; kind: string }) =>
    s.kind === "welcome_ending" ? `${s.userId}|${s.kind}` : `${s.userId}|${s.receiptNumber.toUpperCase()}|${s.kind}`;
  const store: NoteStore = {
    async accountsCreatedBetween(from, to, limit) {
      return w.accounts
        .filter((a) => a.createdAt >= from && a.createdAt <= to)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .slice(0, limit);
    },
    async casesById(ids) {
      return w.cases.filter((c) => ids.includes(c.id));
    },
    async casesOf(ids) {
      return w.cases.filter((c) => ids.includes(c.userId)).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },
    async buyers(ids) {
      return new Set(ids.filter((id) => w.buyers.has(id)));
    },
    async casesSavedBetween(from, to, limit) {
      return w.cases
        .filter((c) => c.createdAt >= from && c.createdAt <= to)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .slice(0, limit);
    },
    async plans(cases) {
      return new Map(cases.map((c) => [c.id, w.plans.get(c.id) ?? "none"]));
    },
    async people(ids) {
      return new Map(ids.flatMap((id) => (w.people.has(id) ? [[id, w.people.get(id)!] as const] : [])));
    },
    async sent(ids) {
      return w.log.filter((s) => ids.includes(s.userId));
    },
    async claim(c, kind, at) {
      const note = { userId: c.userId, receiptNumber: c.receiptNumber, kind, sentAt: at };
      if (w.log.some((s) => key(s) === key(note))) return false;
      w.log.push(note);
      return true;
    },
    async release(c, kind) {
      w.log = w.log.filter((s) => key(s) !== key({ userId: c.userId, receiptNumber: c.receiptNumber, kind }));
    },
  };
  const deliver = async (to: { email: string }, c: NoteCase, note: Note) => {
    if (w.failures > 0) {
      w.failures--;
      throw new Error("mail server down");
    }
    w.mail.push({ to: to.email, caseId: c.id, note });
  };
  const predict = async (c: NoteCase) => (w.predictions.has(c.id) ? w.predictions.get(c.id)! : READY);
  return {
    w,
    store,
    daily: (more: { dryRun?: boolean } = {}) => runPredictionNotes({ store, predict, deliver, now: () => w.now, ...more }),
    checkout: (more: { dryRun?: boolean } = {}) =>
      runCheckoutNotes({ store, left: async (from, to) => w.left.filter((l) => l.startedAt >= from && l.startedAt <= to), deliver, now: () => w.now, ...more }),
    welcome: (more: { dryRun?: boolean } = {}) => runWelcomeNotes({ store, predict, deliver, now: () => w.now, ...more }),
    changed: (c: NoteCase) => sendStatusNote({ store, deliver, c, now: () => w.now }),
  };
}

// Who gets a note ----------------------------------------------------------------------------

test("a case with no plan, saved a day or more ago, is due the prediction note", () => {
  assert.equal(whyNot("prediction", aCase(), free, NOW), null);
  assert.equal(whyNot("prediction", aCase({ createdAt: ago(1) }), free, NOW), null);
  assert.equal(whyNot("prediction", aCase({ createdAt: ago(30) }), free, NOW), null);
});

test("the prediction note waits a day and stops after 30", () => {
  assert.equal(whyNot("prediction", aCase({ createdAt: ago(0.5) }), free, NOW), "too_new");
  assert.equal(whyNot("prediction", aCase({ createdAt: ago(31) }), free, NOW), "too_old");
  // The status-change note has no such window: an old case's first change still gets it.
  assert.equal(whyNot("status_change", aCase({ createdAt: ago(200) }), free, NOW), null);
  assert.equal(whyNot("status_change", aCase({ createdAt: ago(0.1) }), free, NOW), null);
});

test("a case with a plan, or an account with a paid case still to use, gets neither note", () => {
  for (const kind of ["prediction", "status_change"] as const) {
    assert.equal(whyNot(kind, aCase(), { ...free, plan: "covered" }, NOW), "has_plan");
    assert.equal(whyNot(kind, aCase(), { ...free, plan: "spare" }, NOW), "paid_case_unused");
  }
});

test("nothing once USCIS has decided the case, or for a receipt number it doesn't recognize", () => {
  for (const status of ["Case Was Approved", "Case Was Denied", "Card Was Mailed To Me", "Card Was Delivered To Me By The Post Office"]) {
    assert.equal(whyNot("prediction", aCase({ status }), free, NOW), "decided", status);
    assert.equal(whyNot("status_change", aCase({ status }), free, NOW), "decided", status);
  }
  assert.equal(whyNot("prediction", aCase({ notFound: true }), free, NOW), "not_found");
  assert.equal(whyNot("prediction", aCase({ checksStopped: true }), free, NOW), "not_found");
  assert.equal(whyNot("prediction", aCase({ status: null }), free, NOW), "no_status");
  // A request for evidence is not a decision: the case is still open.
  assert.equal(whyNot("status_change", aCase({ status: "Request for Additional Evidence Was Sent" }), free, NOW), null);
});

test("case emails switched off, or no address, means no note", () => {
  for (const kind of ["prediction", "status_change"] as const) {
    assert.equal(whyNot(kind, aCase(), { ...free, person: { ...asha, emailsOn: false } }, NOW), "emails_off");
    assert.equal(whyNot(kind, aCase(), { ...free, person: undefined }, NOW), "emails_off");
    assert.equal(whyNot(kind, aCase(), { ...free, person: { ...asha, email: null } }, NOW), "no_address");
  }
});

test("each note goes once per account and receipt number, even after the case is removed and saved again", () => {
  const sent: SentNote[] = [{ userId: "asha", receiptNumber: "ioe0912345678", kind: "prediction", sentAt: ago(5) }];
  assert.equal(whyNot("prediction", aCase(), { ...free, sent }, NOW), "already_sent");
  assert.equal(whyNot("prediction", aCase({ id: "case-saved-again" }), { ...free, sent }, NOW), "already_sent");
  // The other note is still due, and so is the same note for another of their cases.
  assert.equal(whyNot("status_change", aCase(), { ...free, sent }, NOW), null);
  assert.equal(whyNot("prediction", aCase({ id: "case-2", receiptNumber: "IOE0900000002" }), { ...free, sent }, NOW), null);
  // Someone else's record is not theirs.
  assert.equal(whyNot("prediction", aCase({ userId: "ben" }), { ...free, sent }, NOW), null);
});

test("an account gets one return-visit email a day at most", () => {
  const sent: SentNote[] = [{ userId: "asha", receiptNumber: "IOE0900000002", kind: "prediction", sentAt: ago(0.5) }];
  assert.equal(whyNot("prediction", aCase(), { ...free, sent }, NOW), "sent_today");
  assert.equal(whyNot("status_change", aCase(), { ...free, sent }, NOW), "sent_today");
  assert.equal(whyNot("status_change", aCase(), { ...free, sent }, NOW + DAY), null);
});

// The daily prediction note ------------------------------------------------------------------

test("the daily job sends the prediction note to free cases with a prediction, and says what it is made from", async () => {
  const { w, daily } = world({
    cases: [
      aCase(),
      aCase({ id: "case-ben", userId: "ben", receiptNumber: "IOE0900000009" }),
      aCase({ id: "case-paid", userId: "cara", receiptNumber: "IOE0900000010" }),
      aCase({ id: "case-new", userId: "dev", receiptNumber: "IOE0900000011", createdAt: ago(0.2) }),
      aCase({ id: "case-off", userId: "eli", receiptNumber: "IOE0900000012" }),
    ],
    people: {
      asha,
      ben: { email: "ben@example.com", firstName: null, emailsOn: true },
      cara: { email: "cara@example.com", firstName: "Cara", emailsOn: true },
      dev: { email: "dev@example.com", firstName: "Dev", emailsOn: true },
      eli: { email: "eli@example.com", firstName: "Eli", emailsOn: false },
    },
    plans: { "case-paid": "covered" },
  });
  w.predictions.set("case-ben", { cases: 1, dated: false });
  const counts = await daily();
  assert.equal(counts.sent, 2);
  assert.equal(counts.failed, 0);
  assert.deepEqual(counts.skipped, { has_plan: 1, emails_off: 1 });
  assert.deepEqual(
    w.mail.map((m) => [m.to, m.caseId, m.note]),
    [
      ["asha@example.com", "case-1", { kind: "prediction", ready: READY }],
      ["ben@example.com", "case-ben", { kind: "prediction", ready: { cases: 1, dated: false } }],
    ],
  );
});

test("no prediction, no note; it goes out later if one appears", async () => {
  const { w, daily } = world();
  w.predictions.set("case-1", null);
  assert.deepEqual(await daily(), { sent: 0, failed: 0, skipped: { no_prediction: 1 } });
  assert.equal(w.mail.length, 0);
  assert.equal(w.log.length, 0);
  // The person says what the case is for, and now there are decided cases like it.
  w.predictions.set("case-1", READY);
  w.now += DAY;
  assert.equal((await daily()).sent, 1);
  assert.equal(w.mail.length, 1);
});

test("nobody gets the prediction note twice, however often the job runs", async () => {
  const { w, daily } = world();
  assert.equal((await daily()).sent, 1);
  for (let i = 1; i <= 5; i++) {
    w.now = NOW + i * DAY;
    const again = await daily();
    assert.equal(again.sent, 0);
    assert.deepEqual(again.skipped, { already_sent: 1 });
  }
  assert.equal(w.mail.length, 1);
});

test("two runs at the same moment send one email", async () => {
  const { w, daily } = world();
  const [a, b] = await Promise.all([daily(), daily()]);
  assert.equal(a.sent + b.sent, 1);
  assert.equal(w.mail.length, 1);
});

test("a case removed and saved again does not get the note again", async () => {
  const { w, daily } = world();
  await daily();
  w.cases = [aCase({ id: "case-saved-again", createdAt: new Date(NOW + DAY).toISOString() })];
  w.now = NOW + 3 * DAY;
  assert.deepEqual((await daily()).skipped, { already_sent: 1 });
  assert.equal(w.mail.length, 1);
});

test("an account with several cases gets one note a day, oldest case first", async () => {
  const { w, daily } = world({
    cases: [aCase({ id: "newer", receiptNumber: "IOE0900000002", createdAt: ago(2) }), aCase({ id: "older", createdAt: ago(5) })],
  });
  const first = await daily();
  assert.equal(first.sent, 1);
  assert.deepEqual(first.skipped, { sent_today: 1 });
  assert.deepEqual(w.mail.map((m) => m.caseId), ["older"]);
  w.now += DAY;
  assert.equal((await daily()).sent, 1);
  assert.deepEqual(w.mail.map((m) => m.caseId), ["older", "newer"]);
  w.now += DAY;
  assert.equal((await daily()).sent, 0);
});

test("a send that fails is not recorded, so the next run sends it", async () => {
  const { w, daily } = world();
  w.failures = 1;
  assert.deepEqual(await daily(), { sent: 0, failed: 1, skipped: {} });
  assert.equal(w.log.length, 0);
  w.now += DAY;
  assert.equal((await daily()).sent, 1);
  assert.equal(w.mail.length, 1);
});

test("a dry run counts what would go out and sends and records nothing", async () => {
  const { w, daily } = world();
  assert.equal((await daily({ dryRun: true })).sent, 1);
  assert.equal(w.mail.length, 0);
  assert.equal(w.log.length, 0);
  // The real run afterwards still sends it.
  assert.equal((await daily()).sent, 1);
});

// The welcome-price note ---------------------------------------------------------------------

const HOUR = DAY / 24;
/** An account whose welcome price (a week from sign-up) ends this many hours after NOW. */
const endsIn = (hours: number, userId = "asha"): Account => ({ userId, createdAt: new Date(NOW - 7 * DAY + hours * HOUR).toISOString() });

test("the welcome note goes the day before the welcome price ends, about the account's oldest case", async () => {
  const account = endsIn(24);
  const { w, welcome } = world({
    accounts: [account],
    cases: [aCase({ id: "newer", receiptNumber: "IOE0900000002", createdAt: ago(2) }), aCase({ id: "older", createdAt: ago(5) })],
  });
  assert.deepEqual(await welcome(), { sent: 1, failed: 0, skipped: {} });
  assert.deepEqual(w.mail, [
    { to: "asha@example.com", caseId: "older", note: { kind: "welcome_ending", until: new Date(NOW + 24 * HOUR).toISOString(), predictionReady: true } },
  ]);
  assert.equal(welcomeEndsAt(account.createdAt), new Date(NOW + 24 * HOUR).toISOString());
});

test("the welcome note waits until a day and a half is left, and is not sent in the last hours", async () => {
  for (const [hours, sent] of [[60, 0], [37, 0], [36, 1], [13, 1], [7, 1], [5, 0], [-3, 0]] as const) {
    const { welcome } = world({ accounts: [endsIn(hours)] });
    assert.equal((await welcome()).sent, sent, `${hours} hours left`);
  }
  // A daily job meets every account once with 12 to 36 hours left.
  const { w, welcome } = world({ accounts: [endsIn(50)] });
  assert.equal((await welcome()).sent, 0);
  w.now += DAY;
  assert.equal((await welcome()).sent, 1);
});

test("an account from before the welcome price existed gets no welcome note", async () => {
  assert.equal(welcomeEndsAt("2026-11-29T10:00:00Z"), null);
  assert.equal(welcomeEndsAt("2026-11-30T16:00:00Z"), "2026-12-07T16:00:00.000Z");
  const { w, welcome } = world({ accounts: [{ userId: "asha", createdAt: "2026-11-30T10:00:00Z" }] });
  w.now = Date.parse("2026-12-06T15:00:00Z");
  assert.equal((await welcome()).sent, 0);
  assert.equal(w.mail.length, 0);
});

test("no welcome note for someone who bought a plan, has no case, or has no case a plan could go on", async () => {
  const bought = world({ accounts: [endsIn(24)], buyers: ["asha"] });
  assert.deepEqual(await bought.welcome(), { sent: 0, failed: 0, skipped: { bought_before: 1 } });
  const empty = world({ accounts: [endsIn(24)], cases: [] });
  assert.deepEqual(await empty.welcome(), { sent: 0, failed: 0, skipped: { no_case: 1 } });
  const decided = world({ accounts: [endsIn(24)], cases: [aCase({ status: "Case Was Approved" })] });
  assert.deepEqual(await decided.welcome(), { sent: 0, failed: 0, skipped: { decided: 1 } });
  const off = world({ accounts: [endsIn(24)], people: { asha: { ...asha, emailsOn: false } } });
  assert.deepEqual(await off.welcome(), { sent: 0, failed: 0, skipped: { emails_off: 1 } });
  for (const x of [bought, empty, decided, off]) assert.equal(x.w.mail.length, 0);
});

test("the welcome note is about a case a plan can still go on, and says when our prediction is ready", async () => {
  const { w, welcome } = world({
    accounts: [endsIn(24)],
    cases: [
      aCase({ id: "decided", createdAt: ago(6), status: "Case Was Approved" }),
      aCase({ id: "unknown", receiptNumber: "IOE0900000002", createdAt: ago(5), notFound: true }),
      aCase({ id: "open", receiptNumber: "IOE0900000003", createdAt: ago(4) }),
    ],
  });
  w.predictions.set("open", null);
  assert.equal((await welcome()).sent, 1);
  assert.equal(w.mail[0].caseId, "open");
  assert.equal((w.mail[0].note as { predictionReady: boolean }).predictionReady, false);
});

test("an account gets the welcome note once, however many cases it has and however often the job runs", async () => {
  const { w, welcome } = world({
    accounts: [endsIn(30)],
    cases: [aCase({ createdAt: ago(5) }), aCase({ id: "case-2", receiptNumber: "IOE0900000002", createdAt: ago(4) })],
  });
  const [a, b] = await Promise.all([welcome(), welcome()]);
  assert.equal(a.sent + b.sent, 1);
  // 18 hours later it is still inside the window, and still sent only once.
  w.now += 18 * HOUR;
  assert.deepEqual(await welcome(), { sent: 0, failed: 0, skipped: { already_sent: 1 } });
  assert.equal(w.mail.length, 1);
});

test("yesterday's prediction note doesn't hold the welcome note back; one from this morning does", async () => {
  const yesterday: SentNote[] = [{ userId: "asha", receiptNumber: "IOE0912345678", kind: "prediction", sentAt: new Date(NOW - DAY + 20_000).toISOString() }];
  assert.equal((await world({ accounts: [endsIn(24)], sent: yesterday }).welcome()).sent, 1);
  const morning: SentNote[] = [{ userId: "asha", receiptNumber: "IOE0912345678", kind: "status_change", sentAt: new Date(NOW - 3 * HOUR).toISOString() }];
  assert.deepEqual(await world({ accounts: [endsIn(24)], sent: morning }).welcome(), { sent: 0, failed: 0, skipped: { sent_today: 1 } });
});

test("on the day of the welcome note, the prediction note waits for tomorrow", async () => {
  const { w, welcome, daily } = world({ accounts: [endsIn(24)] });
  assert.equal((await welcome()).sent, 1);
  assert.deepEqual(await daily(), { sent: 0, failed: 0, skipped: { sent_today: 1 } });
  w.now += DAY;
  assert.equal((await daily()).sent, 1);
  assert.deepEqual(w.mail.map((m) => m.note.kind), ["welcome_ending", "prediction"]);
});

test("a welcome note that fails to send is not recorded, and a dry run sends and records nothing", async () => {
  const { w, welcome } = world({ accounts: [endsIn(30)] });
  assert.equal((await welcome({ dryRun: true })).sent, 1);
  assert.equal(w.mail.length + w.log.length, 0);
  w.failures = 1;
  assert.deepEqual(await welcome(), { sent: 0, failed: 1, skipped: {} });
  assert.equal(w.log.length, 0);
  w.now += 18 * HOUR;
  assert.equal((await welcome()).sent, 1);
  assert.equal(w.mail.length, 1);
});

// The checkout note --------------------------------------------------------------------------

/** A payment page opened this many hours before NOW for a case, and not paid on. */
const leftAt = (hours: number, caseId = "case-1", userId = "asha"): LeftCheckout => ({ userId, caseId, startedAt: new Date(NOW - hours * HOUR).toISOString() });

test("a payment page left unpaid gets one note, however many times the person tried", async () => {
  const { w, checkout } = world({ left: [leftAt(20), leftAt(19), leftAt(5)] });
  assert.deepEqual(await checkout(), { sent: 1, failed: 0, skipped: {} });
  assert.deepEqual(w.mail, [{ to: "asha@example.com", caseId: "case-1", note: { kind: "checkout_left" } }]);
  w.now += DAY;
  assert.deepEqual(await checkout(), { sent: 0, failed: 0, skipped: { already_sent: 1 } });
  assert.equal(w.mail.length, 1);
});

test("the checkout note waits an hour and stops after three days", async () => {
  for (const [hours, sent] of [[0.5, 0], [2, 1], [71, 1], [73, 0]] as const) {
    const { checkout } = world({ left: [leftAt(hours)] });
    assert.equal((await checkout()).sent, sent, `${hours} hours ago`);
  }
});

test("no checkout note once the case has a plan, is decided or removed, or belongs to someone else", async () => {
  const paid = world({ left: [leftAt(5)], plans: { "case-1": "covered" } });
  assert.deepEqual(await paid.checkout(), { sent: 0, failed: 0, skipped: { has_plan: 1 } });
  const family = world({ left: [leftAt(5)], plans: { "case-1": "spare" } });
  assert.deepEqual(await family.checkout(), { sent: 0, failed: 0, skipped: { paid_case_unused: 1 } });
  const decided = world({ left: [leftAt(5)], cases: [aCase({ status: "Case Was Approved" })] });
  assert.deepEqual(await decided.checkout(), { sent: 0, failed: 0, skipped: { decided: 1 } });
  const removed = world({ left: [leftAt(5)], cases: [] });
  assert.deepEqual(await removed.checkout(), { sent: 0, failed: 0, skipped: { no_case: 1 } });
  const other = world({ left: [leftAt(5, "case-1", "mallory")] });
  assert.deepEqual(await other.checkout(), { sent: 0, failed: 0, skipped: { no_case: 1 } });
  const off = world({ left: [leftAt(5)], people: { asha: { ...asha, emailsOn: false } } });
  assert.deepEqual(await off.checkout(), { sent: 0, failed: 0, skipped: { emails_off: 1 } });
  for (const x of [paid, family, decided, removed, other, off]) assert.equal(x.w.mail.length, 0);
});

test("two cases left at the payment page get one note a day, the newest try first", async () => {
  const { w, checkout } = world({
    cases: [aCase(), aCase({ id: "case-2", receiptNumber: "IOE0900000002" })],
    left: [leftAt(30), leftAt(4, "case-2")],
  });
  assert.deepEqual(await checkout(), { sent: 1, failed: 0, skipped: { sent_today: 1 } });
  w.now += DAY;
  assert.equal((await checkout()).sent, 1);
  assert.deepEqual(w.mail.map((m) => m.caseId), ["case-2", "case-1"]);
});

test("on the day of the welcome note the checkout note waits, and it is still sent the next day", async () => {
  const { w, welcome, checkout } = world({ accounts: [endsIn(24)], left: [leftAt(3)] });
  assert.equal((await welcome()).sent, 1);
  assert.deepEqual(await checkout(), { sent: 0, failed: 0, skipped: { sent_today: 1 } });
  w.now += DAY - 30_000;
  assert.equal((await checkout()).sent, 1);
});

test("a checkout note that fails to send is tried again, and a dry run sends nothing", async () => {
  const { w, checkout } = world({ left: [leftAt(5)] });
  assert.equal((await checkout({ dryRun: true })).sent, 1);
  assert.equal(w.mail.length + w.log.length, 0);
  w.failures = 1;
  assert.deepEqual(await checkout(), { sent: 0, failed: 1, skipped: {} });
  assert.equal(w.log.length, 0);
  assert.equal((await checkout()).sent, 1);
});

// The status-change note ---------------------------------------------------------------------

test("the first status change of a free case gets one note; later changes get none", async () => {
  const { w, changed } = world();
  assert.deepEqual(await changed(aCase({ status: "Case Is Being Actively Reviewed By USCIS" })), { outcome: "sent" });
  w.now += 20 * DAY;
  assert.deepEqual(await changed(aCase({ status: "Request for Additional Evidence Was Sent" })), { outcome: "skipped", why: "already_sent" });
  assert.deepEqual(w.mail, [{ to: "asha@example.com", caseId: "case-1", note: { kind: "status_change" } }]);
});

test("a change that is the decision, or on a case with a plan, sends no note", async () => {
  const { w, changed } = world({ plans: { "case-paid": "covered" } });
  assert.deepEqual(await changed(aCase({ status: "Case Was Approved" })), { outcome: "skipped", why: "decided" });
  assert.deepEqual(await changed(aCase({ id: "case-paid", status: "Case Was Transferred" })), { outcome: "skipped", why: "has_plan" });
  assert.equal(w.mail.length, 0);
  assert.equal(w.log.length, 0);
});

test("a change on the day of the prediction note waits; the next change gets the note", async () => {
  const { w, daily, changed } = world();
  await daily();
  w.now += DAY / 4;
  assert.deepEqual(await changed(aCase({ status: "Case Was Transferred" })), { outcome: "skipped", why: "sent_today" });
  w.now += 9 * DAY;
  assert.deepEqual(await changed(aCase({ status: "Case Is Being Actively Reviewed By USCIS" })), { outcome: "sent" });
  assert.deepEqual(w.mail.map((m) => m.note.kind), ["prediction", "status_change"]);
  // Both notes are now used up for this case.
  w.now += 9 * DAY;
  assert.deepEqual(await changed(aCase({ status: "Interview Was Scheduled" })), { outcome: "skipped", why: "already_sent" });
  assert.equal((await daily()).sent, 0);
});

test("a status note that fails to send is tried again and then sent once", async () => {
  const { w, changed } = world();
  w.failures = 1;
  const c = aCase({ status: "Case Was Transferred" });
  assert.deepEqual(await changed(c), { outcome: "failed" });
  assert.equal(w.log.length, 0);
  assert.deepEqual(await changed(c), { outcome: "sent" });
  assert.deepEqual(await changed(c), { outcome: "skipped", why: "already_sent" });
  assert.equal(w.mail.length, 1);
});

// What the notes say -------------------------------------------------------------------------

const input = {
  site: "https://trackmyuscis.com",
  product: "TrackMyUSCIS",
  firstName: "Asha",
  caseId: "0b0e3c1e-0000-4000-8000-000000000001",
  caseTitle: "Initial OPT",
  receiptNumber: "IOE0912345678",
  unsubscribeUrl: "https://trackmyuscis.com/email/unsubscribe?u=abc&t=def",
};

test("the prediction note says it is ready and from how many cases, links to the plans and can be turned off", () => {
  const m = predictionNote({ ...input, cases: 14, dated: true });
  assert.equal(m.subject, "Our prediction for your Initial OPT is ready");
  for (const body of [m.text, m.html]) {
    assert.match(body, /Hi Asha,/);
    assert.match(body, /Our predicted decision date for your case/);
    assert.match(body, /the 14 most recent decided cases like yours/);
    assert.ok(body.includes("/dashboard/cases/0b0e3c1e-0000-4000-8000-000000000001?unlock=1"));
    assert.ok(body.includes("https://trackmyuscis.com/email/unsubscribe?u=abc&amp;t=def") || body.includes(input.unsubscribeUrl));
    assert.match(body, /IOE•••••5678/);
    assert.ok(!body.includes("IOE0912345678"), "the whole receipt number is never in the email");
    assert.match(body, /comes with a plan/);
    assert.match(body, /an estimate, not a promise/);
    // No price: a personal note, and prices send mail to the Promotions tab.
    assert.ok(!/\$\d/.test(body));
  }
});

test("the prediction note says 'date' only when the prediction is one, and counts one case as one", () => {
  const m = predictionNote({ ...input, cases: 1, dated: false });
  assert.match(m.text, /Our prediction for your case "Initial OPT"/);
  assert.ok(!/decision date/i.test(m.text));
  assert.match(m.text, /the one decided case like yours/);
});

test("the status-change note says the status changed, not what to, and that it comes once", () => {
  const m = statusChangeNote({ ...input, firstName: null, unsubscribeUrl: null });
  assert.equal(m.subject, "USCIS updated your Initial OPT");
  for (const body of [m.text, m.html]) {
    assert.match(body, /Hi there,/);
    assert.match(body, /USCIS changed the status of your case/);
    assert.match(body, /one-time heads-up/);
    assert.ok(body.includes(unlockUrl(input.site, input.caseId)));
    // No signed link available: Settings is where to turn the emails off.
    assert.ok(body.includes("https://trackmyuscis.com/dashboard/settings/preferences"));
    assert.ok(!/prediction/i.test(body));
  }
});

test("a case name with HTML in it is shown as text", () => {
  const m = predictionNote({ ...input, caseTitle: `<b>Mom's</b> "card"`, cases: 3, dated: true });
  assert.ok(!m.html.includes("<b>Mom"));
  assert.ok(m.html.includes("&lt;b&gt;Mom&#39;s&lt;/b&gt;"));
});

test("the welcome note names the last day and the case, links to the plans and never says a price", () => {
  // Ends Friday at 7 a.m. Pacific, so Thursday is the last full day.
  const m = welcomeEndingNote({ ...input, until: "2026-12-11T15:00:00Z", predictionReady: true, passName: "Case Pass", passMonths: 24 });
  assert.equal(m.subject, "Your welcome price ends on December 10");
  for (const body of [m.text, m.html]) {
    assert.match(body, /Hi Asha,/);
    assert.match(body, /Thursday, December 10 is its last day/);
    assert.match(body, /a Case Pass on your case/);
    assert.match(body, /until USCIS decides it, for up to 24 months/);
    assert.match(body, /our prediction for the case, which is ready/);
    assert.match(body, /an estimate, not a promise/);
    assert.match(body, /IOE•••••5678/);
    assert.ok(!body.includes("IOE0912345678"));
    assert.ok(body.includes("/dashboard/cases/0b0e3c1e-0000-4000-8000-000000000001?unlock=1"));
    assert.match(body, /We send this note once\./);
    assert.ok(!/\$\d/.test(body), "no price");
    assert.ok(!/WELCOME/.test(body), "no code");
  }
  const plain = welcomeEndingNote({ ...input, until: "2026-12-11T15:00:00Z", predictionReady: false, passName: "Case Pass", passMonths: 24 });
  assert.match(plain.text, /where we have enough decided cases like yours/);
  assert.ok(!/is ready/.test(plain.text));
  assert.ok(!/not a promise/.test(plain.text));
});

test("the last day is never later than the day the price really ends, anywhere in the U.S.", () => {
  // 01:00 UTC on the 14th is the evening of the 13th across the U.S.
  assert.equal(welcomeLastDay("2026-12-14T01:00:00Z"), "Sunday, December 13");
  // 10:00 UTC on the 14th is 2 a.m. Pacific: the 13th is the last day anyone can count on.
  assert.equal(welcomeLastDay("2026-12-14T10:00:00Z"), "Sunday, December 13");
  // 21:00 UTC on the 14th is the afternoon of the 14th.
  assert.equal(welcomeLastDay("2026-12-14T21:00:00Z"), "Monday, December 14");
});

test("the checkout note says nothing was charged, links to the plans and never says a price", () => {
  const m = checkoutLeftNote(input);
  assert.equal(m.subject, "Your plan for Initial OPT isn't on yet");
  for (const body of [m.text, m.html]) {
    assert.match(body, /Hi Asha,/);
    assert.match(body, /Nothing was charged/);
    assert.match(body, /IOE•••••5678/);
    assert.ok(!body.includes("IOE0912345678"));
    assert.ok(body.includes("/dashboard/cases/0b0e3c1e-0000-4000-8000-000000000001?unlock=1"));
    assert.match(body, /once per case/);
    assert.ok(!/\$\d/.test(body), "no price");
  }
});

test("the welcome note is never about a case with its own lower price, since the welcome price isn't for it", async () => {
  const only = world({ accounts: [endsIn(24)], cases: [aCase({ lowerPrice: true })] });
  assert.deepEqual(await only.welcome(), { sent: 0, failed: 0, skipped: { lower_price: 1 } });
  const two = world({
    accounts: [endsIn(24)],
    cases: [aCase({ createdAt: ago(5), lowerPrice: true }), aCase({ id: "regular", receiptNumber: "IOE0900000002", createdAt: ago(4) })],
  });
  assert.equal((await two.welcome()).sent, 1);
  assert.equal(two.w.mail[0].caseId, "regular");
  // The other notes still go to such a case.
  assert.equal(whyNot("prediction", aCase({ lowerPrice: true }), free, NOW), null);
});
