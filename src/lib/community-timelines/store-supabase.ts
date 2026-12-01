/**
 * The sync's Store on Supabase, with the server's secret key. Every write goes through the
 * database functions in supabase/migrations/20261202120000_community_timelines_sync.sql, so the
 * rules about duplicates and checkpoints live in one place and hold for any caller.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import { isoDay, dayOfTime } from "./days.ts";
import type { Counts, Store } from "./sync.ts";

/** A pending post (received, not decided yet) is read again for this many days, then left alone. */
const PENDING_DAYS = 180;

export function supabaseStore(admin: SupabaseClient, now: () => number = Date.now): Store {
  const fail = (what: string, message: string | undefined): never => {
    throw new Error(`${what}: ${message ?? "no answer"}`);
  };
  return {
    async start(kind) {
      const { data, error } = await admin.rpc("community_sync_start", { p_kind: kind });
      if (error) fail("start", error.message);
      return typeof data === "number" ? data : data === null ? null : Number(data);
    },
    async checkpoint(feed) {
      const { data, error } = await admin.from("community_sync_state").select("checkpoint").eq("feed", feed).maybeSingle();
      if (error) fail("checkpoint", error.message);
      return Number(data?.checkpoint ?? 0);
    },
    async apply(run, feed, checkpoint, posts) {
      const { data, error } = await admin.rpc("community_apply_batch", { p_run: run, p_feed: feed, p_checkpoint: checkpoint, p_posts: posts });
      if (error) fail("apply", error.message);
      return data as Counts;
    },
    async known(ids) {
      const out = new Map<string, string>();
      for (let i = 0; i < ids.length; i += 200) {
        const { data, error } = await admin
          .from("community_posts")
          .select("source_id, text_hash")
          .eq("source", "reddit")
          .in("source_id", ids.slice(i, i + 200));
        if (error) fail("known", error.message);
        for (const r of data ?? []) out.set(String(r.source_id), String(r.text_hash));
      }
      return out;
    },
    async recheckList(limit) {
      const since = isoDay(dayOfTime(now()) - PENDING_DAYS);
      const { data, error } = await admin
        .from("community_posts")
        .select("source_id")
        .or(`state.eq.timeline,and(state.eq.pending,posted_on.gte.${since})`)
        .order("checked_at", { ascending: true })
        .limit(limit);
      if (error) fail("recheck list", error.message);
      return (data ?? []).map((r) => String(r.source_id));
    },
    async finish(run, status, counts, error) {
      const { error: failed } = await admin.rpc("community_sync_finish", { p_run: run, p_status: status, p_counts: counts, p_error: error });
      if (failed) fail("finish", failed.message);
    },
  };
}
