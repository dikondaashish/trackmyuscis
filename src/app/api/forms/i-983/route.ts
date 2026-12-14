import { NextResponse } from "next/server";
import { cleanI983, I983_EDITION, keepI983Until } from "@/lib/form-fill/i983";
import { prefillI983 } from "@/lib/form-fill/i983-prefill";
import { stopReminders, syncReminders } from "@/lib/form-fill/i983-reminders";
import { draftRoutes } from "@/lib/form-fill/draft-api";
import { requireUnlocked } from "@/lib/documents/vault";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * The signed-in person's saved I-983 answers (GET, PUT, DELETE). See src/lib/form-fill/draft-api.ts.
 * Kept until 90 days after the STEM OPT period ends, for the evaluations; each save keeps the
 * evaluation reminder dates in step.
 */
const routes = draftRoutes({
  form: "i-983",
  edition: I983_EDITION,
  clean: cleanI983,
  prefill: prefillI983,
  keepUntil: keepI983Until,
  afterSave: async (userId, answers) => {
    const admin = createAdminClient();
    if (admin) await syncReminders(admin, userId, answers);
  },
});

export const GET = routes.GET;
export const PUT = routes.PUT;

/** Deleting the answers also deletes every employer link made from them, and the reminders. */
export async function DELETE(request: Request) {
  const response = await routes.DELETE(request);
  if (response.ok) {
    const signed = await requireUnlocked();
    const admin = createAdminClient();
    if (!(signed instanceof NextResponse) && admin) {
      await admin.from("form_shares").delete().eq("user_id", signed.user.id).eq("form", "i-983");
      await stopReminders(admin, signed.user.id);
    }
  }
  return response;
}
