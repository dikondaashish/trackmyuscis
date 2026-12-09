-- A third return-visit email: "your welcome price ends soon", the day before a new account's
-- welcome price runs out (src/lib/return-visit/notes.ts).
--   welcome_ending  once per account, recorded against the case the note was about
alter table public.return_emails drop constraint return_emails_kind_check;
alter table public.return_emails
  add constraint return_emails_kind_check check (kind in ('prediction', 'status_change', 'welcome_ending'));

-- The other notes go once per account and receipt. This one goes once per account, whichever
-- case it named, so two runs at once can never send it twice about two different cases.
create unique index return_emails_welcome_once_idx on public.return_emails (user_id) where kind = 'welcome_ending';
