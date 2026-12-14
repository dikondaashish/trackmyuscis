-- Form fill: allow saved answers for Form I-983 (the STEM OPT training plan), next to I-765.
-- Same table, same passcode-lock rules (see 20261213120000_form_drafts.sql). Its longest answers
-- (four training plan boxes of up to 4,000 characters) stay well under the 32 KB answers limit.

alter table public.form_drafts drop constraint form_drafts_form_check;
alter table public.form_drafts add constraint form_drafts_form_check check (form in ('i-765', 'i-983'));
