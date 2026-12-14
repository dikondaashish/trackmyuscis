-- Form fill, Form I-983 phase 2: a student invites their employer to complete the employer's
-- parts of the STEM OPT training plan (docs/i983-plan.md).
--
-- The employer has no account and can't open the student's Documents passcode lock, so their
-- part lives here, apart from the student's draft: only the employer sections, the training plan
-- and the student's name. Never Section 1 (SEVIS ID, work permit number, school).
--
-- Reached only through server routes with the service role: the student's routes check their
-- unlocked session, the employer's routes check the link's token. The plain token is only ever
-- in the link (after #); this table keeps its SHA-256 hash. Browsers have no access at all.
-- A cancelled or replaced link keeps an empty row (answers cleared) so invites per day can be
-- limited; rows go with the student's draft, and the daily cleanup deletes them 30 days after
-- they finish, expire, or are cancelled or replaced.

create table public.form_shares (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  form text not null check (form in ('i-983')),
  token_hash text not null unique check (char_length(token_hash) = 64),
  student_name text not null check (char_length(student_name) between 1 and 160),
  employer_name text not null check (char_length(employer_name) between 1 and 120),
  employer_email text check (employer_email is null or char_length(employer_email) between 3 and 320),
  answers jsonb not null default '{}'::jsonb check (jsonb_typeof(answers) = 'object' and pg_column_size(answers) < 32768),
  status text not null default 'open' check (status in ('open', 'finished', 'replaced', 'cancelled')),
  sent_at timestamptz,
  finished_at timestamptz,
  applied_at timestamptz,
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.form_shares is 'Employer links for the I-983 form fill. Server-only (service role). Holds the employer sections and training plan, never the student''s Section 1.';

-- One live link per student per form.
create unique index form_shares_one_open on public.form_shares (user_id, form) where status = 'open';
create index form_shares_user_idx on public.form_shares (user_id, created_at);
create index form_shares_expires_idx on public.form_shares (expires_at);

alter table public.form_shares enable row level security;
revoke all on public.form_shares from anon, authenticated;
