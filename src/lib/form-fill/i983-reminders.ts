import type { SupabaseClient } from "@supabase/supabase-js";
import { reminderEnds, type I983Answers } from "./i983";

/**
 * Opt-in emails for the I-983 evaluations (docs/i983-plan.md, phase 3). Server only. The
 * form_reminders row holds only the last day each evaluation covers, copied from the answers
 * whenever they're saved, so the daily email job never reads the answers themselves.
 */

export type ReminderRow = {
  user_id: string;
  mid_end: string | null;
  mid_sent_at: string | null;
  final_end: string | null;
  final_sent_at: string | null;
};

const COLUMNS = "user_id, mid_end, mid_sent_at, final_end, final_sent_at";

export async function reminderRow(admin: SupabaseClient, userId: string) {
  const { data } = await admin.from("form_reminders").select(COLUMNS).eq("user_id", userId).eq("form", "i-983").maybeSingle<ReminderRow>();
  return data;
}

/**
 * Keeps the reminder dates in step with the answers, for people who turned reminders on (or
 * now, with `start`). A date that changes can be reminded again; one written up gets none.
 */
export async function syncReminders(admin: SupabaseClient, userId: string, a: I983Answers, start = false) {
  const row = await reminderRow(admin, userId);
  if (!row && !start) return;
  const ends = reminderEnds(a);
  const { error } = await admin.from("form_reminders").upsert({
    user_id: userId,
    form: "i-983",
    mid_end: ends.mid,
    mid_sent_at: row && row.mid_end === ends.mid ? row.mid_sent_at : null,
    final_end: ends.final,
    final_sent_at: row && row.final_end === ends.final ? row.final_sent_at : null,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

export async function stopReminders(admin: SupabaseClient, userId: string) {
  await admin.from("form_reminders").delete().eq("user_id", userId).eq("form", "i-983");
}
