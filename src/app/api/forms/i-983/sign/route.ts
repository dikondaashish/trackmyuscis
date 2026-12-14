import type { SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { forbidden, requireUnlocked, sameOrigin } from "@/lib/documents/vault";
import { checkEvaluation, cleanI983, employerGaps, firstIncomplete } from "@/lib/form-fill/i983";
import { canSign, checkSignedOn, cleanStrokes, expectedSigner, sameName, type SignPart } from "@/lib/form-fill/i983-sign";
import { connectionCountry, saveSignature, signatureRows, signatureSummary } from "@/lib/form-fill/sign-server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * The student's online signatures on their I-983 (docs/i983-plan.md, phase 4). GET: every
 * signature and whether it still matches the answers. POST { part, name, strokes?, signedOn,
 * agree, dso }: sign the plan or an evaluation. DELETE { part } or { all: true }: remove them.
 * All need the Documents passcode lock open, like the answers.
 */

const noStore = { headers: { "cache-control": "no-store" } };
const unavailable = () => NextResponse.json({ error: "Signing online isn't available right now. You can print and sign by hand." }, { status: 503 });
const PARTS: SignPart[] = ["plan", "mid", "final"];

async function answersFor(supabase: SupabaseClient) {
  const { data } = await supabase.from("form_drafts").select("answers").eq("form", "i-983").maybeSingle<{ answers: unknown }>();
  return data ? cleanI983(data.answers) : null;
}

export async function GET() {
  const signed = await requireUnlocked();
  if (signed instanceof NextResponse) return signed;
  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ available: false, signatures: [] }, noStore);
  const a = await answersFor(signed.supabase);
  if (!a) return NextResponse.json({ available: true, signatures: [] }, noStore);
  return NextResponse.json({ available: true, signatures: signatureSummary(await signatureRows(admin, signed.user.id), a) }, noStore);
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const signed = await requireUnlocked();
  if (signed instanceof NextResponse) return signed;
  const admin = createAdminClient();
  if (!admin) return unavailable();

  let body: { part?: unknown; name?: unknown; strokes?: unknown; signedOn?: unknown; agree?: unknown; dso?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  }
  const part = PARTS.find((p) => p === body.part);
  if (!part || !canSign("student", part)) return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 400 });
  if (body.agree !== true || body.dso !== true) return NextResponse.json({ error: "Tick both boxes to sign online.", field: "agree" }, { status: 400 });
  const signedOn = checkSignedOn(body.signedOn, new Date());
  if (!signedOn) return NextResponse.json({ error: "Check the date on your device and try again." }, { status: 400 });

  const a = await answersFor(signed.supabase);
  if (!a) return NextResponse.json({ error: "Fill in your form first." }, { status: 404 });
  const missing = firstIncomplete(a);
  if (missing) return NextResponse.json({ error: "Some answers are missing.", step: missing }, { status: 422 });
  if (part === "plan" && employerGaps(a).length) return NextResponse.json({ error: "Fill in your employer's part first, or sign by hand once they have." }, { status: 422 });
  if (part !== "plan" && Object.keys(checkEvaluation(part, a)).length) return NextResponse.json({ error: "Write this evaluation first." }, { status: 422 });

  const name = typeof body.name === "string" ? body.name : "";
  const expected = expectedSigner(a, "student");
  if (!sameName(name, expected)) return NextResponse.json({ error: `Type your name as it's on the form: ${expected}.`, field: "signName" }, { status: 400 });

  try {
    await saveSignature(admin, { userId: signed.user.id, signer: "student", part, a, name: expected, strokes: cleanStrokes(body.strokes), signedOn, country: connectionCountry(request) });
  } catch {
    return NextResponse.json({ error: "We couldn't save your signature. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ signatures: signatureSummary(await signatureRows(admin, signed.user.id), a) }, noStore);
}

export async function DELETE(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const signed = await requireUnlocked();
  if (signed instanceof NextResponse) return signed;
  const admin = createAdminClient();
  if (!admin) return unavailable();
  let body: { part?: unknown; all?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    // An empty body removes nothing.
  }
  const base = admin.from("form_signatures").delete().eq("user_id", signed.user.id).eq("form", "i-983");
  const part = PARTS.find((p) => p === body.part);
  // The student can remove their own signature; a new plan removes everyone's.
  if (body.all === true) await base;
  else if (part) await base.eq("signer", "student").eq("part", part);
  return NextResponse.json({ ok: true }, noStore);
}
