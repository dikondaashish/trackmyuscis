-- Reviewing shared case timelines from /admin/timelines instead of SQL.
--
--   * status 'rejected': an admin read the post and it doesn't state what the row says. Not shown.
--   * reviewed_by / reviewed_at / review_note: who published or rejected a row, when, and why.
--   * A rejection sticks: the daily sync rereads posts and would otherwise put the row back in
--     review the next day. The trigger below keeps 'rejected' while the row's facts are the same.
--     When the post is edited and the facts change, the old decision no longer applies: the sync
--     sets the new status and the reviewer fields are cleared, as `cleared` already is.
--   * admin_audit accepts 'timeline' targets. Timeline ids are numbers, not uuids, so the id goes
--     in details.timeline_id and target_id stays null.

alter table public.community_timelines drop constraint community_timelines_status_check;
alter table public.community_timelines
  add constraint community_timelines_status_check check (status in ('published', 'review', 'duplicate', 'withdrawn', 'rejected'));

alter table public.community_timelines
  add column reviewed_by uuid references auth.users (id) on delete set null,
  add column reviewed_at timestamptz,
  add column review_note text check (review_note is null or char_length(review_note) <= 1000);

comment on column public.community_timelines.status is
  'published (shown), review (held for a person), duplicate (same post text again), withdrawn (no longer stated), rejected (an admin read the post and it does not state this).';
comment on column public.community_timelines.reviewed_by is 'The admin who last published or rejected this row from /admin/timelines; cleared when its facts change.';

create index community_timelines_review_queue on public.community_timelines (decided_on desc) where status = 'review';

create function public.community_timelines_keep_decision() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (new.filing_category, new.received_on, new.decided_on, new.outcome, new.premium, new.office)
     is distinct from (old.filing_category, old.received_on, old.decided_on, old.outcome, old.premium, old.office) then
    -- The post now says something else: whatever a person decided was about the old facts.
    new.reviewed_by := null;
    new.reviewed_at := null;
    new.review_note := null;
    return new;
  end if;
  -- Same facts, and the update didn't come from an admin (an admin always sets reviewed_at):
  -- the sync may still withdraw it or mark it a duplicate, but not show it or queue it again.
  if old.status = 'rejected' and new.status in ('published', 'review') and new.reviewed_at is not distinct from old.reviewed_at then
    new.status := 'rejected';
  end if;
  return new;
end;
$$;

create trigger community_timelines_keep_decision
  before update on public.community_timelines
  for each row execute function public.community_timelines_keep_decision();

alter table public.admin_audit drop constraint admin_audit_target_type;
alter table public.admin_audit add constraint admin_audit_target_type check (target_type in ('lawyer', 'review', 'account', 'timeline'));
