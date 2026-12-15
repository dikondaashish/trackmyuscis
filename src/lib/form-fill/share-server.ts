import { createHash, randomBytes } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { siteUrl } from "@/lib/email/unsubscribe";
import type { SharePurpose } from "./i983-share";

/**
 * Server-only helpers for the I-983 employer link (form_shares, docs/i983-plan.md phase 2).
 * The plain token is only ever in the link, after "#", so it never reaches a server log or a
 * Referer header; the table keeps its SHA-256 hash. Each link has a purpose: the employer's part
 * of the plan, or signing the 12-month or final evaluation. A student has at most one live link
 * per purpose.
 */

export const newToken = () => randomBytes(32).toString("base64url");
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");
export const shareLink = (token: string) => `${siteUrl()}/forms/i-983/employer#${token}`;
export const STUDENT_PAGE = "/dashboard/form-fill/i-983";

export type ShareRow = {
  id: string;
  user_id: string;
  purpose: SharePurpose;
  student_name: string;
  employer_name: string;
  employer_email: string | null;
  answers: unknown;
  status: "open" | "finished" | "replaced" | "cancelled";
  sent_at: string | null;
  finished_at: string | null;
  applied_at: string | null;
  expires_at: string;
  created_at: string;
};

export const SHARE_COLUMNS = "id, user_id, purpose, student_name, employer_name, employer_email, answers, status, sent_at, finished_at, applied_at, expires_at, created_at";

export const isExpired = (row: Pick<ShareRow, "expires_at">) => Date.parse(row.expires_at) < Date.now();

/** What the student sees about their link: never the token or the answers. */
export function shareSummary(row: ShareRow | null) {
  if (!row) return null;
  return {
    employerName: row.employer_name,
    employerEmail: row.employer_email,
    status: row.status === "open" && isExpired(row) ? ("expired" as const) : (row.status as "open" | "finished"),
    sentAt: row.sent_at,
    finishedAt: row.finished_at,
    appliedAt: row.applied_at,
    expiresAt: row.expires_at,
  };
}

/** The student's current link for a purpose (open or finished), newest first. */
export async function currentShare(admin: SupabaseClient, userId: string, purpose: SharePurpose = "plan") {
  const { data } = await admin
    .from("form_shares")
    .select(SHARE_COLUMNS)
    .eq("user_id", userId)
    .eq("form", "i-983")
    .eq("purpose", purpose)
    .in("status", ["open", "finished"])
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<ShareRow>();
  return data ?? null;
}

/** The link a token opens, or null for an unknown, replaced or cancelled one. */
export async function shareByToken(admin: SupabaseClient, token: unknown) {
  if (typeof token !== "string" || token.length < 20 || token.length > 100) return null;
  const { data } = await admin.from("form_shares").select(SHARE_COLUMNS).eq("token_hash", hashToken(token)).in("status", ["open", "finished"]).maybeSingle<ShareRow>();
  return data ?? null;
}

/** A name safe to put in an email's From line. */
export const headerSafe = (s: string) => s.replace(/[\r\n<>"]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
