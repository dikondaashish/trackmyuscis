# Shared case timelines (Reddit)

The "Our prediction" tile on a case page uses the last 5 decided cases like it: for OPT and STEM
OPT the case engine's first, then every account's saved cases plus timelines people shared on
Reddit (`public.community_timelines`). With fewer than 5 of the same kind it uses every kind of the
same form, and the tile says "Form I-485 cases" instead of "cases like yours". A form with
fewer than 5 decided cases altogether falls back to USCIS's own quarterly numbers: cases waiting
divided by cases decided per month over the last year (`queuePrediction` in `src/lib/last-decided.ts`),
so every pending case on regular processing gets a date.

Only the form, its kind, the received and decision dates, the outcome and a premium flag are
stored. No username, post text or receipt number, and the raw posts stay outside the repo.

## Refresh (about once a week, or daily)

Needs `REDDIT_CLIENT_ID`, `REDDIT_CLIENT_SECRET` (Reddit commercial API, app-only),
`NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SECRET_KEY` in `.env.local`.

1. Collect posts into a folder outside the repo. Add `--since-days 14` to read only recent posts;
   the file is merged, so the same file can be reused:
   `node --env-file=.env.local scripts/reddit-collect.mjs ~/reddit/posts.json --since-days 14`
   It obeys Reddit's rate-limit headers (it waits when 10 or fewer requests are left).
2. Read the timelines and store them; ones already stored are skipped, new ones are dated today
   (needs `SUPABASE_SECRET_KEY` in `.env.local`; without it, run without `--store` and load the
   JSON file it writes through the Supabase SQL editor):
   `node --env-file=.env.local scripts/reddit-timelines.mjs ~/reddit/posts.json --store`
3. The page reads the table on every load, so nothing needs a deploy.

The reader is strict: a form needs both a received (or filed) date and a later approved or denied
date in the post. Priority dates, biometrics, RFEs, interviews and card delivery are never read as
either. A case kind is set only when exactly one kind fits the post. Check a sample after changing
`scripts/reddit-timelines.mjs`: `--show 40` prints the first 40.
