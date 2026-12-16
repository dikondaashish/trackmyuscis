-- Form I-983 reminders (docs/i983-plan.md): add the STEM OPT 6-month validation reports.
--
-- A STEM OPT student confirms their details with the DSO 6, 12, 18 and 24 months after the
-- period starts. The daily job works out those dates from the period, so the reminder row keeps
-- the period's first and last day (copied from the answers when they're saved, like mid_end)
-- and the last day of the six months it last emailed about. Still no answers in this table.

alter table public.form_reminders
  add column stem_from date,
  add column stem_to date,
  add column report_sent_end date;

-- People who already turned reminders on: copy their period from the saved answers.
update public.form_reminders r
set stem_from = (d.answers ->> 'periodFrom')::date,
    stem_to = case when d.answers ->> 'periodTo' ~ '^\d{4}-\d{2}-\d{2}$' then (d.answers ->> 'periodTo')::date end
from public.form_drafts d
where d.user_id = r.user_id
  and d.form = r.form
  and d.answers ->> 'periodFrom' ~ '^\d{4}-\d{2}-\d{2}$';
