-- Form I-983 (docs/i983-plan.md, phase 4 follow-up): the employer official can sign the
-- student's 12-month or final self-evaluation online, through a link like the plan's.
--
-- Each link now has a purpose: 'plan' (the employer fills in and signs their part, as before),
-- 'mid' or 'final' (the employer reads that evaluation and signs it). An evaluation link holds
-- only the student's name, that evaluation's dates and text, and who signs for the employer:
-- never Section 1 or the training plan. Existing links are plan links.
--
-- One live link per student, form and purpose, so sending an evaluation doesn't cancel the
-- plan link (and the other way around).

alter table public.form_shares
  add column purpose text not null default 'plan' check (purpose in ('plan', 'mid', 'final'));

drop index public.form_shares_one_open;
create unique index form_shares_one_open on public.form_shares (user_id, form, purpose) where status = 'open';

comment on column public.form_shares.purpose is 'plan: the employer completes and signs their part. mid / final: the employer reads and signs that evaluation.';
