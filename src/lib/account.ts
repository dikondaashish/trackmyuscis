import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { communityPhotoUrl } from "@/lib/community";
import { accountDisplay } from "@/lib/account-display";
import { PLANS } from "@/lib/billing/plans";
import { billingEnabled } from "@/lib/billing/stripe";
import { covers } from "@/lib/billing/entitlement";
import { asVisaStatus, effectiveStatus, type StatusCase, type VisaStatus } from "@/lib/visa-status";

export type Account = {
  id: string;
  /** When the account was made (ISO), for things that happen only right after sign-up. */
  createdAt: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  /** Full name, or null when we don't have one. */
  name: string | null;
  initials: string;
  /** Random Reddit-style username (Calm-River-4821), set by the database at sign-up. */
  username: string | null;
  /** When the username may next be changed (once every 30 days), or null if it can change now. */
  usernameLockedUntil: string | null;
  /** Profile photo from Google, or null (then the avatar shows initials). */
  photoUrl: string | null;
  /** Optional, private, typed by the person in Settings (YYYY-MM-DD). Never from Google. */
  dateOfBirth: string | null;
  /**
   * The community profile: a display name, bio and photo kept apart from the real name and
   * Google photo above. The username belongs to it too. Not shown to anyone yet.
   */
  community: { name: string | null; bio: string | null; photoUrl: string | null; photoPath: string | null };
  /**
   * The status under the logo (F-1, OPT, H-1B…): from their newest case USCIS hasn't decided,
   * unless they picked one since their cases last changed. Null when neither says.
   */
  visaStatus: VisaStatus | null;
  /** The form of the case the status came from ("I-765"), or null when they picked it. */
  visaStatusFrom: string | null;
  /** Choices from Settings > Preferences. */
  preferences: { emailNotifications: boolean; publicProfile: boolean; showActivityStatus: boolean; documentReminders: boolean };
  /** True when the account signs in with Google (no password to manage here). */
  google: boolean;
  /**
   * "free" for everyone today. "premium" only when the server has set app_metadata.plan
   * (people can't change app_metadata themselves), ready for a paid plan later.
   */
  plan: "free" | "premium";
  /** What the sidebar says under the email: "Free plan", or the paid plan they hold ("Case Pass"). */
  planLabel: string;
  /** True while a paid email-alert plan is active. */
  paid: boolean;
  /** Paid plans are on and this person holds none: the sidebar offers email alerts. */
  canUpgrade: boolean;
};

/**
 * The signed-in person, read once per request (the layout and the page share it).
 * Sends signed-out visitors to sign in. Request-time only, so call it inside <Suspense>.
 */
export const getAccount = cache(async (next = "/dashboard"): Promise<Account> => {
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(next)}`);

  // The profile and the plans they hold, read together: neither needs the other.
  const [{ data: profile }, plans, { data: statusCases }] = await Promise.all([
    supabase
      .from("profiles")
      .select("first_name, last_name, email, username, username_changed_at, date_of_birth, community_name, community_bio, community_avatar_path, email_notifications, public_profile, show_activity_status, document_reminders")
      .eq("user_id", user.id)
      .maybeSingle(),
    billingEnabled()
      ? supabase
          .from("alert_plans")
          .select("kind, source, status, expires_at")
          .neq("kind", "launch")
          .returns<{ kind: "monthly" | "pass"; source: "single" | "family"; status: "active" | "ended"; expires_at: string | null }[]>()
          .then((r) => r.data ?? [])
      : null,
    // Just enough of each case to work out the status under the logo.
    supabase
      .from("cases")
      .select("form_type, filing_category, current_status, status_changed_at, created_at, uscis_not_found")
      .returns<StatusCase[]>(),
  ]);

  const meta = user.user_metadata ?? {};
  const firstName: string | null = profile?.first_name || meta.first_name || meta.given_name || null;
  const lastName: string | null = profile?.last_name || meta.last_name || meta.family_name || null;
  const email = profile?.email ?? user.email ?? "";
  const { name, initials, photoUrl } = accountDisplay({
    firstName,
    lastName,
    fullName: meta.full_name,
    email,
    photo: meta.avatar_url ?? meta.picture,
  });

  // Paid email alerts: name the plan they hold, so a buyer isn't told they are on the Free plan.
  const paidNames = [
    ...new Set(
      (plans ?? []).filter((p) => covers(p)).map((p) => (p.kind === "monthly" ? PLANS.monthly.name : p.source === "family" ? PLANS.family.name : PLANS.pass.name)),
    ),
  ];
  const premiumMember = user.app_metadata?.plan === "premium";
  const visa = effectiveStatus(asVisaStatus(meta.visa_status), meta.visa_status_set_at ?? null, statusCases ?? []);

  return {
    id: user.id,
    createdAt: user.created_at,
    email,
    firstName,
    lastName,
    name,
    initials,
    username: profile?.username ?? null,
    usernameLockedUntil: lockedUntil(profile?.username_changed_at),
    photoUrl,
    dateOfBirth: profile?.date_of_birth ?? null,
    community: {
      name: profile?.community_name ?? null,
      bio: profile?.community_bio ?? null,
      photoUrl: communityPhotoUrl(profile?.community_avatar_path),
      photoPath: profile?.community_avatar_path ?? null,
    },
    visaStatus: visa.status,
    visaStatusFrom: visa.fromForm,
    preferences: {
      emailNotifications: profile?.email_notifications ?? true,
      publicProfile: profile?.public_profile ?? false,
      showActivityStatus: profile?.show_activity_status ?? false,
      documentReminders: profile?.document_reminders ?? true,
    },
    google: user.app_metadata?.provider === "google",
    plan: premiumMember ? "premium" : "free",
    planLabel: premiumMember ? "Premium member" : paidNames.includes(PLANS.family.name) ? PLANS.family.name : paidNames.length === 1 ? paidNames[0] : paidNames.length ? "Paid alerts" : "Free plan",
    paid: paidNames.length > 0,
    canUpgrade: billingEnabled() && !premiumMember && paidNames.length === 0,
  };
});

const USERNAME_COOLDOWN_DAYS = 30;

/** The database allows one username change every 30 days; mirror it so the form can say when. */
function lockedUntil(changedAt: string | null | undefined): string | null {
  if (!changedAt) return null;
  const until = new Date(changedAt).getTime() + USERNAME_COOLDOWN_DAYS * 24 * 60 * 60 * 1000;
  return until > Date.now() ? new Date(until).toISOString() : null;
}

