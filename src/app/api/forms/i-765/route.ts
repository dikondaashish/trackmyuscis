import { NextResponse } from "next/server";
import { forbidden, requireUnlocked, sameOrigin } from "@/lib/documents/vault";
import { cleanI765, I765_EDITION } from "@/lib/form-fill/i765";
import { prefillI765, type PrefillDoc } from "@/lib/form-fill/i765-prefill";

/**
 * The signed-in person's saved I-765 answers. Needs the documents passcode lock open, the same
 * as documents: the answers are as private. With no draft yet, GET returns answers read from
 * the profile and saved documents for the person to check.
 */

const FORM = "i-765";
const KEEP_DAYS = 90;
const noStore = { headers: { "cache-control": "no-store" } };

type Draft = { id: string; edition: string; answers: unknown; updated_at: string };

export async function GET() {
  const signed = await requireUnlocked();
  if (signed instanceof NextResponse) return signed;
  const { supabase, user } = signed;

  const { data: draft, error } = await supabase
    .from("form_drafts")
    .select("id, edition, answers, updated_at")
    .eq("form", FORM)
    .maybeSingle<Draft>();
  if (error) return NextResponse.json({ error: "We couldn't load your answers. Please try again." }, { status: 500 });

  // The daily cleanup deletes old drafts; this covers the days in between.
  if (draft && Date.parse(draft.updated_at) < Date.now() - KEEP_DAYS * 86_400_000) {
    await supabase.from("form_drafts").delete().eq("id", draft.id);
  } else if (draft) {
    return NextResponse.json(
      { answers: cleanI765(draft.answers), savedAt: draft.updated_at, edition: draft.edition, currentEdition: I765_EDITION, prefilledFrom: [] },
      noStore,
    );
  }

  const [{ data: docs }, { data: profile }] = await Promise.all([
    supabase.from("documents").select("category, extracted_fields, expiry_date").order("uploaded_at", { ascending: false }).limit(100),
    supabase.from("profiles").select("first_name, last_name").eq("user_id", user.id).maybeSingle<{ first_name: string | null; last_name: string | null }>(),
  ]);
  const { answers, from } = prefillI765(
    (docs ?? []).map((d) => ({
      category: d.category as string,
      expiry_date: d.expiry_date as string | null,
      fields: Object.fromEntries(Object.entries((d.extracted_fields ?? {}) as Record<string, unknown>).map(([k, v]) => [k, String(v ?? "")])),
    })) satisfies PrefillDoc[],
    { firstName: profile?.first_name ?? null, lastName: profile?.last_name ?? null, email: user.email ?? null },
  );
  return NextResponse.json({ answers, savedAt: null, edition: I765_EDITION, currentEdition: I765_EDITION, prefilledFrom: from }, noStore);
}

/** Save the answers (cleaned to the known shape). Body: { answers }. */
export async function PUT(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const signed = await requireUnlocked();
  if (signed instanceof NextResponse) return signed;
  const { supabase } = signed;

  let body: { answers?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  }
  const answers = cleanI765(body.answers);
  const now = new Date().toISOString();

  const { data: existing } = await supabase.from("form_drafts").select("id").eq("form", FORM).maybeSingle<{ id: string }>();
  const { error } = existing
    ? await supabase.from("form_drafts").update({ answers, edition: I765_EDITION, updated_at: now }).eq("id", existing.id)
    : await supabase.from("form_drafts").insert({ form: FORM, answers, edition: I765_EDITION, updated_at: now });
  if (error) return NextResponse.json({ error: "We couldn't save your answers. Please try again." }, { status: 500 });
  return NextResponse.json({ savedAt: now }, noStore);
}

/** Delete the saved answers. */
export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const signed = await requireUnlocked();
  if (signed instanceof NextResponse) return signed;
  const { error } = await signed.supabase.from("form_drafts").delete().eq("form", FORM);
  if (error) return NextResponse.json({ error: "We couldn't delete your answers. Please try again." }, { status: 500 });
  return NextResponse.json({ ok: true }, noStore);
}
