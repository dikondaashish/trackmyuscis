-- Where each account came from: the site that linked to the visit in which the person signed up,
-- its campaign tags and the first page opened in that visit. Kept in the page's memory only (no
-- cookie) and saved once, when the account is created. Written by the server only; nobody can
-- change it afterwards. The Privacy Policy (section 2) describes exactly these fields.

alter table public.profiles
  add column signup_referrer text check (char_length(signup_referrer) <= 200),
  add column signup_utm_source text check (char_length(signup_utm_source) <= 100),
  add column signup_utm_medium text check (char_length(signup_utm_medium) <= 100),
  add column signup_utm_campaign text check (char_length(signup_utm_campaign) <= 100),
  add column signup_landing_path text check (char_length(signup_landing_path) <= 300);

comment on column public.profiles.signup_referrer is
  'Site that linked to the sign-up visit (host name), or "direct" when none. Null: not known.';

-- One tidy-up for every way in. Bad or oversized values become null instead of failing sign-up.
create function public.save_signup_source(p_user uuid, p_source jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  ref text;
  landing text;
begin
  if p_source is null or jsonb_typeof(p_source) <> 'object' then return; end if;
  ref := lower(btrim(p_source ->> 'referrer'));
  landing := btrim(p_source ->> 'landing_path');
  if ref is null or char_length(ref) > 200 or ref !~ '^(direct|[a-z0-9][a-z0-9.-]*)$' then return; end if;
  if char_length(landing) > 300 or landing !~ '^/[^?#[:space:]]*$' then landing := null; end if;
  -- Never keep an account, case or other ID, even if the browser sent one.
  landing := regexp_replace(landing, '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}', 'id', 'gi');
  landing := regexp_replace(landing, '[0-9a-f]{16,}', 'id', 'gi');

  update public.profiles set
    signup_referrer = ref,
    signup_utm_source = nullif(left(regexp_replace(btrim(p_source ->> 'utm_source'), '[[:cntrl:]]', '', 'g'), 100), ''),
    signup_utm_medium = nullif(left(regexp_replace(btrim(p_source ->> 'utm_medium'), '[[:cntrl:]]', '', 'g'), 100), ''),
    signup_utm_campaign = nullif(left(regexp_replace(btrim(p_source ->> 'utm_campaign'), '[[:cntrl:]]', '', 'g'), 100), ''),
    signup_landing_path = landing
  where user_id = p_user and signup_referrer is null;
exception when others then
  -- Knowing where someone came from is never worth a failed sign-up.
  return;
end;
$$;
revoke execute on function public.save_signup_source(uuid, jsonb) from public, anon, authenticated;

-- Email sign-up: the form sends the source with the new account's details.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (user_id, email, first_name, last_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'first_name', new.raw_user_meta_data ->> 'given_name'),
    coalesce(new.raw_user_meta_data ->> 'last_name', new.raw_user_meta_data ->> 'family_name')
  )
  on conflict (user_id) do update set email = excluded.email;
  perform public.save_signup_source(new.id, new.raw_user_meta_data -> 'signup_source');
  return new;
end;
$$;

-- Google sign-in: the account already exists when the page gets control back, so the server
-- calls this right after. Only for an account made in the last 10 minutes, and only once.
create function public.record_signup_source(p_source jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from auth.users where id = (select auth.uid()) and created_at > now() - interval '10 minutes'
  ) then return; end if;
  perform public.save_signup_source((select auth.uid()), p_source);
end;
$$;
revoke execute on function public.record_signup_source(jsonb) from public, anon;
grant execute on function public.record_signup_source(jsonb) to authenticated;
