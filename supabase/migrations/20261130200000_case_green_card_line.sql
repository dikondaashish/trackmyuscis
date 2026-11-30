-- Where an employment-based I-485 sits in the green card line: the preference category, the
-- country of chargeability and the priority date (first of the month; the line is counted by
-- month). The owner gives them on the case page so it can place the case in USCIS's inventory of
-- pending employment-based I-485s. Their own answers, not from USCIS.
alter table public.cases
  add column eb_preference text,
  add column chargeability text,
  add column priority_date date,
  add constraint cases_eb_preference_known check (eb_preference is null or eb_preference in ('eb1', 'eb2', 'eb3', 'ew3', 'eb4', 'crw', 'eb5')),
  add constraint cases_chargeability_known check (chargeability is null or chargeability in ('india', 'china', 'mexico', 'philippines', 'row')),
  add constraint cases_priority_date_sane check (priority_date is null or (priority_date >= date '1990-01-01' and priority_date <= (now() at time zone 'utc')::date + 1));

comment on column public.cases.eb_preference is 'Employment-based preference the owner says the case is in (eb1, eb2, eb3, ew3, eb4, crw, eb5). Their own answer.';
comment on column public.cases.chargeability is 'Country of chargeability the owner gives: india, china, mexico, philippines or row (any other). Their own answer.';
comment on column public.cases.priority_date is 'Priority date the owner gives (first of the month). Their own answer, not from USCIS.';

grant update (eb_preference, chargeability, priority_date) on public.cases to authenticated;
