-- Form I-983 phase 4 (docs/i983-plan.md): signing online, optional.
--
-- One row per signature: the student's on the plan and each evaluation, and the employer
-- official's on the plan (through their link). It keeps the typed name, the drawing if there is
-- one, the date on the signer's device, when it was made, the country of the connection, and a
-- SHA-256 fingerprint of exactly the answers it covers. When those answers change, the
-- fingerprint no longer matches and the signature isn't printed. Signing again replaces the row.
--
-- The signatures belong to the saved answers: deleting the answers (by the person, the daily
-- cleanup or with the account) deletes them. Reached only through server routes (service role),
-- like form_shares.

create table public.form_signatures (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  form text not null check (form in ('i-983')),
  signer text not null check (signer in ('student', 'employer')),
  part text not null check (part in ('plan', 'mid', 'final')),
  name text not null check (char_length(name) between 1 and 120),
  strokes jsonb check (strokes is null or (jsonb_typeof(strokes) = 'array' and pg_column_size(strokes) < 32768)),
  content_hash text not null check (content_hash ~ '^[0-9a-f]{64}$'),
  signed_on date not null,
  signed_at timestamptz not null default now(),
  country text check (country is null or country ~ '^[A-Z]{2}$'),
  share_id uuid references public.form_shares (id) on delete set null,
  unique (user_id, form, signer, part),
  foreign key (user_id, form) references public.form_drafts (user_id, form) on delete cascade
);

comment on table public.form_signatures is 'Optional online signatures on I-983 answers, each with a fingerprint of what it covers. Service role only.';

create index form_signatures_share_idx on public.form_signatures (share_id) where share_id is not null;

alter table public.form_signatures enable row level security;
revoke all on public.form_signatures from anon, authenticated;
