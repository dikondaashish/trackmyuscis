"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { audit, LAWYER_STATUSES, requireAdmin, REVIEW_STATUSES, type LawyerStatus, type ReviewStatus } from "@/lib/admin";
import { COMPANY } from "@/lib/company";
import { cleanApplication, lines, validateApplication, type ApplicationErrors, type LawyerApplication } from "@/lib/directory";
import { LAWYERS_TAG } from "@/lib/directory-listings";
import { detectType, EXTENSION_FOR } from "@/lib/documents/file-check";
import { emailEnabled, sendEmail } from "@/lib/email/send";
import { deliverWelcome } from "@/lib/email/send-welcome";
import { LAWYER_PHOTO_BUCKET, LAWYER_PHOTO_MAX_BYTES } from "@/lib/lawyer-photo";
import { covers } from "@/lib/billing/entitlement";
import { createAdminClient } from "@/lib/supabase/admin";
import { syncUserCases } from "@/lib/case-engine/sync";

export type AdminResult = { ok: true; message?: string } | { ok: false; message: string; errors?: ApplicationErrors };

const NOT_ALLOWED: AdminResult = { ok: false, message: "Your admin session has ended. Reload the page and sign in again." };
const FAILED: AdminResult = { ok: false, message: "That didn't save. Try again, and check the Supabase logs if it keeps failing." };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const today = () => new Date().toISOString().slice(0, 10);

async function lawyerById(id: string) {
  const db = createAdminClient();
  if (!db || !UUID.test(id)) return null;
  const { data } = await db.from("lawyer_applications").select("*").eq("id", id).maybeSingle();
  return data;
}

/** Tells the lawyer their profile is live, when email is set up. Never blocks the change. */
async function emailListed(row: { email: string; full_name: string; slug: string }) {
  if (!emailEnabled()) return false;
  const url = `${COMPANY.siteUrl}/lawyers/${row.slug}`;
  const text = [
    `Hello ${row.full_name},`,
    "",
    "We've checked your license and your TrackMyUSCIS profile is now live:",
    url,
    "",
    `To change or remove anything on it, reply to this email or write to ${COMPANY.email.support}.`,
    "",
    "TrackMyUSCIS",
  ].join("\n");
  try {
    await sendEmail({
      to: row.email,
      subject: "Your TrackMyUSCIS profile is live",
      text,
      html: text
        .split("\n")
        .map((l) => (l.startsWith("http") ? `<p><a href="${l}">${l}</a></p>` : `<p>${l.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!) || "&nbsp;"}</p>`))
        .join(""),
    });
    return true;
  } catch (e) {
    console.error("Listing email failed:", e instanceof Error ? e.message : "unknown error");
    return false;
  }
}

/**
 * Moves an application along: license checked, listed, rejected or unlisted (withdrawn).
 * Listing records today as the license-check date if none was recorded.
 */
export async function setLawyerStatus(id: string, status: LawyerStatus, reason?: string): Promise<AdminResult> {
  const me = await requireAdmin();
  if (!me) return NOT_ALLOWED;
  if (!LAWYER_STATUSES.includes(status)) return FAILED;
  const row = await lawyerById(id);
  if (!row) return { ok: false, message: "That application no longer exists." };
  const db = createAdminClient()!;
  const note = typeof reason === "string" ? reason.trim().slice(0, 1000) : "";
  const changes: Record<string, unknown> = { status };
  if ((status === "verified" || status === "listed") && !row.license_checked_on) changes.license_checked_on = today();
  if (status === "rejected" && note) changes.review_notes = [row.review_notes, `Rejected ${today()}: ${note}`].filter(Boolean).join("\n");
  const { error } = await db.from("lawyer_applications").update(changes).eq("id", id);
  if (error) {
    console.error("Lawyer status update failed:", error.message);
    return FAILED;
  }
  await audit(me.userId, `lawyer.${status}`, { type: "lawyer", id }, { from: row.status, ...(note ? { reason: note } : {}) });
  updateTag(LAWYERS_TAG);
  if (status === "listed" && row.status !== "listed") {
    const sent = await emailListed(row);
    return { ok: true, message: sent ? "Listed. We emailed the lawyer." : "Listed. Email isn't set up, so tell the lawyer yourself." };
  }
  return { ok: true };
}

/** Records the date the license was (re)checked, without changing anything else. */
export async function markLicenseChecked(id: string): Promise<AdminResult> {
  const me = await requireAdmin();
  if (!me) return NOT_ALLOWED;
  const row = await lawyerById(id);
  if (!row) return { ok: false, message: "That application no longer exists." };
  const { error } = await createAdminClient()!.from("lawyer_applications").update({ license_checked_on: today() }).eq("id", id);
  if (error) return FAILED;
  await audit(me.userId, "lawyer.license_checked", { type: "lawyer", id }, { date: today() });
  updateTag(LAWYERS_TAG);
  return { ok: true };
}

export async function saveLawyerNotes(id: string, notes: string): Promise<AdminResult> {
  const me = await requireAdmin();
  if (!me) return NOT_ALLOWED;
  if (!(await lawyerById(id))) return { ok: false, message: "That application no longer exists." };
  const text = typeof notes === "string" ? notes.slice(0, 4000) : "";
  const { error } = await createAdminClient()!.from("lawyer_applications").update({ review_notes: text.trim() || null }).eq("id", id);
  if (error) return FAILED;
  await audit(me.userId, "lawyer.notes_saved", { type: "lawyer", id });
  return { ok: true };
}

/** Edits the profile with the same rules as the application form. The page address stays the same. */
export async function updateLawyerProfile(id: string, input: LawyerApplication): Promise<AdminResult> {
  const me = await requireAdmin();
  if (!me) return NOT_ALLOWED;
  const row = await lawyerById(id);
  if (!row) return { ok: false, message: "That application no longer exists." };
  if (!input || typeof input !== "object") return FAILED;
  const raw = { ...input, accurate: true, agreed: true } as LawyerApplication;
  const errors = validateApplication(raw);
  if (Object.keys(errors).length > 0) return { ok: false, message: "Please fix the fields marked below.", errors };
  const a = cleanApplication(raw);
  const next = {
    role: a.role,
    full_name: a.fullName,
    firm_name: a.firmName,
    email: a.email,
    phone: a.phone,
    website: a.website || null,
    bar_state: a.barState || null,
    bar_number: a.barNumber || null,
    office_street: a.officeStreet || null,
    office_city: a.officeCity,
    office_state: a.officeState,
    office_zip: a.officeZip || null,
    languages: a.languages,
    practice_areas: a.practiceAreas,
    consultation_modes: a.consultationModes,
    free_consultation: a.consultationPrice === "free",
    consultation_fee: a.consultationPrice === "paid" ? Number(a.consultationFee) : null,
    licensed_since: a.licensedSince ? Number(a.licensedSince) : null,
    education: lines(a.education),
    career: lines(a.career),
    memberships: lines(a.memberships),
    court_admissions: lines(a.courtAdmissions),
    serves_nationwide: a.servesNationwide,
    whatsapp: a.whatsapp || null,
    bio: a.bio,
  };
  const changed = Object.keys(next).filter((k) => JSON.stringify((row as Record<string, unknown>)[k] ?? null) !== JSON.stringify((next as Record<string, unknown>)[k] ?? null));
  if (changed.length === 0) return { ok: true, message: "Nothing changed." };
  const { error } = await createAdminClient()!.from("lawyer_applications").update(next).eq("id", id);
  if (error) {
    console.error("Lawyer profile update failed:", error.message);
    return FAILED;
  }
  await audit(me.userId, "lawyer.edited", { type: "lawyer", id }, { fields: changed });
  updateTag(LAWYERS_TAG);
  return { ok: true, message: "Saved." };
}

/**
 * Saves what the state bar (or DOJ roster) shows: standing, admission date and public discipline.
 * Counts as a license check, so the check date moves to today.
 */
export async function saveLicenseRecord(
  id: string,
  input: { goodStanding: boolean | null; admittedOn: string; discipline: "none" | "on_record" | "" },
): Promise<AdminResult> {
  const me = await requireAdmin();
  if (!me) return NOT_ALLOWED;
  const row = await lawyerById(id);
  if (!row) return { ok: false, message: "That application no longer exists." };
  const admitted = typeof input?.admittedOn === "string" ? input.admittedOn.trim() : "";
  if (admitted && (!/^\d{4}-\d{2}-\d{2}$/.test(admitted) || admitted > today() || admitted < "1950-01-01"))
    return { ok: false, message: "Enter the admission date as shown by the bar." };
  const next = {
    license_good_standing: input.goodStanding === true ? true : input.goodStanding === false ? false : null,
    license_admitted_on: admitted || null,
    license_discipline: input.discipline === "none" || input.discipline === "on_record" ? input.discipline : null,
    // The year on the profile follows the admission date when there is one.
    ...(admitted ? { licensed_since: Number(admitted.slice(0, 4)) } : {}),
    license_checked_on: today(),
  };
  const { error } = await createAdminClient()!.from("lawyer_applications").update(next).eq("id", id);
  if (error) {
    console.error("Lawyer bar record update failed:", error.message);
    return FAILED;
  }
  await audit(me.userId, "lawyer.bar_record_saved", { type: "lawyer", id }, { fields: Object.keys(next) });
  updateTag(LAWYERS_TAG);
  return { ok: true, message: "Saved. The check date is today." };
}

/** Replaces the photo (form field "photo", already cropped in the browser) or, with no file, removes it. */
export async function setLawyerPhoto(id: string, form: FormData): Promise<AdminResult> {
  const me = await requireAdmin();
  if (!me) return NOT_ALLOWED;
  const row = await lawyerById(id);
  if (!row) return { ok: false, message: "That application no longer exists." };
  const db = createAdminClient()!;
  let path: string | null = null;
  const photo = form.get("photo");
  if (photo instanceof File && photo.size > 0) {
    const bytes = new Uint8Array(await photo.arrayBuffer());
    const type = detectType(bytes);
    if (photo.size > LAWYER_PHOTO_MAX_BYTES || !type || type === "application/pdf") return { ok: false, message: "Use a JPG, PNG or WebP photo." };
    path = `${randomUUID()}.${EXTENSION_FOR[type]}`;
    const { error } = await db.storage.from(LAWYER_PHOTO_BUCKET).upload(path, bytes, { contentType: type, upsert: false });
    if (error) {
      console.error("Admin photo upload failed:", error.message);
      return FAILED;
    }
  }
  const { error } = await db.from("lawyer_applications").update({ photo_path: path }).eq("id", id);
  if (error) {
    if (path) await db.storage.from(LAWYER_PHOTO_BUCKET).remove([path]);
    return FAILED;
  }
  if (row.photo_path) await db.storage.from(LAWYER_PHOTO_BUCKET).remove([row.photo_path]);
  await audit(me.userId, path ? "lawyer.photo_replaced" : "lawyer.photo_removed", { type: "lawyer", id });
  updateTag(LAWYERS_TAG);
  return { ok: true };
}

/** Deletes an application, its photo and its reviews for good. */
export async function deleteLawyer(id: string): Promise<AdminResult> {
  const me = await requireAdmin();
  if (!me) return NOT_ALLOWED;
  const row = await lawyerById(id);
  if (!row) return { ok: true };
  const db = createAdminClient()!;
  const { error } = await db.from("lawyer_applications").delete().eq("id", id);
  if (error) return FAILED;
  if (row.photo_path) await db.storage.from(LAWYER_PHOTO_BUCKET).remove([row.photo_path]);
  await audit(me.userId, "lawyer.deleted", { type: "lawyer", id }, { name: row.full_name, status: row.status });
  updateTag(LAWYERS_TAG);
  return { ok: true };
}

/** Publishes, rejects (with an optional private reason) or moves a review back to waiting. */
export async function setReviewStatus(id: string, status: ReviewStatus, reason?: string): Promise<AdminResult> {
  const me = await requireAdmin();
  if (!me) return NOT_ALLOWED;
  if (!UUID.test(id) || !REVIEW_STATUSES.includes(status)) return FAILED;
  const db = createAdminClient()!;
  const { data: row } = await db.from("lawyer_reviews").select("status, lawyer_id").eq("id", id).maybeSingle();
  if (!row) return { ok: false, message: "That review no longer exists." };
  const note = status === "rejected" && typeof reason === "string" ? reason.trim().slice(0, 1000) : "";
  const changes: Record<string, unknown> = { status };
  if (status === "rejected") changes.admin_note = note || null;
  const { error } = await db.from("lawyer_reviews").update(changes).eq("id", id);
  if (error) return FAILED;
  await audit(me.userId, `review.${status}`, { type: "review", id }, { from: row.status, lawyer_id: row.lawyer_id, ...(note ? { reason: note } : {}) });
  updateTag(LAWYERS_TAG);
  return { ok: true };
}

export async function deleteReview(id: string): Promise<AdminResult> {
  const me = await requireAdmin();
  if (!me) return NOT_ALLOWED;
  if (!UUID.test(id)) return FAILED;
  const db = createAdminClient()!;
  const { data: row } = await db.from("lawyer_reviews").select("status, rating, lawyer_id").eq("id", id).maybeSingle();
  if (!row) return { ok: true };
  const { error } = await db.from("lawyer_reviews").delete().eq("id", id);
  if (error) return FAILED;
  await audit(me.userId, "review.deleted", { type: "review", id }, { status: row.status, rating: row.rating, lawyer_id: row.lawyer_id });
  updateTag(LAWYERS_TAG);
  return { ok: true };
}

export type TimelineDecision = "published" | "rejected" | "review";

/**
 * An admin's call on a shared case timeline: publish it (shown on case pages, and it stays
 * published on later syncs), reject it (hidden for good unless the post is edited) or move it
 * back to waiting. Who decided and when is kept on the row and in the admin log.
 */
export async function setTimelineDecision(id: number, decision: TimelineDecision, reason?: string): Promise<AdminResult> {
  const me = await requireAdmin();
  if (!me) return NOT_ALLOWED;
  if (!Number.isSafeInteger(id) || id <= 0 || !["published", "rejected", "review"].includes(decision)) return FAILED;
  const db = createAdminClient()!;
  const { data: row } = await db.from("community_timelines").select("status, form_type").eq("id", id).maybeSingle();
  if (!row) return { ok: false, message: "That timeline no longer exists." };
  if (row.status === "duplicate" || row.status === "withdrawn") {
    return { ok: false, message: "The daily sync has since hidden this timeline (duplicate or no longer in the post). Reload the page." };
  }
  const note = decision === "rejected" && typeof reason === "string" ? reason.trim().slice(0, 1000) : "";
  const now = new Date().toISOString();
  const changes =
    decision === "published"
      ? { status: "published", cleared: true, reviewed_by: me.userId, reviewed_at: now, review_note: null }
      : decision === "rejected"
        ? { status: "rejected", cleared: false, reviewed_by: me.userId, reviewed_at: now, review_note: note || null }
        : { status: "review", cleared: false, reviewed_by: null, reviewed_at: null, review_note: null };
  const { error } = await db.from("community_timelines").update(changes).eq("id", id);
  if (error) return FAILED;
  await audit(me.userId, `timeline.${decision}`, { type: "timeline", id: null }, {
    timeline_id: id,
    form: row.form_type,
    from: row.status,
    ...(note ? { reason: note } : {}),
  });
  return { ok: true };
}

export type LawyerRow = {
  id: string;
  full_name: string;
  firm_name: string;
  role: string;
  office_city: string;
  office_state: string;
  status: string;
  created_at: string;
  license_checked_on: string | null;
};

const LAWYER_ROW = "id, full_name, firm_name, role, office_city, office_state, status, created_at, license_checked_on";

/** Searches every application (any status) by name, firm, city, state or email. Up to 100 results. */
export async function findLawyers(query: string): Promise<{ ok: true; rows: LawyerRow[] } | { ok: false; message: string }> {
  const me = await requireAdmin();
  if (!me) return { ok: false, message: "Your admin session has ended. Reload the page and sign in again." };
  const q = (typeof query === "string" ? query : "").replace(/[^\p{L}\p{N}@._+' -]/gu, " ").trim().slice(0, 80);
  if (!q) return { ok: true, rows: [] };
  const like = `%${q}%`;
  const { data, error } = await createAdminClient()!
    .from("lawyer_applications")
    .select(LAWYER_ROW)
    .or(["full_name", "firm_name", "office_city", "office_state", "email"].map((c) => `${c}.ilike.${like}`).join(","))
    .order("full_name")
    .limit(100);
  if (error) return { ok: false, message: "Search didn't work. Try again." };
  return { ok: true, rows: (data ?? []) as LawyerRow[] };
}

/** "Free" when the account has no plan covering a case right now; otherwise each plan it holds, best first. */
export type AccountHit = { id: string; email: string | null; name: string; createdAt: string; cases: number; plans: string[] };

const PLAN_ORDER = ["Family Pass", "Case Pass", "Monthly", "Launch (free)"];

/** The label for one alert_plans row. */
const planLabel = (p: { kind: string; source: string }) =>
  p.kind === "monthly" ? "Monthly" : p.kind === "launch" ? "Launch (free)" : p.source === "family" ? "Family Pass" : "Case Pass";

/** The database hands back at most this many rows per request, so longer lists are read in pages. */
const PAGE = 1000;

/** Reads every row of a query, a page at a time. `page` must keep a stable order across calls. */
async function everyRow<T>(page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown }>): Promise<T[]> {
  const all: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await page(from, from + PAGE - 1);
    if (error) throw error;
    all.push(...(data ?? []));
    if (!data || data.length < PAGE) return all;
  }
}

type ProfileRow = { user_id: string; email: string | null; first_name: string | null; last_name: string | null; created_at: string };

/**
 * The given accounts with how many cases each has saved and the plans they hold.
 * With `everyone`, the rows are every account, so cases and plans are read without an ID filter.
 */
async function withCaseCounts(rows: ProfileRow[], everyone = false): Promise<AccountHit[]> {
  const db = createAdminClient()!;
  const ids = rows.map((r) => r.user_id);
  const [cases, alertPlans] = !ids.length
    ? [[], []]
    : everyone
      ? await Promise.all([
          everyRow<{ id: string; user_id: string }>((from, to) => db.from("cases").select("id, user_id").order("id").range(from, to)),
          everyRow<{ id: string; user_id: string; kind: string; source: string; status: string; expires_at: string | null }>((from, to) =>
            db.from("alert_plans").select("id, user_id, kind, source, status, expires_at").eq("status", "active").order("id").range(from, to),
          ),
        ])
      : await Promise.all([
          db.from("cases").select("user_id").in("user_id", ids).then((r) => r.data ?? []),
          db.from("alert_plans").select("user_id, kind, source, status, expires_at").in("user_id", ids).eq("status", "active").then((r) => r.data ?? []),
        ]);
  const tally = new Map<string, number>();
  for (const c of cases) tally.set(c.user_id as string, (tally.get(c.user_id as string) ?? 0) + 1);
  const held = new Map<string, Set<string>>();
  for (const p of alertPlans) {
    if (!covers(p)) continue;
    const set = held.get(p.user_id as string) ?? new Set<string>();
    set.add(planLabel(p));
    held.set(p.user_id as string, set);
  }
  return rows.map((r) => ({
    id: r.user_id,
    email: r.email,
    name: [r.first_name, r.last_name].filter(Boolean).join(" "),
    createdAt: r.created_at,
    cases: tally.get(r.user_id) ?? 0,
    plans: [...(held.get(r.user_id) ?? [])].sort((a, b) => PLAN_ORDER.indexOf(a) - PLAN_ORDER.indexOf(b)),
  }));
}

const PROFILE_COLUMNS = "user_id, email, first_name, last_name, created_at";

/** Every account, newest first, shown before anything is searched. */
export async function allAccounts(): Promise<AccountHit[]> {
  if (!(await requireAdmin())) return [];
  const db = createAdminClient()!;
  const rows = await everyRow<ProfileRow>((from, to) =>
    db.from("profiles").select(PROFILE_COLUMNS).order("created_at", { ascending: false }).order("user_id").range(from, to),
  );
  return withCaseCounts(rows, true);
}

/**
 * Finds accounts by part of an email, name or username, by a receipt number (whoever saved
 * it) or by account ID. The search is sent in the request body, never in the address.
 */
export async function findAccounts(query: string): Promise<{ ok: true; hits: AccountHit[] } | { ok: false; message: string }> {
  if (!(await requireAdmin())) return NOT_ALLOWED as { ok: false; message: string };
  const q = typeof query === "string" ? query.trim().slice(0, 120) : "";
  if (q.length < 2) return { ok: true, hits: [] };
  const db = createAdminClient()!;
  const receipt = q.replace(/[\s-]/g, "").toUpperCase();
  let ids: string[] | null = null;
  if (/^[A-Z]{3}[0-9]{10}$/.test(receipt)) {
    const { data } = await db.from("cases").select("user_id").eq("receipt_number", receipt).limit(25);
    ids = [...new Set((data ?? []).map((r) => r.user_id as string))];
  } else if (UUID.test(q)) {
    ids = [q];
  }
  let rows;
  if (ids) {
    if (ids.length === 0) return { ok: true, hits: [] };
    ({ data: rows } = await db.from("profiles").select(PROFILE_COLUMNS).in("user_id", ids));
  } else {
    // Only plain characters reach the filter, so the search can't change the query.
    const safe = q.replace(/[^\p{L}\p{N}@._+' -]/gu, "");
    if (!safe.trim()) return { ok: true, hits: [] };
    const like = `"%${safe}%"`;
    ({ data: rows } = await db
      .from("profiles")
      .select(PROFILE_COLUMNS)
      .or(`email.ilike.${like},first_name.ilike.${like},last_name.ilike.${like},username.ilike.${like}`)
      .order("created_at", { ascending: false })
      .limit(25));
  }
  return { ok: true, hits: await withCaseCounts(rows ?? []) };
}

/** Asks the case checker to match this account's saved cases now (register new ones, fetch statuses). */
export async function syncAccountCases(userId: string): Promise<AdminResult> {
  const me = await requireAdmin();
  if (!me) return NOT_ALLOWED;
  if (!UUID.test(userId)) return FAILED;
  try {
    const r = await syncUserCases(userId);
    if (!r.synced) return { ok: false, message: "The case checker isn't set up on this server." };
  } catch (e) {
    console.error("Admin case sync failed:", e instanceof Error ? e.message : "unknown error");
    return { ok: false, message: "The case checker didn't answer. Try again in a few minutes." };
  }
  await audit(me.userId, "account.cases_synced", { type: "account", id: userId });
  return { ok: true, message: "Checked. The statuses below are up to date." };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Sends the welcome email, exactly as new accounts get it, to any address: for checking how it looks and lands. */
export async function sendTestWelcomeEmail(to: string, firstName?: string): Promise<AdminResult> {
  const me = await requireAdmin();
  if (!me) return NOT_ALLOWED;
  const address = typeof to === "string" ? to.trim().slice(0, 320) : "";
  if (!EMAIL.test(address)) return { ok: false, message: "Enter a full email address." };
  if (!emailEnabled()) return { ok: false, message: "Email isn't set up in this deployment (the SMTP settings are missing)." };
  const name = typeof firstName === "string" ? firstName.trim().slice(0, 80) || null : null;
  try {
    await deliverWelcome(address, name);
  } catch (e) {
    console.error("Test welcome email failed:", e instanceof Error ? e.message : "unknown error");
    return { ok: false, message: "The email server didn't accept it. Check the Vercel logs for the reason." };
  }
  await audit(me.userId, "email.test_welcome", { type: "account", id: me.userId }, { to: address });
  return { ok: true, message: `Sent to ${address}. Check the inbox (and the Promotions and Spam tabs).` };
}
