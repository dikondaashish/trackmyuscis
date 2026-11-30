-- Welcome email: sent once, the first time a new account opens the dashboard.
-- welcome_sent_at is claimed atomically before sending, so it never goes out twice.
alter table public.profiles add column if not exists welcome_sent_at timestamptz;

-- People who signed up before the welcome email existed don't get one out of the blue.
update public.profiles set welcome_sent_at = now() where welcome_sent_at is null;
