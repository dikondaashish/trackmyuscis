import { COMPANY } from "@/lib/company";
import { paidPlansShown } from "@/lib/billing/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { emailEnabled, sendEmail } from "@/lib/email/send";
import { welcomeEmail } from "@/lib/email/welcome-email";

/** Only accounts this new get a welcome email; older ones were here before it existed. */
const NEW_ACCOUNT_MS = 2 * 24 * 60 * 60 * 1000;

export const isNewAccount = (createdAt: string) => Date.now() - new Date(createdAt).getTime() < NEW_ACCOUNT_MS;

/**
 * Sends the welcome email once per account. welcome_sent_at is claimed in the same update
 * that checks it, so two tabs opening at once can't both send. If sending fails the claim is
 * released, so the next dashboard visit tries again.
 */
export async function sendWelcomeOnce(userId: string) {
  if (!emailEnabled()) return;
  const db = createAdminClient();
  if (!db) return;

  const { data: claimed, error } = await db
    .from("profiles")
    .update({ welcome_sent_at: new Date().toISOString() })
    .eq("user_id", userId)
    .is("welcome_sent_at", null)
    .select("email, first_name")
    .maybeSingle();
  if (error || !claimed?.email) return;

  try {
    await deliverWelcome(claimed.email, claimed.first_name);
  } catch (e) {
    console.error("Welcome email failed:", e instanceof Error ? e.message : "unknown error");
    await db.from("profiles").update({ welcome_sent_at: null }).eq("user_id", userId);
  }
}

/**
 * Sends the welcome email exactly as a new account gets it. Also used by the admin
 * "Send test welcome email" button, which marks nothing on any account.
 */
export async function deliverWelcome(to: string, firstName: string | null) {
  const message = welcomeEmail({ firstName, offer: paidPlansShown() });
  // A person's name as the sender helps Gmail treat it as a personal note (Primary tab).
  await sendEmail({ to, replyTo: COMPANY.email.support, fromName: `Karthik at ${COMPANY.product}`, ...message });
}
