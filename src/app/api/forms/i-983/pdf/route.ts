import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { forbidden, sameOrigin } from "@/lib/documents/vault";
import { savedAnswers } from "@/lib/form-fill/draft-api";
import { cleanI983, firstStudentIncomplete, I983_TEMPLATE, i983Values } from "@/lib/form-fill/i983";
import { fillI983 } from "@/lib/form-fill/i983-pdf";
import { signatureRows, stampsFor } from "@/lib/form-fill/sign-server";
import { requireUnlocked } from "@/lib/documents/vault";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * The filled Form I-983, built from the saved answers. Nothing about the request is logged, and
 * the file goes straight back to the browser; we keep no copy.
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return forbidden();
  const { answers, response } = await savedAnswers("i-983", cleanI983);
  if (!answers) return response;
  // Only the student's own screens: the employer's sections may still be blank for them to fill in.
  const missing = firstStudentIncomplete(answers);
  if (missing) return NextResponse.json({ error: "Some answers are missing.", step: missing }, { status: 422 });

  try {
    const template = await readFile(path.join(process.cwd(), I983_TEMPLATE));
    // Online signatures that still match the answers (phase 4); none means signing by hand.
    const admin = createAdminClient();
    const signed = await requireUnlocked();
    const stamps = admin && !(signed instanceof NextResponse) ? stampsFor(await signatureRows(admin, signed.user.id), answers) : [];
    const pdf = await fillI983(template, i983Values(answers), stamps);
    return new Response(Buffer.from(pdf), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": 'attachment; filename="Form-I-983-filled.pdf"',
        "cache-control": "no-store",
      },
    });
  } catch {
    return NextResponse.json({ error: "We couldn't make your form. Please try again." }, { status: 500 });
  }
}
