-- Case timelines people shared publicly (for now on Reddit), read by scripts/reddit-timelines.mjs:
-- only the form, its kind, the received and decision dates, the outcome and whether it was on
-- premium processing. No username, post text or receipt number. The decision-date prediction
-- reads it on the server with the secret key; no signed-in person can read or change it.
create table public.community_timelines (
  id bigint generated always as identity primary key,
  source text not null check (source in ('reddit')),
  -- The post's own id, so a rerun doesn't count the same timeline twice.
  source_id text not null,
  form_type text not null check (form_type ~ '^(I|N)-[0-9]{2,3}[A-Z]?$'),
  filing_category text,
  received_on date not null,
  decided_on date not null,
  outcome text not null check (outcome in ('approved', 'denied')),
  premium boolean not null default false,
  posted_on date not null,
  -- The day the timeline was collected.
  collected_on date not null default current_date,
  unique (source, source_id, form_type),
  check (decided_on > received_on),
  check (received_on >= date '2019-01-01')
);

create index community_timelines_kind on public.community_timelines (form_type, filing_category, decided_on desc) where not premium;

alter table public.community_timelines enable row level security;
revoke all on public.community_timelines from anon, authenticated;
