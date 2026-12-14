import { NextResponse } from "next/server";
import { forbidden, requireUnlocked, sameOrigin } from "@/lib/documents/vault";
import { cleanI983, I983_EDITION } from "@/lib/form-fill/i983";
import { cleanEmployer, mergeEmployer } from "@/lib/form-fill/i983-share";
import { currentShare } from "@/lib/form-fill/share-server";
import { createAdminClient } from "@/lib/supabase/admin";

/** Put the employer's finished answers into the student's saved form (their employer's word wins). */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const signed = await requireUnlocked();
  if (signed instanceof NextResponse) return signed;
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: "This isn't available right now. Please try again later." }, { status: 503 });

  const share = await currentShare(admin, signed.user.id);
  if (!share || share.status !== "finished") return NextResponse.json({ error: "Your employer hasn't finished yet." }, { status: 409 });

  const { data: draft } = await signed.supabase.from("form_drafts").select("id, answers").eq("form", "i-983").maybeSingle<{ id: string; answers: unknown }>();
  if (!draft) return NextResponse.json({ error: "We couldn't find your answers. Please start again." }, { status: 404 });
  const answers = mergeEmployer(cleanI983(draft.answers), cleanEmployer(share.answers));
  const now = new Date().toISOString();
  const { error } = await signed.supabase.from("form_drafts").update({ answers, edition: I983_EDITION, updated_at: now }).eq("id", draft.id);
  if (error) return NextResponse.json({ error: "We couldn't add their answers. Please try again." }, { status: 500 });
  await admin.from("form_shares").update({ applied_at: now, updated_at: now }).eq("id", share.id);
  return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
