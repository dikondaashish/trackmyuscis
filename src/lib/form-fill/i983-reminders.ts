import type { SupabaseClient } from "@supabase/supabase-js";
import { reminderEnds, type I983Answers } from "./i983";
import { isDate } from "./common";

/**
 * Opt-in emails for the I-983 evaluations and the 6-month validation reports (docs/i983-plan.md,
 * phase 3). Server only. The form_reminders row holds only the last day each evaluation covers and
 * the STEM OPT period's first and last day, copied from the answers whenever they're saved, so the
 * daily email job never reads the answers themselves.
 */

export type ReminderRow = {
  user_id: string;
  mid_end: string | null;
  mid_sent_at: string | null;
  final_end: string | null;
  final_sent_at: string | null;
  stem_from: string | null;
  stem_to: string | null;
  /** The last day of the six months the last report reminder was about. */
  report_sent_end: string | null;
};

export const REMINDER_COLUMNS = "user_id, mid_end, mid_sent_at, final_end, final_sent_at, stem_from, stem_to, report_sent_end";

export async function reminderRow(admin: SupabaseClient, userId: string) {
  const { data } = await admin.from("form_reminders").select(REMINDER_COLUMNS).eq("user_id", userId).eq("form", "i-983").maybeSingle<ReminderRow>();
  return data;
}

/**
 * Keeps the reminder dates in step with the answers, for people who turned reminders on (or
 * now, with `start`). A date that changes can be reminded again; one written up gets none. A new
 * start date starts the 6-month reports over.
 */
export async function syncReminders(admin: SupabaseClient, userId: string, a: I983Answers, start = false) {
  const row = await reminderRow(admin, userId);
  if (!row && !start) return;
  const ends = reminderEnds(a);
  const stemFrom = isDate(a.periodFrom) ? a.periodFrom : null;
  const { error } = await admin.from("form_reminders").upsert({
    user_id: userId,
    form: "i-983",
    mid_end: ends.mid,
    mid_sent_at: row && row.mid_end === ends.mid ? row.mid_sent_at : null,
    final_end: ends.final,
    final_sent_at: row && row.final_end === ends.final ? row.final_sent_at : null,
    stem_from: stemFrom,
    stem_to: isDate(a.periodTo) ? a.periodTo : null,
    report_sent_end: row && row.stem_from === stemFrom ? row.report_sent_end : null,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

export async function stopReminders(admin: SupabaseClient, userId: string) {
  await admin.from("form_reminders").delete().eq("user_id", userId).eq("form", "i-983");
}
