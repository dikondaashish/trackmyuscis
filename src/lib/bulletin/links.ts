import { createHmac, timingSafeEqual } from "node:crypto";
import { siteUrl } from "@/lib/email/unsubscribe";

/**
 * Signed links for the Visa Bulletin list, which has no accounts: the link holds the row's
 * random ID and an HMAC of it (EMAIL_LINK_SECRET), never an email address. Confirming and
 * unsubscribing are signed separately, so one link can't be turned into the other.
 */
type Purpose = "confirm" | "unsubscribe";

function sign(purpose: Purpose, id: string) {
  const secret = process.env.EMAIL_LINK_SECRET;
  if (!secret) return null;
  return createHmac("sha256", secret).update(`bulletin:${purpose}:${id}`).digest("base64url");
}

const link = (path: string, purpose: Purpose, id: string) => {
  const token = sign(purpose, id);
  return token ? `${siteUrl()}${path}?s=${encodeURIComponent(id)}&t=${token}` : null;
};

/** Signed links can be made at all (EMAIL_LINK_SECRET is set). */
export const bulletinLinksEnabled = () => Boolean(process.env.EMAIL_LINK_SECRET);

/** The link in the confirmation email. Opening it puts the person on the list. */
export const confirmUrl = (id: string) => link("/api/visa-bulletin/confirm", "confirm", id);

/** The page a person opens from "Stop these emails", which asks once. */
export const unsubscribePageUrl = (id: string) => link("/email/visa-bulletin", "unsubscribe", id);

/** The one-click address mail apps POST to (List-Unsubscribe), and the page's form target. */
export const oneClickUnsubscribeUrl = (id: string) => link("/api/visa-bulletin/unsubscribe", "unsubscribe", id);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The subscriber's ID when the link is genuine for this purpose, otherwise null. */
export function verifyBulletinLink(purpose: Purpose, id: string | null, token: string | null): string | null {
  if (!id || !token || !UUID.test(id)) return null;
  const expected = sign(purpose, id);
  if (!expected) return null;
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}
