import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { EVAL_KEYS, type I983Answers } from "./i983";
import { asAnswers, cleanEmployer, cleanEvaluation, isEvalPurpose, type SharePurpose } from "./i983-share";
import type { SignPart } from "./i983-sign";
import { fingerprint } from "./sign-server";
import { isExpired, SHARE_COLUMNS, type ShareRow } from "./share-server";

/**
 * The employer page (docs/i983-plan.md): an employer who signs in with the work email a student
 * invited lists every I-983 link sent to that address, and opens each one without the emailed
 * link. Server only. It shows nothing a link doesn't already show: the student's name, the
 * employer's part or the evaluation, never Section 1. Only a confirmed sign-in email counts.
 */

/** The signed-in person's confirmed email, lowercased, or null. */
export async function employerEmail() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email || !user.email_confirmed_at) return null;
  return user.email.trim().toLowerCase();
}

/** Escapes a value for an exact, case-insensitive ILIKE match: no wildcards. */
const exactLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

const mine = (row: Pick<ShareRow, "employer_email">, email: string) => (row.employer_email ?? "").trim().toLowerCase() === email;

/** Every live or finished link sent to this email, newest first. */
export async function sharesFor(admin: SupabaseClient, email: string) {
  const { data } = await admin
    .from("form_shares")
    .select(SHARE_COLUMNS)
    .eq("form", "i-983")
    .ilike("employer_email", exactLike(email))
    .in("status", ["open", "finished"])
    .order("created_at", { ascending: false })
    .limit(200)
    .returns<ShareRow[]>();
  return (data ?? []).filter((r) => mine(r, email));
}

/** One link by id, only if it was sent to this signed-in employer's email. */
export async function shareForEmployer(admin: SupabaseClient, shareId: unknown) {
  if (typeof shareId !== "string" || !/^[0-9a-f-]{36}$/i.test(shareId)) return null;
  const email = await employerEmail();
  if (!email) return null;
  const { data } = await admin.from("form_shares").select(SHARE_COLUMNS).eq("id", shareId).eq("form", "i-983").in("status", ["open", "finished"]).maybeSingle<ShareRow>();
  return data && mine(data, email) ? data : null;
}

/** The answers a link's signature covers: the employer's part, or that evaluation. */
export const shareAnswers = (share: ShareRow, purpose: SharePurpose): I983Answers =>
  isEvalPurpose(purpose) ? cleanEvaluation(share.answers, purpose) : asAnswers(cleanEmployer(share.answers));

/** When the employer signed this link's part, if the signature covers these answers. */
export async function signedAtFor(admin: SupabaseClient, share: ShareRow, part: SignPart, a: I983Answers) {
  const { data: sig } = await admin
    .from("form_signatures")
    .select("signed_at, content_hash")
    .eq("user_id", share.user_id)
    .eq("form", "i-983")
    .eq("signer", "employer")
    .eq("part", part)
    .maybeSingle<{ signed_at: string; content_hash: string }>();
  return sig && sig.content_hash === fingerprint(a, part, "employer") ? sig.signed_at : null;
}

export type EmployerListItem = {
  id: string;
  purpose: SharePurpose;
  studentName: string;
  /** open: waiting for you; sent: you sent the plan back; signed: you signed it online; expired. */
  state: "open" | "sent" | "signed" | "expired";
  expiresAt: string;
  finishedAt: string | null;
  signedAt: string | null;
};

export async function employerList(admin: SupabaseClient, email: string): Promise<EmployerListItem[]> {
  const rows = await sharesFor(admin, email);
  return Promise.all(
    rows.map(async (r) => {
      const purpose = r.purpose ?? "plan";
      const a = shareAnswers(r, purpose);
      // An evaluation link with no text left can't be signed; treat it as nothing to sign.
      const signedAt = isEvalPurpose(purpose) && !a[EVAL_KEYS[purpose].text] ? null : await signedAtFor(admin, r, purpose, a);
      const state: EmployerListItem["state"] = signedAt ? "signed" : r.status === "finished" ? "sent" : isExpired(r) ? "expired" : "open";
      return { id: r.id, purpose, studentName: r.student_name, state, expiresAt: r.expires_at, finishedAt: r.finished_at, signedAt };
    }),
  );
}
