import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { forbidden, requireUnlocked, sameOrigin } from "@/lib/documents/vault";
import { cleanI765, cleanSsn, firstIncomplete, I765_TEMPLATE, i765Values } from "@/lib/form-fill/i765";
import { fillPdf } from "@/lib/form-fill/i765-pdf";

/**
 * The filled Form I-765, built from the saved answers. Body: { ssn?: string }.
 *
 * The SSN is used for this one file and never saved or logged. Nothing about the request is
 * logged here, and errors are reported without the body. The file goes straight back to the
 * browser; we keep no copy.
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const signed = await requireUnlocked();
  if (signed instanceof NextResponse) return signed;

  let ssnRaw = "";
  try {
    const body = (await request.json()) as { ssn?: unknown };
    ssnRaw = typeof body.ssn === "string" ? body.ssn : "";
  } catch {
    // No body is fine: no SSN.
  }
  const ssn = ssnRaw.trim() ? cleanSsn(ssnRaw) : null;
  if (ssnRaw.trim() && !ssn) return NextResponse.json({ error: "A Social Security number has 9 digits.", field: "ssn" }, { status: 400 });

  const { data: draft } = await signed.supabase.from("form_drafts").select("answers").eq("form", "i-765").maybeSingle<{ answers: unknown }>();
  if (!draft) return NextResponse.json({ error: "We couldn't find your answers. Please start again." }, { status: 404 });
  const answers = cleanI765(draft.answers);
  const missing = firstIncomplete(answers);
  if (missing) return NextResponse.json({ error: "Some answers are missing.", step: missing }, { status: 422 });

  try {
    const template = await readFile(path.join(process.cwd(), I765_TEMPLATE));
    const pdf = await fillPdf(template, i765Values(answers, ssn));
    return new Response(Buffer.from(pdf), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": 'attachment; filename="Form-I-765-filled.pdf"',
        "cache-control": "no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "We couldn't make your form. Please try again." }, { status: 500 });
  }
}
