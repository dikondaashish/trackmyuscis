-- Shared case timelines: one identity per stated case, review states, and a daily sync that can
-- be rerun or interrupted without ever counting a timeline twice.
--
-- What changes for public.community_timelines (existing rows are kept as they are):
--   * identity is (source, source_id, form_type, case_index): Reddit's own post id (for a native
--     crosspost, the original post's id), the form, and which case of that form in the post.
--     The dates are never part of the identity, so an edited date updates the same row and two
--     people with the same dates stay two rows.
--   * premium may be null: "the post doesn't say". Unknown is never read as regular.
--   * status says whether a row is shown: published, review (a person should look first),
--     duplicate (the same post text published again) or withdrawn (the post no longer states it).
-- Nothing here is readable or writable by a signed-in person; only the server's secret key.

alter table public.community_timelines
  add column case_index smallint not null default 0 check (case_index >= 0),
  add column office text check (office is null or office ~ '^[A-Z]{3}$'),
  add column status text not null default 'published' check (status in ('published', 'review', 'duplicate', 'withdrawn')),
  add column review_reasons text[] not null default '{}',
  add column notes text[] not null default '{}',
  add column duplicate_of bigint references public.community_timelines (id) on delete set null,
  -- A person looked at a row held for review and confirmed it; cleared again if its facts change.
  add column cleared boolean not null default false,
  add column extractor text,
  add column updated_at timestamptz not null default now();

alter table public.community_timelines
  alter column premium drop not null,
  alter column premium drop default;

alter table public.community_timelines drop constraint community_timelines_source_source_id_form_type_key;
alter table public.community_timelines add constraint community_timelines_identity unique (source, source_id, form_type, case_index);

-- Rows stored before this migration came from the first reader, which was wrong about one row in
-- five. Every row is kept, but none is shown until the reconcile run has read its post again with
-- the current reader: a row it confirms or corrects is published, one it no longer finds is
-- withdrawn, and one whose post can't be read again stays here, out of the list.
update public.community_timelines
   set extractor = 'rules-1', status = 'review', review_reasons = array['legacy_unverified']
 where extractor is null;

drop index if exists public.community_timelines_kind;
create index community_timelines_shown on public.community_timelines (form_type, filing_category, decided_on desc) where status = 'published';
create index community_timelines_same_dates on public.community_timelines (form_type, received_on, decided_on, outcome);

comment on column public.community_timelines.premium is 'true or false only when the post says so or the form has no premium processing; null when not stated.';
comment on column public.community_timelines.status is 'published (shown), review (held for a person), duplicate (same post text again), withdrawn (no longer stated).';

-- One row per post that stated (or may yet state) a timeline: the minimal reference needed to
-- read it again for edits and deletions. No title, text or author; text_hash is a fingerprint.
create table public.community_posts (
  source text not null check (source in ('reddit')),
  source_id text not null,
  subreddit text,
  posted_on date not null,
  edited_at timestamptz,
  text_hash text not null,
  -- timeline: states at least one; pending: gives a received date but no decision yet;
  -- none: read and nothing to keep; deleted: removed or deleted at the source.
  state text not null check (state in ('timeline', 'pending', 'none', 'deleted')),
  -- Lookups by id in a row that succeeded but didn't return this post.
  missing_checks smallint not null default 0,
  first_seen_at timestamptz not null default now(),
  checked_at timestamptz not null default now(),
  changed_at timestamptz not null default now(),
  primary key (source, source_id)
);
create index community_posts_recheck on public.community_posts (checked_at) where state in ('timeline', 'pending');
create index community_posts_hash on public.community_posts (text_hash) where text_hash <> '';

-- Where each feed's incremental read stopped: the newest post time already stored.
create table public.community_sync_state (
  feed text primary key,
  checkpoint bigint not null default 0,
  updated_at timestamptz not null default now()
);

-- One row per run of the sync, with its counts. At most one run is "running" at a time.
create table public.community_sync_runs (
  id bigint generated always as identity primary key,
  kind text not null default 'daily',
  started_at timestamptz not null default now(),
  heartbeat_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running' check (status in ('running', 'ok', 'failed')),
  counts jsonb not null default '{}',
  error text
);
create unique index community_sync_one_running on public.community_sync_runs ((true)) where status = 'running';

alter table public.community_posts enable row level security;
alter table public.community_sync_state enable row level security;
alter table public.community_sync_runs enable row level security;
revoke all on public.community_posts, public.community_sync_state, public.community_sync_runs from anon, authenticated;

-- Start a run, or return null when another one is still going. A run with no sign of life for
-- p_stale is treated as dead (a timed-out function) and closed as failed first.
create function public.community_sync_start(p_kind text default 'daily', p_stale interval default interval '30 minutes')
returns bigint
language plpgsql
set search_path = ''
as $$
declare
  v_id bigint;
begin
  update public.community_sync_runs
     set status = 'failed', finished_at = now(), error = coalesce(error, 'No sign of life; closed by the next run')
   where status = 'running' and heartbeat_at < now() - p_stale;
  begin
    insert into public.community_sync_runs (kind) values (p_kind) returning id into v_id;
  exception when unique_violation then
    return null;
  end;
  return v_id;
end;
$$;

-- Close a run with its counts. Posts that stated nothing are remembered for two weeks (so the
-- same version isn't read again while it is still inside a feed's overlap) and then forgotten.
create function public.community_sync_finish(p_run bigint, p_status text, p_counts jsonb default '{}', p_error text default null)
returns void
language sql
set search_path = ''
as $$
  update public.community_sync_runs
     set status = p_status, finished_at = now(), heartbeat_at = now(), counts = counts || coalesce(p_counts, '{}'::jsonb), error = p_error
   where id = p_run and status = 'running';
  delete from public.community_posts where state = 'none' and checked_at < now() - interval '14 days';
$$;

-- Store one batch of posts and, in the same transaction, move the feed's checkpoint. Either the
-- whole batch and its checkpoint are saved or none of it, so an interrupted run resumes cleanly,
-- and running the same batch again changes nothing.
--
-- p_posts: [{ id, subreddit, posted_on, edited_at, text_hash, state, deleted, missing, unchanged,
--             timelines: [{ form, case_index, category, received_on, decided_on, outcome,
--                           premium, office, review, notes, extractor }] }]
-- Returns counts: new, unchanged, corrected, removed, duplicate, review.
create function public.community_apply_batch(p_run bigint, p_feed text, p_checkpoint bigint, p_posts jsonb)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  p jsonb;
  t jsonb;
  v_id text;
  v_ids text[] := '{}';
  v_row public.community_timelines;
  v_reasons text[];
  v_notes text[];
  v_keys text[];
  v_n integer;
  v_missing smallint;
  n_new integer := 0;
  n_unchanged integer := 0;
  n_corrected integer := 0;
  n_removed integer := 0;
  n_duplicate integer := 0;
  n_review integer := 0;
  v_counts jsonb;
begin
  for p in select * from jsonb_array_elements(coalesce(p_posts, '[]'::jsonb)) loop
    v_id := p ->> 'id';
    if v_id is null or v_id = '' then
      continue;
    end if;
    -- Two workers handling the same post wait for each other here.
    perform pg_advisory_xact_lock(hashtextextended('community:reddit:' || v_id, 0));
    v_ids := v_ids || v_id;

    -- Read again and the text is the version already stored: nothing to do but note the check.
    if coalesce((p ->> 'unchanged')::boolean, false) then
      update public.community_posts set missing_checks = 0, checked_at = now() where source = 'reddit' and source_id = v_id;
      continue;
    end if;

    -- Looked up by id, the request worked, and the post wasn't in the answer. That alone is not
    -- proof it is gone: count it, and only after three such lookups in a row stop showing it.
    if coalesce((p ->> 'missing')::boolean, false) then
      update public.community_posts
         set missing_checks = missing_checks + 1, checked_at = now()
       where source = 'reddit' and source_id = v_id
       returning missing_checks into v_missing;
      if v_missing >= 3 then
        update public.community_timelines
           set status = 'withdrawn', review_reasons = array['source_missing'], duplicate_of = null, updated_at = now()
         where source = 'reddit' and source_id = v_id and status <> 'withdrawn';
        get diagnostics v_n = row_count;
        n_removed := n_removed + v_n;
      end if;
      continue;
    end if;

    -- Deleted or removed at the source: its timelines go, and only the id stays so it isn't read again.
    if coalesce((p ->> 'deleted')::boolean, false) then
      delete from public.community_timelines where source = 'reddit' and source_id = v_id;
      get diagnostics v_n = row_count;
      n_removed := n_removed + v_n;
      insert into public.community_posts (source, source_id, subreddit, posted_on, text_hash, state)
      values ('reddit', v_id, p ->> 'subreddit', coalesce((p ->> 'posted_on')::date, current_date), '', 'deleted')
      on conflict (source, source_id) do update
        set state = 'deleted', text_hash = '', edited_at = null, missing_checks = 0, checked_at = now(),
            changed_at = case when public.community_posts.state <> 'deleted' then now() else public.community_posts.changed_at end;
      continue;
    end if;

    insert into public.community_posts (source, source_id, subreddit, posted_on, edited_at, text_hash, state)
    values ('reddit', v_id, p ->> 'subreddit', (p ->> 'posted_on')::date, (p ->> 'edited_at')::timestamptz, coalesce(p ->> 'text_hash', ''), p ->> 'state')
    on conflict (source, source_id) do update
      set subreddit = excluded.subreddit, edited_at = excluded.edited_at, missing_checks = 0, checked_at = now(),
          changed_at = case when public.community_posts.text_hash <> excluded.text_hash or public.community_posts.state <> excluded.state
                            then now() else public.community_posts.changed_at end,
          text_hash = excluded.text_hash, state = excluded.state;

    v_keys := '{}';
    for t in select * from jsonb_array_elements(coalesce(p -> 'timelines', '[]'::jsonb)) loop
      v_keys := v_keys || ((t ->> 'form') || '#' || coalesce(t ->> 'case_index', '0'));
      v_reasons := coalesce(array(select jsonb_array_elements_text(coalesce(t -> 'review', '[]'::jsonb)) order by 1), '{}');
      v_notes := coalesce(array(select jsonb_array_elements_text(coalesce(t -> 'notes', '[]'::jsonb)) order by 1), '{}');
      select * into v_row from public.community_timelines
       where source = 'reddit' and source_id = v_id and form_type = t ->> 'form' and case_index = coalesce((t ->> 'case_index')::smallint, 0);
      if not found then
        insert into public.community_timelines
          (source, source_id, form_type, case_index, filing_category, received_on, decided_on, outcome, premium, office, posted_on,
           status, review_reasons, notes, extractor)
        values
          ('reddit', v_id, t ->> 'form', coalesce((t ->> 'case_index')::smallint, 0), t ->> 'category', (t ->> 'received_on')::date,
           (t ->> 'decided_on')::date, t ->> 'outcome', (t ->> 'premium')::boolean, t ->> 'office', (p ->> 'posted_on')::date,
           case when cardinality(v_reasons) > 0 then 'review' else 'published' end, v_reasons, v_notes, t ->> 'extractor');
        n_new := n_new + 1;
      elsif v_row.received_on is distinct from (t ->> 'received_on')::date
         or v_row.decided_on is distinct from (t ->> 'decided_on')::date
         or v_row.outcome is distinct from t ->> 'outcome'
         or v_row.filing_category is distinct from t ->> 'category'
         or v_row.premium is distinct from (t ->> 'premium')::boolean
         or v_row.office is distinct from t ->> 'office' then
        -- The post now says something else (or is read better): the same row is corrected, and
        -- any earlier sign-off no longer applies.
        update public.community_timelines
           set filing_category = t ->> 'category', received_on = (t ->> 'received_on')::date, decided_on = (t ->> 'decided_on')::date,
               outcome = t ->> 'outcome', premium = (t ->> 'premium')::boolean, office = t ->> 'office',
               status = case when cardinality(v_reasons) > 0 then 'review' else 'published' end,
               review_reasons = v_reasons, notes = v_notes, extractor = t ->> 'extractor', cleared = false, duplicate_of = null, updated_at = now()
         where id = v_row.id;
        n_corrected := n_corrected + 1;
      else
        -- Same facts. Flags are refreshed; a row a person cleared stays published.
        update public.community_timelines
           set status = case when v_row.cleared or cardinality(v_reasons) = 0 then 'published' else 'review' end,
               review_reasons = v_reasons, notes = v_notes, extractor = t ->> 'extractor', duplicate_of = null,
               updated_at = case when v_row.status = 'withdrawn' then now() else updated_at end
         where id = v_row.id
           and (review_reasons is distinct from v_reasons or notes is distinct from v_notes or extractor is distinct from t ->> 'extractor'
                or status not in ('published', 'review') or duplicate_of is not null
                or status is distinct from case when v_row.cleared or cardinality(v_reasons) = 0 then 'published' else 'review' end);
        n_unchanged := n_unchanged + 1;
      end if;
    end loop;

    -- A timeline the post stated before and no longer does is kept, but no longer shown.
    update public.community_timelines
       set status = 'withdrawn', review_reasons = array['not_restated'], duplicate_of = null, updated_at = now()
     where source = 'reddit' and source_id = v_id and status <> 'withdrawn'
       and not ((form_type || '#' || case_index::text) = any (v_keys));
    get diagnostics v_n = row_count;
    n_removed := n_removed + v_n;
  end loop;

  -- The same text posted again as a new post (a repost, not a native crosspost): counted once,
  -- under the earliest post. Only rows of posts with that exact text are touched.
  with hashes as (
    select distinct text_hash from public.community_posts where source = 'reddit' and source_id = any (v_ids) and text_hash <> '' and state = 'timeline'
  ), ranked as (
    select cp.source_id, cp.text_hash,
           first_value(cp.source_id) over (partition by cp.text_hash order by cp.posted_on, cp.source_id) as keeper
      from public.community_posts cp join hashes h on h.text_hash = cp.text_hash
     where cp.source = 'reddit' and cp.state = 'timeline'
  )
  update public.community_timelines ct
     set status = 'duplicate',
         duplicate_of = (select k.id from public.community_timelines k
                          where k.source = 'reddit' and k.source_id = r.keeper and k.form_type = ct.form_type and k.case_index = ct.case_index),
         updated_at = now()
    from ranked r
   where ct.source = 'reddit' and ct.source_id = r.source_id and r.source_id <> r.keeper and ct.status in ('published', 'review');

  -- Different posts, same form, dates and outcome: possibly one person posting twice, possibly
  -- two people. The earliest post stays; later ones are held for a person to look at. Several
  -- cases inside one post are never compared with each other.
  with keys as (
    select distinct form_type, received_on, decided_on, outcome
      from public.community_timelines where source = 'reddit' and source_id = any (v_ids)
  ), grouped as (
    select ct.id, ct.source_id, ct.cleared, ct.review_reasons,
           first_value(ct.source_id) over (partition by ct.form_type, ct.received_on, ct.decided_on, ct.outcome order by ct.posted_on, ct.source_id) as keeper
      from public.community_timelines ct join keys k using (form_type, received_on, decided_on, outcome)
     where ct.source = 'reddit' and ct.status in ('published', 'review')
  ), wanted as (
    select id, cleared,
           case when source_id <> keeper and not cleared
                then array(select distinct x from unnest(review_reasons || array['suspected_duplicate']) x order by 1)
                else array_remove(review_reasons, 'suspected_duplicate') end as reasons
      from grouped
  )
  update public.community_timelines ct
     set review_reasons = w.reasons,
         status = case when w.cleared or cardinality(w.reasons) = 0 then 'published' else 'review' end,
         updated_at = now()
    from wanted w
   where ct.id = w.id
     and (ct.review_reasons is distinct from w.reasons
          or ct.status is distinct from case when w.cleared or cardinality(w.reasons) = 0 then 'published' else 'review' end);

  select count(*) filter (where status = 'duplicate' or 'suspected_duplicate' = any (review_reasons)),
         count(*) filter (where status = 'review')
    into n_duplicate, n_review
    from public.community_timelines where source = 'reddit' and source_id = any (v_ids);

  if p_feed is not null then
    insert into public.community_sync_state (feed, checkpoint) values (p_feed, coalesce(p_checkpoint, 0))
    on conflict (feed) do update
      set checkpoint = greatest(public.community_sync_state.checkpoint, excluded.checkpoint), updated_at = now();
  end if;

  v_counts := jsonb_build_object('new', n_new, 'unchanged', n_unchanged, 'corrected', n_corrected, 'removed', n_removed,
                                 'duplicate', n_duplicate, 'review', n_review);
  if p_run is not null then
    update public.community_sync_runs r
       set heartbeat_at = now(),
           counts = (select coalesce(jsonb_object_agg(k, coalesce((r.counts ->> k)::int, 0) + coalesce((v_counts ->> k)::int, 0)), '{}'::jsonb)
                       from (select jsonb_object_keys(r.counts || v_counts) as k) keys)
     where r.id = p_run;
  end if;
  return v_counts;
end;
$$;

-- Only the server's secret key may run these.
revoke execute on function public.community_sync_start(text, interval) from public, anon, authenticated;
revoke execute on function public.community_sync_finish(bigint, text, jsonb, text) from public, anon, authenticated;
revoke execute on function public.community_apply_batch(bigint, text, bigint, jsonb) from public, anon, authenticated;
grant execute on function public.community_sync_start(text, interval) to service_role;
grant execute on function public.community_sync_finish(bigint, text, jsonb, text) to service_role;
grant execute on function public.community_apply_batch(bigint, text, bigint, jsonb) to service_role;
