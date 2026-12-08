import type { SupabaseClient, User } from "@supabase/supabase-js";

/**
 * Google sign-in made a new account: save where the visit came from (see visit-source.ts).
 * `raw` is the JSON the page sent. The database checks the account is new, saves it only once and
 * drops anything malformed, so this never blocks signing in.
 */
export async function recordSignupSource(supabase: SupabaseClient, user: User | null, raw: string | null) {
  const isNew = user && Date.now() - new Date(user.created_at).getTime() < 10 * 60_000;
  if (!isNew || !raw || raw.length > 2000) return;
  let source: unknown;
  try {
    source = JSON.parse(raw);
  } catch {
    return;
  }
  if (!source || typeof source !== "object" || Array.isArray(source)) return;
  await supabase.rpc("record_signup_source", { p_source: source });
}
