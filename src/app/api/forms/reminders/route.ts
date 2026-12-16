import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { siteUrl } from "@/lib/email/unsubscribe";
import { stemReminderEmail } from "@/lib/email/form-share-emails";
import { emailEnabled, sendEmail } from "@/lib/email/send";
import { addDays, EVAL_KINDS, evalDue, reminderDue, reportToRemind, stemEnd, type EvalKind, type Report } from "@/lib/form-fill/i983";
import { REMINDER_COLUMNS, type ReminderRow } from "@/lib/form-fill/i983-reminders";
import { STUDENT_PAGE } from "@/lib/form-fill/share-server";
import { createAdminClient } from "@/lib/supabase/admin";

export const maxDuration = 60;

type Profile = { user_id: string; email: string | null; first_name: string | null };

/** Vercel Cron calls this with "Authorization: Bearer <CRON_SECRET>". */
function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  const header = request.headers.get("authorization") ?? "";
  if (!secret) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Today's date in U.S. Eastern time, when this runs (9 AM Eastern). */
function easternToday() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

/**
 * Daily: email students who turned on I-983 reminders, once per evaluation and per 6-month
 * report, from a week before its period ends until 10 days after (docs/i983-plan.md, phase 3).
 * A report and an evaluation due the same week go in one email. Rows with nothing left to remind
 * about are deleted a month later.
 */
export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ ok: false }, { status: 401 });
  const admin = createAdminClient();
  if (!admin || !emailEnabled()) return NextResponse.json({ ok: false, error: "Not configured" }, { status: 503 });

  const today = easternToday();
  const { data: rows, error } = await admin
    .from("form_reminders")
    .select(REMINDER_COLUMNS)
    .eq("form", "i-983")
    .limit(5000)
    .returns<ReminderRow[]>();
  if (error) return NextResponse.json({ ok: false }, { status: 500 });

  type Due = { row: ReminderRow; kind: EvalKind | null; report: Report | null };
  const due = rows.flatMap((r) => {
    const kinds = EVAL_KINDS.filter((k) => reminderDue(r[`${k}_end`], r[`${k}_sent_at`], today));
    const report = reportToRemind(r.stem_from, r.stem_to, r.report_sent_end, today);
    // The report goes with the first evaluation; anything else gets its own email.
    const items: Due[] = kinds.map((kind, i) => ({ row: r, kind, report: i === 0 ? report : null }));
    return items.length ? items : report ? [{ row: r, kind: null, report }] : [];
  });
  const { data: profiles } = due.length
    ? await admin.from("profiles").select("user_id, email, first_name").in("user_id", [...new Set(due.map((d) => d.row.user_id))]).returns<Profile[]>()
    : { data: [] as Profile[] };
  const byUser = new Map((profiles ?? []).map((p) => [p.user_id, p]));

  let sent = 0;
  let failed = 0;
  for (const { row, kind, report } of due) {
    const profile = byUser.get(row.user_id);
    if (!profile?.email) continue;
    const end = kind ? row[`${kind}_end`]! : null;
    try {
      await sendEmail({
        to: profile.email,
        ...stemReminderEmail({
          firstName: profile.first_name,
          evaluation: kind && end ? { kind, end, due: evalDue(end) } : null,
          report: report ? { months: report.months, date: report.date } : null,
          link: `${siteUrl()}${STUDENT_PAGE}`,
        }),
      });
      // Only if the dates are still the ones we reminded about.
      if (kind && end) await admin.from("form_reminders").update({ [`${kind}_sent_at`]: new Date().toISOString() }).eq("user_id", row.user_id).eq("form", "i-983").eq(`${kind}_end`, end);
      if (report && row.stem_from) await admin.from("form_reminders").update({ report_sent_end: report.end }).eq("user_id", row.user_id).eq("form", "i-983").eq("stem_from", row.stem_from);
      sent++;
    } catch {
      failed++;
    }
  }

  // Nothing left to remind about for a month: the row goes.
  const old = addDays(today, -30);
  const done = rows
    .filter((r) => EVAL_KINDS.every((k) => !r[`${k}_end`] || r[`${k}_end`]! < old) && (!r.stem_from || (r.stem_to ?? stemEnd(r.stem_from)) < old))
    .map((r) => r.user_id);
  if (done.length) await admin.from("form_reminders").delete().eq("form", "i-983").in("user_id", done).lt("updated_at", new Date(Date.now() - 30 * 86_400_000).toISOString());

  if (failed) console.error(`I-983 reminders: ${failed} failed`);
  return NextResponse.json({ ok: true, sent, failed });
}
