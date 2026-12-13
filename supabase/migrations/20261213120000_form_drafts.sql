-- Form fill: each person's saved answers for a USCIS form (first form: I-765 for OPT and STEM OPT).
-- One draft per person per form. The answers are as private as documents, so the same passcode
-- lock applies: while a person has no unlocked session, the database hides and refuses their
-- drafts (public.document_vault_unlocked(), from the documents migration).
-- A Social Security number is never stored here; it is typed at download and used once.
-- Drafts not changed for 90 days are deleted by /api/forms/cleanup (daily).

create table public.form_drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  form text not null check (form in ('i-765')),
  -- The form edition the answers were given for, e.g. '08/21/25'.
  edition text not null check (char_length(edition) between 1 and 20),
  answers jsonb not null default '{}'::jsonb check (jsonb_typeof(answers) = 'object' and pg_column_size(answers) < 32768),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, form)
);

comment on table public.form_drafts is 'Saved form-fill answers. Visible only to the owner while their documents passcode lock is open. Never holds an SSN.';

create index form_drafts_updated_idx on public.form_drafts (updated_at);

alter table public.form_drafts enable row level security;

create policy "Owners see their form drafts while unlocked" on public.form_drafts
  for select to authenticated using (user_id = (select auth.uid()) and public.document_vault_unlocked());
create policy "Owners add form drafts while unlocked" on public.form_drafts
  for insert to authenticated with check (user_id = (select auth.uid()) and public.document_vault_unlocked());
create policy "Owners edit form drafts while unlocked" on public.form_drafts
  for update to authenticated
  using (user_id = (select auth.uid()) and public.document_vault_unlocked())
  with check (user_id = (select auth.uid()));
create policy "Owners delete form drafts while unlocked" on public.form_drafts
  for delete to authenticated using (user_id = (select auth.uid()) and public.document_vault_unlocked());

revoke all on public.form_drafts from anon, authenticated;
grant select, delete on public.form_drafts to authenticated;
grant insert (user_id, form, edition, answers, updated_at) on public.form_drafts to authenticated;
grant update (edition, answers, updated_at) on public.form_drafts to authenticated;
