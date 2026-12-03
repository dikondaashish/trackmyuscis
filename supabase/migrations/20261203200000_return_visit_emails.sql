-- Return-visit emails: the short notes a saved case with no plan can get, once each.
--   prediction     "our prediction for your case is ready", about a day after the case is saved
--   status_change  "USCIS updated your case", the first time its status changes
-- One row is one note sent. The row is written BEFORE the email goes out (and removed if sending
-- fails), so two runs at once can never send the same note twice.
-- Only the server (service role) reads or writes here.
create table public.return_emails (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Null after the person removed the case.
  case_id uuid references public.cases (id) on delete set null,
  -- The receipt the note was about. Kept so a case that is removed and saved again gets nothing twice.
  receipt_number text not null,
  kind text not null check (kind in ('prediction', 'status_change')),
  sent_at timestamptz not null default now()
);

comment on table public.return_emails is 'Return-visit emails already sent for a saved case with no plan. Server only.';

-- At most one of each kind per account and receipt, ever.
create unique index return_emails_once_idx on public.return_emails (user_id, receipt_number, kind);
-- "Has this account had one in the last day?"
create index return_emails_user_sent_idx on public.return_emails (user_id, sent_at desc);
create index return_emails_case_idx on public.return_emails (case_id) where case_id is not null;

alter table public.return_emails enable row level security;
revoke all on public.return_emails from anon, authenticated;
