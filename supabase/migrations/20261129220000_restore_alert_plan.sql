-- A plan belongs to the receipt number it was used on. Removing the case leaves the plan with
-- no case (case_id is set to null); adding the same receipt number again gives it back.
-- Runs as the table owner, because people cannot write to alert_plans themselves.
create function public.restore_alert_plan()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.alert_plans p
  set case_id = new.id
  where p.id = (
    select q.id
    from public.alert_plans q
    where q.user_id = new.user_id
      and q.receipt_number = new.receipt_number
      and q.case_id is null
      and q.status = 'active'
      and (q.expires_at is null or q.expires_at > now())
    -- One plan per case: a paid plan before a free one, then the one that lasts longest.
    order by (q.kind = 'launch'), q.expires_at desc nulls last, q.created_at desc
    limit 1
  );
  return new;
end;
$$;

revoke execute on function public.restore_alert_plan() from public, anon, authenticated;

create trigger cases_restore_alert_plan
  after insert on public.cases
  for each row execute function public.restore_alert_plan();

-- Cases that were removed and added again before this existed: give them their plan back,
-- unless the case has since got another plan.
update public.alert_plans p
set case_id = c.id
from public.cases c
where p.case_id is null
  and p.status = 'active'
  and (p.expires_at is null or p.expires_at > now())
  and c.user_id = p.user_id
  and c.receipt_number = p.receipt_number
  and not exists (select 1 from public.alert_plans x where x.case_id = c.id and x.status = 'active')
  and p.id = (
    select q.id
    from public.alert_plans q
    where q.user_id = p.user_id
      and q.receipt_number = p.receipt_number
      and q.case_id is null
      and q.status = 'active'
      and (q.expires_at is null or q.expires_at > now())
    order by (q.kind = 'launch'), q.expires_at desc nulls last, q.created_at desc
    limit 1
  );
