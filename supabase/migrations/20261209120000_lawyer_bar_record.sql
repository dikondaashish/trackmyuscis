-- More facts on lawyer profiles.
--
-- 1. The bar record, filled in by an admin from the state bar (or DOJ roster) when the license
--    is checked: in good standing, the exact admission date, and whether public discipline was
--    found. Shown on the profile with the date we checked.
-- 2. Fields the lawyer gives on the application: memberships (AILA, a state bar section…),
--    court admissions (e.g. U.S. District Court, Southern District of Florida), whether they
--    take clients in every state, and a WhatsApp number.

alter table public.lawyer_applications
  add column license_good_standing boolean,
  add column license_admitted_on date,
  add column license_discipline text,
  add column memberships text[] not null default '{}',
  add column court_admissions text[] not null default '{}',
  add column serves_nationwide boolean not null default false,
  add column whatsapp text;

alter table public.lawyer_applications
  add constraint lawyer_applications_license_discipline check (license_discipline is null or license_discipline in ('none', 'on_record')),
  add constraint lawyer_applications_license_admitted_on check (license_admitted_on is null or license_admitted_on between date '1950-01-01' and date '2100-01-01'),
  add constraint lawyer_applications_memberships check (cardinality(memberships) <= 6 and coalesce(char_length(array_to_string(memberships, '')), 0) <= 900),
  add constraint lawyer_applications_court_admissions check (cardinality(court_admissions) <= 6 and coalesce(char_length(array_to_string(court_admissions, '')), 0) <= 900),
  add constraint lawyer_applications_whatsapp check (whatsapp is null or whatsapp ~ '^\+?[0-9 ().-]{10,25}$');

comment on column public.lawyer_applications.license_good_standing is 'True when the state bar (or DOJ roster) showed the person in good standing at the last check. Set by an admin.';
comment on column public.lawyer_applications.license_admitted_on is 'Date admitted to the bar (or accredited), as the bar or roster shows it. Set by an admin.';
comment on column public.lawyer_applications.license_discipline is '"none" when no public discipline was found at the last check, "on_record" when some was. Set by an admin.';
comment on column public.lawyer_applications.serves_nationwide is 'The lawyer takes immigration clients from every state (immigration law is federal).';
