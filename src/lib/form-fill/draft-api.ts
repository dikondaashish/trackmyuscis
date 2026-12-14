import { NextResponse } from "next/server";
import { forbidden, requireUnlocked, sameOrigin } from "@/lib/documents/vault";
import type { PrefillDoc, PrefillProfile } from "@/lib/form-fill/i765-prefill";

/**
 * The saved-answers API every form fill shares (GET, PUT, DELETE on /api/forms/<form>). The
 * answers are as private as documents, so each call needs the Documents passcode lock open, and
 * the table's own rules check it again (form_drafts in Supabase). With no draft yet, GET returns
 * answers read from the profile and saved documents for the person to check.
 */

export type DraftForm = "i-765" | "i-983";
const KEEP_DAYS = 90;
const noStore = { headers: { "cache-control": "no-store" } };

type Draft = { id: string; edition: string; answers: unknown; updated_at: string; keep_until: string | null };

/** Whether a draft is past the day it may be kept to: its own keep_until, or 90 days after its last change. */
export const draftExpired = (d: { updated_at: string; keep_until: string | null }, now = Date.now()) =>
  d.keep_until ? Date.parse(d.keep_until) < now : Date.parse(d.updated_at) < now - KEEP_DAYS * 86_400_000;

export function draftRoutes<A>({
  form,
  edition,
  clean,
  prefill,
  keepUntil,
  afterSave,
}: {
  form: DraftForm;
  edition: string;
  clean: (raw: unknown) => A;
  prefill: (docs: PrefillDoc[], profile: PrefillProfile) => { answers: A; from: string[] };
  /** How long these answers may be kept, when longer than 90 days after the last change. */
  keepUntil?: (answers: A, now: Date) => string;
  /** Runs after each save, with the saved answers (the I-983 keeps its reminder dates in step). */
  afterSave?: (userId: string, answers: A) => Promise<void>;
}) {
  async function GET() {
    const signed = await requireUnlocked();
    if (signed instanceof NextResponse) return signed;
    const { supabase, user } = signed;

    const { data: draft, error } = await supabase
      .from("form_drafts")
      .select("id, edition, answers, updated_at, keep_until")
      .eq("form", form)
      .maybeSingle<Draft>();
    if (error) return NextResponse.json({ error: "We couldn't load your answers. Please try again." }, { status: 500 });

    // The daily cleanup deletes old drafts; this covers the days in between.
    if (draft && draftExpired(draft)) {
      await supabase.from("form_drafts").delete().eq("id", draft.id);
    } else if (draft) {
      return NextResponse.json(
        { answers: clean(draft.answers), savedAt: draft.updated_at, edition: draft.edition, currentEdition: edition, prefilledFrom: [] },
        noStore,
      );
    }

    const [{ data: docs }, { data: profile }] = await Promise.all([
      supabase.from("documents").select("category, extracted_fields, expiry_date").order("uploaded_at", { ascending: false }).limit(100),
      supabase.from("profiles").select("first_name, last_name").eq("user_id", user.id).maybeSingle<{ first_name: string | null; last_name: string | null }>(),
    ]);
    const { answers, from } = prefill(
      (docs ?? []).map((d) => ({
        category: d.category as string,
        expiry_date: d.expiry_date as string | null,
        fields: Object.fromEntries(Object.entries((d.extracted_fields ?? {}) as Record<string, unknown>).map(([k, v]) => [k, String(v ?? "")])),
      })) satisfies PrefillDoc[],
      { firstName: profile?.first_name ?? null, lastName: profile?.last_name ?? null, email: user.email ?? null },
    );
    return NextResponse.json({ answers, savedAt: null, edition, currentEdition: edition, prefilledFrom: from }, noStore);
  }

  /** Save the answers (cleaned to the known shape). Body: { answers }. */
  async function PUT(request: Request) {
    if (!sameOrigin(request)) return forbidden();
    const signed = await requireUnlocked();
    if (signed instanceof NextResponse) return signed;
    const { supabase, user } = signed;

    let body: { answers?: unknown };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 400 });
    }
    const answers = clean(body.answers);
    const date = new Date();
    const now = date.toISOString();
    const row = { answers, edition, updated_at: now, keep_until: keepUntil ? keepUntil(answers, date) : null };

    const { data: existing } = await supabase.from("form_drafts").select("id").eq("form", form).maybeSingle<{ id: string }>();
    const { error } = existing
      ? await supabase.from("form_drafts").update(row).eq("id", existing.id)
      : await supabase.from("form_drafts").insert({ form, ...row });
    if (error) return NextResponse.json({ error: "We couldn't save your answers. Please try again." }, { status: 500 });
    if (afterSave) await afterSave(user.id, answers).catch(() => undefined);
    return NextResponse.json({ savedAt: now }, noStore);
  }

  /** Delete the saved answers. */
  async function DELETE(request: Request) {
    if (!sameOrigin(request)) return forbidden();
    const signed = await requireUnlocked();
    if (signed instanceof NextResponse) return signed;
    const { error } = await signed.supabase.from("form_drafts").delete().eq("form", form);
    if (error) return NextResponse.json({ error: "We couldn't delete your answers. Please try again." }, { status: 500 });
    return NextResponse.json({ ok: true }, noStore);
  }

  return { GET, PUT, DELETE };
}

/** The saved answers for a PDF route: null with the response to send when they can't be used. */
export async function savedAnswers<A>(form: DraftForm, clean: (raw: unknown) => A) {
  const signed = await requireUnlocked();
  if (signed instanceof NextResponse) return { answers: null, response: signed };
  const { data: draft } = await signed.supabase.from("form_drafts").select("answers").eq("form", form).maybeSingle<{ answers: unknown }>();
  if (!draft) return { answers: null, response: NextResponse.json({ error: "We couldn't find your answers. Please start again." }, { status: 404 }) };
  return { answers: clean(draft.answers), response: null };
}
