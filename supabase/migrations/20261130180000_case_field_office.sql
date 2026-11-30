-- The USCIS field office handling a case, as USCIS's three-letter code ("SNJ" for San Jose).
-- The owner picks it on the case page (for Forms N-400, I-485 and I-130), so the page can show
-- that office's posted processing time and USCIS's quarterly counts for it. Their own answer.
alter table public.cases
  add column field_office text,
  add constraint cases_field_office_code check (field_office is null or field_office ~ '^[A-Z]{3}$');

comment on column public.cases.field_office is 'USCIS field office code the owner says handles the case (e.g. SNJ). Their own answer, not from USCIS.';

grant update (field_office) on public.cases to authenticated;
