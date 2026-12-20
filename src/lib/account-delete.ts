import type { SupabaseClient } from "@supabase/supabase-js";
import { caseEngineEnabled, engine } from "@/lib/case-engine/client";
import { stripe } from "@/lib/billing/stripe";
import { COMMUNITY_BUCKET } from "@/lib/community";

/** The documents bucket keeps each person's files in a folder named after their account ID. */
const DOCUMENTS_BUCKET = "documents";

const errorText = (e: unknown) => (e instanceof Error ? e.message : JSON.stringify(e));

/** Every file in one folder of a bucket, a page at a time. */
async function removeFolder(admin: SupabaseClient, bucket: string, folder: string) {
  for (;;) {
    const { data, error } = await admin.storage.from(bucket).list(folder, { limit: 100 });
    if (error) throw new Error(`Listing ${bucket} failed: ${error.message}`);
    const files = (data ?? []).filter((f) => f.id).map((f) => `${folder}/${f.name}`);
    if (files.length === 0) return;
    const { error: removeError } = await admin.storage.from(bucket).remove(files);
    if (removeError) throw new Error(`Removing ${bucket} files failed: ${removeError.message}`);
  }
}

/**
 * Deletes one account and everything in it, for Delete account in Settings. Server only.
 *
 * In this order, so nothing is left charging or running for an account that is gone:
 * 1. Monthly plans still billing are cancelled in Stripe at once. If Stripe can't be reached the
 *    account is kept, so a card is never charged for a deleted account.
 * 2. Uploaded documents and the community photo are removed from storage.
 * 3. The case checker forgets the account's receipt numbers (best effort: a status update for a
 *    case we no longer have also tells it to stop).
 * 4. The sign-in record is deleted. Cases, plans, documents, form answers, consents and every
 *    other row of the account go with it (each table cascades from auth.users).
 */
export async function deleteAccount(admin: SupabaseClient, userId: string): Promise<void> {
  const { data: plans, error: planError } = await admin
    .from("alert_plans")
    .select("id, stripe_subscription_id")
    .eq("user_id", userId)
    .eq("status", "active")
    .not("stripe_subscription_id", "is", null)
    .returns<{ id: string; stripe_subscription_id: string }[]>();
  if (planError) throw new Error(`Reading plans failed: ${planError.message}`);
  for (const plan of plans ?? []) {
    try {
      await stripe().subscriptions.cancel(plan.stripe_subscription_id);
    } catch (e) {
      // Already cancelled or gone in Stripe: nothing left to stop.
      const code = (e as { code?: string; statusCode?: number }).code;
      if (code !== "resource_missing") throw new Error(`Cancelling plan ${plan.id} failed: ${errorText(e)}`);
    }
  }

  await removeFolder(admin, DOCUMENTS_BUCKET, userId);
  const { data: profile } = await admin.from("profiles").select("community_avatar_path").eq("user_id", userId).maybeSingle<{ community_avatar_path: string | null }>();
  if (profile?.community_avatar_path) await admin.storage.from(COMMUNITY_BUCKET).remove([profile.community_avatar_path]);

  if (caseEngineEnabled()) await engine.remove(userId).catch(() => console.error("Case checker removal failed; it stops on the next update"));

  const { error } = await admin.auth.admin.deleteUser(userId);
  if (error) throw new Error(`Deleting the account failed: ${error.message}`);
}
