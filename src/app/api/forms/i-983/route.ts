import { NextResponse } from "next/server";
import { cleanI983, I983_EDITION } from "@/lib/form-fill/i983";
import { prefillI983 } from "@/lib/form-fill/i983-prefill";
import { draftRoutes } from "@/lib/form-fill/draft-api";
import { requireUnlocked } from "@/lib/documents/vault";
import { createAdminClient } from "@/lib/supabase/admin";

/** The signed-in person's saved I-983 answers (GET, PUT, DELETE). See src/lib/form-fill/draft-api.ts. */
const routes = draftRoutes({ form: "i-983", edition: I983_EDITION, clean: cleanI983, prefill: prefillI983 });

export const GET = routes.GET;
export const PUT = routes.PUT;

/** Deleting the answers also deletes every employer link made from them. */
export async function DELETE(request: Request) {
  const response = await routes.DELETE(request);
  if (response.ok) {
    const signed = await requireUnlocked();
    const admin = createAdminClient();
    if (!(signed instanceof NextResponse) && admin) await admin.from("form_shares").delete().eq("user_id", signed.user.id).eq("form", "i-983");
  }
  return response;
}
