import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { I983Answers } from "./i983";
import { SIGN_LINES, signedContent, type SignPart, type Signer, type Stamp, type Strokes } from "./i983-sign";

/**
 * Server-only helpers for I-983 online signatures (form_signatures, docs/i983-plan.md phase 4).
 * A signature is printed only while the answers it covers are unchanged (same fingerprint).
 */

export type SignatureRow = {
  signer: Signer;
  part: SignPart;
  name: string;
  strokes: Strokes | null;
  content_hash: string;
  signed_on: string;
  signed_at: string;
  country: string | null;
};

const COLUMNS = "signer, part, name, strokes, content_hash, signed_on, signed_at, country";

export const fingerprint = (a: I983Answers, part: SignPart, signer: Signer) => createHash("sha256").update(signedContent(a, part, signer)).digest("hex");

/** The two-letter country of the connection, from Vercel's header; null elsewhere. */
export const connectionCountry = (request: Request) => {
  const c = request.headers.get("x-vercel-ip-country")?.toUpperCase() ?? "";
  return /^[A-Z]{2}$/.test(c) ? c : null;
};

export async function signatureRows(admin: SupabaseClient, userId: string) {
  const { data } = await admin.from("form_signatures").select(COLUMNS).eq("user_id", userId).eq("form", "i-983").returns<SignatureRow[]>();
  return data ?? [];
}

/** What the student's page shows about each signature: never the drawing. */
export const signatureSummary = (rows: SignatureRow[], a: I983Answers) =>
  rows.map((r) => ({ signer: r.signer, part: r.part, name: r.name, signedAt: r.signed_at, valid: r.content_hash === fingerprint(a, r.part, r.signer) }));

/** The signatures to print on the form: only those whose answers haven't changed. */
export function stampsFor(rows: SignatureRow[], a: I983Answers): Stamp[] {
  return rows.flatMap((r) => {
    const lines = SIGN_LINES[r.signer][r.part];
    if (!lines || r.content_hash !== fingerprint(a, r.part, r.signer)) return [];
    return [
      {
        signature: lines.signature,
        date: lines.date,
        name: r.name,
        strokes: r.strokes,
        signedOn: r.signed_on,
        record: { label: lines.label, name: r.name, signedAt: r.signed_at, country: r.country, fingerprint: r.content_hash, drawn: !!r.strokes?.length },
      },
    ];
  });
}

export async function saveSignature(
  admin: SupabaseClient,
  input: { userId: string; signer: Signer; part: SignPart; a: I983Answers; name: string; strokes: Strokes | null; signedOn: string; country: string | null; shareId?: string },
) {
  const { error } = await admin.from("form_signatures").upsert(
    {
      user_id: input.userId,
      form: "i-983",
      signer: input.signer,
      part: input.part,
      name: input.name.trim().slice(0, 120),
      strokes: input.strokes,
      content_hash: fingerprint(input.a, input.part, input.signer),
      signed_on: input.signedOn,
      signed_at: new Date().toISOString(),
      country: input.country,
      share_id: input.shareId ?? null,
    },
    { onConflict: "user_id,form,signer,part" },
  );
  if (error) throw error;
}
