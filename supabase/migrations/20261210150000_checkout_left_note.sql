-- A fourth return-visit email: "your plan isn't on yet", for a case whose payment page was opened
-- and left unpaid (src/lib/return-visit/notes.ts). Once per account and receipt, like the first two.
alter table public.return_emails drop constraint return_emails_kind_check;
alter table public.return_emails
  add constraint return_emails_kind_check check (kind in ('prediction', 'status_change', 'welcome_ending', 'checkout_left'));
