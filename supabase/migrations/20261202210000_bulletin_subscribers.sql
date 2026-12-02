-- The Visa Bulletin email list: people who asked, on a Visa Bulletin post, for one email when
-- each month's bulletin is out. No account is needed, so this holds an email address and nothing
-- else about the person. Rows are written and read only by the server (secret key): row-level
-- security is on with no policies, so the public and signed-in keys can't touch the table.
--
-- A row starts unconfirmed. The person confirms from a link we email them; only confirmed rows
-- are ever emailed a bulletin. Unsubscribing deletes the row, and a sign-up that is never
-- confirmed is deleted after 30 days (both in the app, see src/lib/bulletin).

create table public.bulletin_subscribers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  -- Stored trimmed and in lower case, so one person can't be on the list twice.
  email text not null
    constraint bulletin_subscribers_email check (
      char_length(email) <= 254 and email = lower(btrim(email)) and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'
    ),
  -- When we last emailed the confirmation link (at most once a day per address).
  confirm_sent_at timestamptz not null default now(),
  confirmed_at timestamptz,
  -- The newest bulletin post this person has: the one that was out when they signed up, then
  -- each one we email. The sender picks everyone whose value differs from the newest post.
  last_sent_slug text constraint bulletin_subscribers_last_sent_slug check (last_sent_slug is null or last_sent_slug ~ '^[a-z0-9-]{1,80}$'),
  last_sent_at timestamptz,
  -- The page they signed up on, and the policy version shown there.
  source_path text constraint bulletin_subscribers_source_path check (source_path is null or source_path ~ '^/[a-z0-9/-]{1,120}$'),
  policy_version text not null
);

comment on table public.bulletin_subscribers is 'Visa Bulletin email list (email only, no account). Server-only: no row-level security policies.';

create unique index bulletin_subscribers_email_key on public.bulletin_subscribers (email);
-- The sender's query: confirmed people who don't have the newest post yet.
create index bulletin_subscribers_confirmed on public.bulletin_subscribers (last_sent_slug) where confirmed_at is not null;
-- The hourly ceiling on confirmation emails, and the 30-day tidy-up of unconfirmed sign-ups.
create index bulletin_subscribers_confirm_sent_at on public.bulletin_subscribers (confirm_sent_at);

alter table public.bulletin_subscribers enable row level security;
revoke all on public.bulletin_subscribers from anon, authenticated;
