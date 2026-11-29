-- Paid email alerts. One row is the right to get status emails for one case:
--   monthly  a Stripe subscription for that case
--   pass     a one-time Case Pass (or one of the five cases of a Family Pass, see source)
--   launch   free, for cases saved before paid plans started
-- Only the server (service role) writes here, from the Stripe webhook. People can read their own rows.
create table public.alert_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  -- Null while a Family Pass case hasn't been chosen yet, or after the person removed the case.
  case_id uuid references public.cases (id) on delete set null,
  -- The receipt the plan was used on. Once set, the plan can't move to a different case.
  receipt_number text,
  kind text not null check (kind in ('monthly', 'pass', 'launch')),
  -- What was bought: 'family' rows come five to a payment.
  source text not null default 'single' check (source in ('single', 'family', 'launch')),
  status text not null default 'active' check (status in ('active', 'ended')),
  stripe_customer_id text,
  stripe_subscription_id text,
  stripe_payment_intent_id text,
  stripe_session_id text,
  -- 0 for a single purchase, 0-4 for the five cases of a Family Pass.
  slot smallint not null default 0,
  -- Monthly: when the paid month ends, and whether it stops then.
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  -- Passes: the last day covered (24 months after payment).
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

comment on table public.alert_plans is 'The right to email status alerts for one case. Written by the server only.';

-- A retried webhook must never create a second plan for the same payment.
create unique index alert_plans_session_slot_idx on public.alert_plans (stripe_session_id, slot);
-- One active plan per case.
create unique index alert_plans_active_case_idx on public.alert_plans (case_id) where status = 'active' and case_id is not null;
create index alert_plans_user_idx on public.alert_plans (user_id);
create index alert_plans_subscription_idx on public.alert_plans (stripe_subscription_id) where stripe_subscription_id is not null;
create index alert_plans_payment_idx on public.alert_plans (stripe_payment_intent_id) where stripe_payment_intent_id is not null;

alter table public.alert_plans enable row level security;

create policy "People read their own alert plans" on public.alert_plans
  for select to authenticated using ((select auth.uid()) = user_id);

revoke all on public.alert_plans from anon, authenticated;
grant select on public.alert_plans to authenticated;

-- Cases saved before paid plans started keep their emails for free, for the same 24 months a pass covers.
insert into public.alert_plans (user_id, case_id, receipt_number, kind, source, expires_at)
select c.user_id, c.id, c.receipt_number, 'launch', 'launch', now() + interval '24 months'
from public.cases c;
