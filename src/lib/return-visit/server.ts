import type { SupabaseClient } from "@supabase/supabase-js";
import { COMPANY } from "@/lib/company";
import { caseTitle, type CaseRow } from "@/lib/cases";
import { caseFinished } from "@/lib/case-finished";
import { caseOutlook, firstDecision, premiumStart, receivedOn } from "@/lib/case-outlook";
import { asksFilingCategory } from "@/lib/filing-category";
import { recentForCase } from "@/lib/recent-decisions";
import { predictDecision } from "@/lib/community-timelines/recent";
import { dayOfTime, isoDay } from "@/lib/community-timelines/days";
import { covers, unused, PLAN_COLUMNS, type AlertPlanRow } from "@/lib/billing/entitlement";
import { sendEmail } from "@/lib/email/send";
import { oneClickUnsubscribeUrl, siteUrl, unsubscribeUrl } from "@/lib/email/unsubscribe";
import { PASS_MONTHS, PLANS } from "@/lib/billing/plans";
import { predictionNote, statusChangeNote, welcomeEndingNote } from "@/lib/return-visit/emails";
import type { Account, Deliver, NoteCase, NoteKind, NoteStore, Person, PlanState, Ready, SentNote } from "@/lib/return-visit/notes";

/**
 * The return-visit emails' link to the database, the prediction and the mail server (see notes.ts
 * for the rules). Server only: everything here reads with the secret key.
 */

const NOTE_COLUMNS = "id, user_id, receipt_number, label, form_type, filing_category, current_status, uscis_not_found, checks_stopped, created_at";
type NoteRow = Pick<CaseRow, "id" | "receipt_number" | "label" | "form_type" | "filing_category" | "current_status" | "uscis_not_found" | "checks_stopped" | "created_at"> & {
  user_id: string;
};

export const noteCase = (row: NoteRow): NoteCase => ({
  id: row.id,
  userId: row.user_id,
  receiptNumber: row.receipt_number,
  title: caseTitle(row),
  createdAt: row.created_at,
  status: row.current_status,
  notFound: row.uscis_not_found,
  checksStopped: row.checks_stopped,
});

/** One saved case as the notes see it, or null when it is gone. */
export async function readNoteCase(admin: SupabaseClient, caseId: string): Promise<NoteCase | null> {
  const { data } = await admin.from("cases").select(NOTE_COLUMNS).eq("id", caseId).maybeSingle<NoteRow>();
  return data ? noteCase(data) : null;
}

export function supabaseNoteStore(admin: SupabaseClient): NoteStore {
  return {
    async casesSavedBetween(from, to, limit) {
      const { data, error } = await admin
        .from("cases")
        .select(NOTE_COLUMNS)
        .gte("created_at", from)
        .lte("created_at", to)
        .order("created_at", { ascending: true })
        .limit(limit)
        .returns<NoteRow[]>();
      if (error) throw new Error("Could not read saved cases");
      return (data ?? []).map(noteCase);
    },

    async accountsCreatedBetween(from, to, limit) {
      const { data, error } = await admin
        .from("profiles")
        .select("user_id, created_at")
        .gte("created_at", from)
        .lte("created_at", to)
        .order("created_at", { ascending: true })
        .limit(limit)
        .returns<{ user_id: string; created_at: string }[]>();
      if (error) throw new Error("Could not read accounts");
      return (data ?? []).map((p): Account => ({ userId: p.user_id, createdAt: p.created_at }));
    },

    async casesOf(userIds) {
      if (userIds.length === 0) return [];
      const { data, error } = await admin
        .from("cases")
        .select(NOTE_COLUMNS)
        .in("user_id", userIds)
        .order("created_at", { ascending: true })
        .returns<NoteRow[]>();
      if (error) throw new Error("Could not read saved cases");
      return (data ?? []).map(noteCase);
    },

    async buyers(userIds) {
      if (userIds.length === 0) return new Set<string>();
      // Any plan that was paid for, ended or not: welcomePriceUntil counts them the same way.
      const { data, error } = await admin.from("alert_plans").select("user_id").in("user_id", userIds).neq("kind", "launch").returns<{ user_id: string }[]>();
      if (error) throw new Error("Could not read plans");
      return new Set((data ?? []).map((p) => p.user_id));
    },

    async plans(cases) {
      const state = new Map<string, PlanState>();
      const userIds = [...new Set(cases.map((c) => c.userId))];
      if (userIds.length === 0) return state;
      const { data, error } = await admin.from("alert_plans").select(PLAN_COLUMNS).in("user_id", userIds).returns<AlertPlanRow[]>();
      if (error) throw new Error("Could not read plans");
      const plans = data ?? [];
      const spare = new Set(plans.filter(unused).map((p) => p.user_id));
      const covered = new Set(plans.filter((p) => p.case_id && covers(p)).map((p) => p.case_id));
      for (const c of cases) state.set(c.id, covered.has(c.id) ? "covered" : spare.has(c.userId) ? "spare" : "none");
      return state;
    },

    async people(userIds) {
      const people = new Map<string, Person>();
      if (userIds.length === 0) return people;
      const { data, error } = await admin
        .from("profiles")
        .select("user_id, email, first_name, email_notifications")
        .in("user_id", userIds)
        .returns<{ user_id: string; email: string | null; first_name: string | null; email_notifications: boolean }[]>();
      if (error) throw new Error("Could not read profiles");
      for (const p of data ?? []) people.set(p.user_id, { email: p.email, firstName: p.first_name, emailsOn: p.email_notifications });
      return people;
    },

    async sent(userIds) {
      if (userIds.length === 0) return [];
      const { data, error } = await admin
        .from("return_emails")
        .select("user_id, receipt_number, kind, sent_at")
        .in("user_id", userIds)
        .returns<{ user_id: string; receipt_number: string; kind: NoteKind; sent_at: string }[]>();
      // The table missing (migration not applied yet) must stop the notes, never send them unrecorded.
      if (error) throw new Error("Could not read sent notes");
      return (data ?? []).map((r): SentNote => ({ userId: r.user_id, receiptNumber: r.receipt_number, kind: r.kind, sentAt: r.sent_at }));
    },

    async claim(c, kind, at) {
      // The unique index (user_id, receipt_number, kind) refuses a second row: that is the "once".
      // For the welcome note a second index on the account alone refuses one about another case.
      const { error } = await admin
        .from("return_emails")
        .insert({ user_id: c.userId, case_id: c.id, receipt_number: c.receiptNumber.trim().toUpperCase(), kind, sent_at: at });
      return !error;
    },

    async release(c, kind) {
      await admin.from("return_emails").delete().eq("user_id", c.userId).eq("receipt_number", c.receiptNumber.trim().toUpperCase()).eq("kind", kind);
    },
  };
}

const PREDICTION_COLUMNS = "receipt_number, form_type, filing_category, field_office, current_status, uscis_not_found, checks_stopped, status_history, status_description";
type PredictionRow = Pick<
  CaseRow,
  "receipt_number" | "form_type" | "filing_category" | "field_office" | "current_status" | "uscis_not_found" | "checks_stopped" | "status_history" | "status_description"
>;

/**
 * That our prediction exists for a case, by the same rule as its own page
 * (dashboard/cases/[id]/page.tsx): a case still waiting on regular processing, with a received
 * date and at least one recent decided case like it. Null otherwise, and when the data can't be
 * read. Only the count and whether it is a date leave here, never the prediction.
 *
 * Keep in step with the case page. Once src/lib/case-prediction.ts (predictionFor) is on main,
 * this should call it instead of repeating the rule.
 */
export function predictionReady(admin: SupabaseClient) {
  return async (c: NoteCase): Promise<Ready | null> => {
    const { data: row } = await admin.from("cases").select(PREDICTION_COLUMNS).eq("id", c.id).maybeSingle<PredictionRow>();
    if (!row || row.uscis_not_found || caseFinished(row.current_status)) return null;
    const outlook = caseOutlook(row, asksFilingCategory(row.form_type));
    const received = receivedOn(row);
    if (!outlook || outlook.premium || outlook.daysWaiting === null || received === null) return null;
    const decision = firstDecision(row);
    if (decision && decision.on > received) return null;
    const found = await recentForCase({
      receipt: row.receipt_number,
      form: row.form_type,
      category: row.filing_category,
      office: row.field_office,
      premium: premiumStart(row) !== null,
    });
    const recent = found?.recent;
    if (!recent || recent.state !== "ok" || recent.rows.length === 0) return null;
    const prediction = predictDecision(recent.rows, isoDay(dayOfTime(received)), outlook.daysWaiting);
    return prediction ? { cases: prediction.cases, dated: prediction.kind === "date" } : null;
  };
}

/** Sends one note as a personal email from Karthik, with the one-click "turn off case emails" header. */
export const deliverNote: Deliver = async (to, c, note) => {
  const input = {
    site: siteUrl(),
    product: COMPANY.product,
    firstName: to.firstName,
    caseId: c.id,
    caseTitle: c.title,
    receiptNumber: c.receiptNumber,
    unsubscribeUrl: unsubscribeUrl(c.userId),
  };
  const message =
    note.kind === "prediction"
      ? predictionNote({ ...input, ...note.ready })
      : note.kind === "welcome_ending"
        ? welcomeEndingNote({ ...input, until: note.until, predictionReady: note.predictionReady, passName: PLANS.pass.name, passMonths: PASS_MONTHS })
        : statusChangeNote(input);
  await sendEmail({
    to: to.email,
    replyTo: COMPANY.email.support,
    fromName: `Karthik at ${COMPANY.product}`,
    unsubscribeUrl: oneClickUnsubscribeUrl(c.userId) ?? undefined,
    ...message,
  });
};
