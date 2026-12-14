-- Form I-983 phase 3 (docs/i983-plan.md): evaluations, reminders and a plan that lasts.
--
-- 1. form_drafts.keep_until: when a draft may be deleted. An I-983 is needed for the whole STEM
--    OPT period (the 12-month and final evaluations go on the same form), so its answers are kept
--    until 90 days after the period's last day, at most 3 years. Other drafts leave it empty and
--    keep the 90-days-after-the-last-change rule. /api/forms/cleanup deletes on either.
--
-- 2. form_reminders: one row per person who asked for evaluation reminders by email. It holds
--    only the last day each evaluation covers (empty once it's written) and when we emailed,
--    never the answers, so the daily email job needs nothing behind the passcode lock. Reached
--    only through server routes (service role), like form_shares.

alter table public.form_drafts add column keep_until timestamptz;
grant insert (keep_until) on public.form_drafts to authenticated;
grant update (keep_until) on public.form_drafts to authenticated;
create index form_drafts_keep_until_idx on public.form_drafts (keep_until) where keep_until is not null;

create table public.form_reminders (
  user_id uuid not null references auth.users (id) on delete cascade,
  form text not null check (form in ('i-983')),
  -- The last day the 12-month and final evaluations cover; empty when written or not known.
  mid_end date,
  mid_sent_at timestamptz,
  final_end date,
  final_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, form)
);

comment on table public.form_reminders is 'Opt-in I-983 evaluation reminder dates. Service role only; holds no form answers.';

alter table public.form_reminders enable row level security;
revoke all on public.form_reminders from anon, authenticated;
