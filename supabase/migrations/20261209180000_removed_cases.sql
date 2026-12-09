-- An anonymous copy of each case someone removes, for processing-time statistics, and why
-- they removed it (optional). The copy never holds a name, email, account ID or receipt
-- number: only the three-letter office code, what USCIS reported and when. Privacy Policy
-- section 5 covers this use.

create table public.removed_cases (
  id bigint generated always as identity primary key,
  removed_on date not null default current_date,
  -- The person's answer to "Why are you removing it?", or null when they skipped it.
  reason text check (reason in ('wrong_number', 'trying_out', 'case_done', 'other')),
  -- First three letters of the receipt number (IOE, LIN, MSC...), never the number itself.
  service_center text,
  form_type text,
  filing_category text,
  field_office text,
  eb_preference text,
  chargeability text,
  priority_date date,
  last_status text,
  status_changed_on date,
  -- Dated USCIS steps, with anything shaped like a receipt number blanked out.
  status_history jsonb,
  uscis_not_found boolean not null default false,
  biometrics_attended_date date,
  days_tracked integer not null default 0
);
create index removed_cases_removed_on on public.removed_cases (removed_on desc);
alter table public.removed_cases enable row level security;
revoke all on public.removed_cases from public, anon, authenticated;

comment on table public.removed_cases is 'Anonymous copy of each case a person removed, for statistics. No account, name, email or receipt number. Server only.';

-- Saves the copy. Runs only when a person removes a case themselves: deleting a whole
-- account cascades from a parent row (trigger depth 2+), and then nothing is kept.
create or replace function public.keep_removed_case()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  why text := nullif(current_setting('app.case_remove_reason', true), '');
begin
  if pg_trigger_depth() > 1 then
    return old;
  end if;
  if why is not null and why not in ('wrong_number', 'trying_out', 'case_done', 'other') then
    why := null;
  end if;
  insert into public.removed_cases (
    reason, service_center, form_type, filing_category, field_office, eb_preference,
    chargeability, priority_date, last_status, status_changed_on, status_history,
    uscis_not_found, biometrics_attended_date, days_tracked
  ) values (
    why,
    nullif(upper(left(regexp_replace(coalesce(old.receipt_number, ''), '[^A-Za-z]', '', 'g'), 3)), ''),
    old.form_type,
    old.filing_category,
    old.field_office,
    old.eb_preference,
    old.chargeability,
    old.priority_date,
    old.current_status,
    old.status_changed_at::date,
    case
      when old.status_history is null then null
      else regexp_replace(old.status_history::text, '[A-Za-z]{3}[0-9]{10}', '[receipt]', 'g')::jsonb
    end,
    coalesce(old.uscis_not_found, false),
    old.biometrics_attended_date,
    greatest(0, current_date - old.created_at::date)
  );
  return old;
end;
$$;

revoke execute on function public.keep_removed_case() from public, anon, authenticated;

create trigger cases_keep_removed
  after delete on public.cases
  for each row execute function public.keep_removed_case();

-- Removes one of the signed-in person's cases, passing their optional reason to the copy
-- above. Runs as the caller, so row-level security still applies.
create or replace function public.remove_case(p_case_id uuid, p_reason text default null)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  removed integer;
begin
  perform set_config('app.case_remove_reason', coalesce(p_reason, ''), true);
  delete from public.cases c where c.id = p_case_id and c.user_id = (select auth.uid());
  get diagnostics removed = row_count;
  return removed > 0;
end;
$$;

revoke execute on function public.remove_case(uuid, text) from public, anon;
grant execute on function public.remove_case(uuid, text) to authenticated;
