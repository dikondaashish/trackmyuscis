"use server";

import { POLICY_VERSION } from "@/lib/auth";
import { COMPANY } from "@/lib/company";
import { emailEnabled, sendEmail } from "@/lib/email/send";
import { createAdminClient } from "@/lib/supabase/admin";
import { BULLETIN_FROM, bulletinConfirmEmail } from "./emails";
import { confirmUrl } from "./links";
import { newestBulletinOut } from "./posts";

/** `field` is set when the address itself is the problem, so the form marks the field. */
export type SubscribeResult = { ok: true } | { ok: false; message: string; field?: true };

const UNAVAILABLE = "We couldn't sign you up just now. Please try again in a few minutes.";
const INVALID = "Enter your email address, like name@example.com.";
/** A ceiling on confirmation emails an hour, so a script can't use the form to send mail. */
const HOURLY_LIMIT = 60;
const DAY_MS = 24 * 60 * 60 * 1000;

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const SOURCE = /^\/[a-z0-9/-]{1,120}$/;

/**
 * Adds an address to the Visa Bulletin list, unconfirmed, and emails it a link to confirm.
 * Anyone can call this, so: a hidden field catches simple bots, an address is emailed the link
 * at most once a day, and there is an hourly ceiling. The answer is the same whether or not
 * the address was already on the list, so the form can't be used to find out who is.
 */
export async function subscribeToBulletin(form: FormData): Promise<SubscribeResult> {
  // The trap field is hidden from people; a filled one is a bot. Answer as if it worked.
  const trap = form.get("trap");
  if (typeof trap === "string" && trap.trim() !== "") return { ok: true };

  const raw = form.get("email");
  const email = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  if (email.length > 254 || !EMAIL.test(email)) return { ok: false, message: INVALID, field: true };
  const from = form.get("from");
  const source = typeof from === "string" && SOURCE.test(from) ? from : null;

  const admin = createAdminClient();
  if (!admin || !emailEnabled()) return { ok: false, message: UNAVAILABLE };

  const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const [existing, recent] = await Promise.all([
    admin.from("bulletin_subscribers").select("id, confirmed_at, confirm_sent_at").eq("email", email).maybeSingle(),
    admin.from("bulletin_subscribers").select("id", { count: "exact", head: true }).gte("confirm_sent_at", hourAgo),
  ]);
  if (existing.error || recent.error) {
    console.error("Visa Bulletin sign-up check failed:", existing.error?.message ?? recent.error?.message);
    return { ok: false, message: UNAVAILABLE };
  }

  const row = existing.data as { id: string; confirmed_at: string | null; confirm_sent_at: string } | null;
  // Already on the list, or sent the link in the last day: nothing new to send.
  if (row && (row.confirmed_at || Date.now() - new Date(row.confirm_sent_at).getTime() < DAY_MS)) return { ok: true };
  if ((recent.count ?? 0) >= HOURLY_LIMIT) return { ok: false, message: UNAVAILABLE };

  let id = row?.id ?? null;
  const previous = row?.confirm_sent_at ?? null;
  if (id) {
    const { error } = await admin.from("bulletin_subscribers").update({ confirm_sent_at: new Date().toISOString() }).eq("id", id);
    if (error) return { ok: false, message: UNAVAILABLE };
  } else {
    const { data, error } = await admin
      .from("bulletin_subscribers")
      // They have the bulletin that is out today (they are reading it); the next one is their first email.
      .insert({ email, source_path: source, policy_version: POLICY_VERSION, last_sent_slug: newestBulletinOut()?.slug ?? null })
      .select("id")
      .single();
    // 23505: the same address was added a moment ago (a double press). That one sends the link.
    if (error?.code === "23505") return { ok: true };
    if (error || !data) {
      console.error("Visa Bulletin sign-up failed:", error?.message);
      return { ok: false, message: UNAVAILABLE };
    }
    id = data.id as string;
  }

  const link = confirmUrl(id);
  try {
    if (!link) throw new Error("EMAIL_LINK_SECRET is not set");
    await sendEmail({ to: email, replyTo: COMPANY.email.support, fromName: BULLETIN_FROM, ...bulletinConfirmEmail({ confirmUrl: link }) });
  } catch (e) {
    console.error("Visa Bulletin confirmation email failed:", e instanceof Error ? e.message : "unknown error");
    // Put things back, so trying again sends the link instead of waiting a day.
    if (previous) await admin.from("bulletin_subscribers").update({ confirm_sent_at: previous }).eq("id", id);
    else await admin.from("bulletin_subscribers").delete().eq("id", id).is("confirmed_at", null);
    return { ok: false, message: UNAVAILABLE };
  }
  return { ok: true };
}
