import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { caseEngineEnabled, engine } from "@/lib/case-engine/client";
import { applyEngineStatus, SYNC_COLUMNS, type SyncedCase } from "@/lib/case-engine/sync";
import { billingEnabled } from "@/lib/billing/stripe";
import { planForCase } from "@/lib/billing/entitlement";
import { REFRESH_SECONDS, refreshIncluded } from "@/lib/case-refresh";

export type RefreshResponse =
  | { ok: true; changed: boolean; refreshed: boolean; retryAfter: number }
  | { ok: false; error: string; retryAfter?: number };

const fail = (error: string, status: number, retryAfter?: number) =>
  NextResponse.json<RefreshResponse>(
    { ok: false, error, ...(retryAfter ? { retryAfter } : {}) },
    { status, headers: retryAfter ? { "Retry-After": String(retryAfter) } : undefined },
  );

/**
 * Refresh on the case page: asks the case engine to look the person's own saved receipt number
 * up with USCIS now, and saves what comes back. Only for a case with a paid plan, and at most once
 * per case per minute. The minute starts when the refresh is asked for, even if the lookup fails,
 * so repeated clicks never reach USCIS more than once a minute.
 */
export async function POST(_request: Request, ctx: RouteContext<"/api/cases/[id]/refresh">) {
  const { id } = await ctx.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return fail("Please sign in again.", 401);
  if (!/^[0-9a-f-]{36}$/i.test(id)) return fail("We couldn't find that case.", 404);

  const admin = createAdminClient();
  if (!admin || !caseEngineEnabled() || !billingEnabled()) return fail("Refresh isn't available right now.", 503);

  // Row-level security first, so only the owner's case is touched.
  const { data: mine } = await supabase.from("cases").select("id").eq("id", id).maybeSingle();
  if (!mine) return fail("We couldn't find that case.", 404);
  const { data: row } = await admin
    .from("cases")
    .select(SYNC_COLUMNS)
    .eq("id", id)
    .maybeSingle<SyncedCase>();
  if (!row || row.user_id !== user.id) return fail("We couldn't find that case.", 404);

  const plan = await planForCase(admin, id);
  if (!plan || !refreshIncluded(plan.kind)) return fail("Refresh comes with a plan for this case.", 403);
  if (row.uscis_not_found) return fail("USCIS doesn't recognize this receipt number yet.", 409);

  // Claim this minute in one step, so two clicks at once can't both get through.
  const now = Date.now();
  const cutoff = new Date(now - REFRESH_SECONDS * 1000).toISOString();
  const { data: claimed, error } = await admin
    .from("cases")
    .update({ refreshed_at: new Date(now).toISOString() })
    .eq("id", id)
    .or(`refreshed_at.is.null,refreshed_at.lte."${cutoff}"`)
    .select("id");
  if (error) return fail("We couldn't refresh right now. Please try again.", 500);
  if (!claimed?.length) {
    const { data: seen } = await admin.from("cases").select("refreshed_at").eq("id", id).maybeSingle<{ refreshed_at: string | null }>();
    const last = seen?.refreshed_at ? Date.parse(seen.refreshed_at) : now;
    const wait = Math.min(REFRESH_SECONDS, Math.max(1, Math.ceil((last + REFRESH_SECONDS * 1000 - now) / 1000)));
    return fail(`You can refresh this case once a minute. Try again in ${wait}s.`, 429, wait);
  }

  try {
    const { case: remote, refreshed } = await engine.refresh(user.id, row.receipt_number);
    const saved = await applyEngineStatus(admin, row, remote);
    return NextResponse.json<RefreshResponse>({
      ok: true,
      changed: saved.current_status !== row.current_status,
      refreshed,
      retryAfter: REFRESH_SECONDS,
    });
  } catch {
    return fail("We couldn't reach USCIS right now. Please try again in a minute.", 502, REFRESH_SECONDS);
  }
}
