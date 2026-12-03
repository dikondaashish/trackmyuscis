# Our prediction, and recent decisions for cases like yours

The case page lists the ten most recent decided cases that match the case being viewed, with the
owner's own days pending beside them, and for a case still waiting on regular processing it turns
them into one predicted decision date ("Our prediction").

## The prediction

`predictDecision` in `recent.ts`:

    predicted day = day USCIS received the case + median wait of the matches shown + 3 extra days

- The median is of the same rows the list shows (up to ten), rounded to a whole day.
- The 3 extra days (`MARGIN_DAYS`) are a margin so the date errs on the late side. They are never
  hidden: the tile says "plus 3 extra days" and the card spells out the sum.
- It is made from however many matches there are, even one. The count is always shown, and with
  fewer than five the card says to treat it as a rough guide.
- Once the predicted day has passed, the tile says "Any day now" while cases like it have taken
  longer, and "Taking longer" once the case has waited longer than every match (plus the margin).
- No prediction for a case on premium processing (it has its own deadline card), a decided case,
  or a case with no matches. Nothing is predicted from USCIS's backlog or from other kinds of case.

Three sources, put together before the newest ten are taken:

- **Platform-tracked**: cases people track here (`public.cases`), once USCIS's own history shows an
  approval or denial.
- **Platform-tracked, from the case engine**: for OPT and STEM OPT work permits (I-765 `c3b` and
  `c3c`) the case engine tracks far more cases than we do, so its newest decided ones join the
  list under the same label. It sends the 40 newest on regular and on premium processing, each as
  a received date, a decision date and an outcome (no receipt number, no person), plus a total, so
  "the newest 10 of N" stays true. Premium is known for every one of them, from USCIS's own
  history. A case tracked in both places counts once: an engine case with the same kind, received
  day, decision day and outcome as one of ours is dropped (`withoutTwins`). Read with the rest of
  the engine's numbers, about once an hour. If the engine doesn't answer, the card shows the
  loading error rather than a list made from the few cases left.
- **Community-reported** (the label people see; the page never names Reddit): timelines people
  shared in public Reddit posts (`public.community_timelines`,
  rows with `status = 'published'`).

Code: `src/lib/community-timelines/` (no imports from the app, so it runs in the site, the daily
job, tests and the command line), `src/lib/recent-decisions.ts` (the server read) and
`src/components/app/RecentDecisionsCard.tsx`.

## What counts as a match

The same rule for every form (`recent.ts`):

| | Rule |
| --- | --- |
| Form | Same form. |
| Kind of case | Same kind (`filing_category`). A timeline whose kind isn't stated matches nothing, and another kind never fills the list. If the owner hasn't picked a kind, the card asks for it. |
| Processing | Where the kind can use premium processing (I-129, I-140, student I-765, F/M/J change-of-status I-539): same as the case, regular or premium. A timeline that doesn't say is **set aside and counted on the card**, never read as regular. |
| Office | Only for N-400, I-485 and I-130, and only when both the case and the timeline give an office: then they must be the same. A timeline that names no office is included. |
| Decision | The first approval or denial. An RFE, interview, transfer, biometrics, or a card being produced or mailed is a milestone, not a decision. |
| Days | Calendar days from the day USCIS received the case to that decision, counted on dates alone (`days.ts`), so the hour, the time zone and rounding can't shift it by a day. |

What the card shows: the prediction and how it is worked out (when there is one); each match's
received date, decision date, days, outcome and source; the owner's days pending; and

- 5 to 10 matches: the median of the waits shown, and the dates they span;
- 1 to 4: each timeline and the count, with no median;
- none: an empty state and USCIS's posted processing time, when it posts one;
- data couldn't be read: an error message. Never "no matching cases".

The premium deadline card and USCIS's own estimate are separate and unchanged.

## Charts and odds for the other kinds of case

The case engine charts only OPT and STEM OPT work permits. For every other kind, the case page
builds the same charts from the decided cases we hold in full: cases tracked here and published
shared timelines that match the case by the rule above (`decisionsFor` returns them as `pool`; the
engine's newest few are left out of it, because a chart of the newest few leans toward last week).

- `decidedCohort` (`src/lib/community-timelines/cohort.ts`) keeps decisions from the last 12
  months and counts them day by day in the shape the charts read.
- Nothing is charted until 30 of them are approved (`MIN_APPROVED`), the same bar as the engine's.
- The speed bands and bar widths come from the data (`shapeFor`): round steps around the middle
  wait, with the slowest tenth in one last bar.
- Days always count from the day USCIS received the case, on premium too, because a shared
  timeline gives no premium start date. The chart says so.
- The odds ("approved within 30 and 90 days") are the share of decided cases that took longer than
  this case has waited. Nobody still waiting is counted, so they lean high, and the card says that
  in those words. They stop where fewer than 15 decided cases remain.
- Shown with a plan; without one the page shows a locked card with the real count. A case USCIS has
  finished with has no plan to buy, so it shows them open.
- The same decided cases give the estimate in "When to expect a decision" (half and 9 in 10 approved
  by): of the cases that took longer than this one has waited, when they were approved. The card
  says it is made from decided cases only, so the real dates can be later.
- Too few of the exact kind (under 30 approved): the charts, odds and estimate fall back to the
  kinds USCIS itself handles on one clock with it (`kindGroup` in `src/lib/case-outlook.ts`): on
  regular processing the kinds USCIS posts a single processing time for (spouse, parent and child
  of a citizen on Form I-130), on premium processing every kind of the form with the same deadline
  (Form I-129, and Form I-140 by its 15- or 45-day deadline). The page names the group and says
  why. The recent-decisions list and the prediction never widen: they match the exact kind only.

## What is stored

Only the form, kind, received and decision dates, outcome, premium flag and office of each
timeline, plus for its post: Reddit's post id, the subreddit, the dates it was posted and edited,
and a fingerprint (hash) of its text. No username, title, text or receipt number is stored, logged
or sent to the browser. Posts are held in memory only while they are read. Every table is private:
only the server's secret key can read or write it.

| Table | Holds |
| --- | --- |
| `community_timelines` | One row per stated case. Identity: `(source, source_id, form_type, case_index)`. |
| `community_posts` | One row per post that stated, or may yet state, a timeline: what is needed to read it again. Posts that stated nothing are forgotten after two weeks. |
| `community_sync_state` | Each feed's checkpoint: the newest post time already saved. For a search of the backfill (`reddit:r/<subreddit>:search:<words>`), a row means the search was read to its end, and holds when. |
| `community_sync_runs` | One row per run, with its counts. The last successful run is the newest row with `status = 'ok'`. |

`status` on a timeline: `published` (shown), `review` (held for a person, reasons in
`review_reasons`), `rejected` (an admin read the post and it doesn't say this), `duplicate` (the same text posted again as a new post; `duplicate_of` points to
the first), `withdrawn` (the post no longer states it, or can't be found).

## Duplicates, crossposts and edits

- **Same post, many sightings.** Identity is Reddit's own post id, so a post found by four searches
  or on three days is one row. The table's unique key and a per-post lock in
  `community_apply_batch` hold that even for two workers at the same moment. A version of a post
  already stored (same text fingerprint) isn't read again at all.
- **Native crossposts** carry the post they point to and are read as that original, under its id.
- **Posts on a profile page.** A post written on someone's profile and crossposted into a subreddit
  has `u_` and the username where the subreddit's name would be. That is never stored: the post is
  kept under the subreddit it was listed in, and a profile post read on its own (the recheck by id)
  gets an empty subreddit (`normalize` in `reddit.ts`).
- **Several cases in one post** are kept apart: an I-130 and an I-485 are two rows, and two cases
  of one form (a refiling, two people) get `case_index` 0, 1, …
- **Edits.** The dates are not the identity, so an edited date updates the same row
  (`corrected`), and a sign-off from review is cleared.
- **Same form, dates and outcome in two different posts** may be one person posting twice or two
  people. Nothing is merged: the earliest post stays published and later ones go to `review` with
  `suspected_duplicate`. Authors are never looked at.
- **Deletions.** A post Reddit returns as removed or deleted loses its timelines. A failed request
  changes nothing. A post missing from a lookup that itself worked is counted, and only after three
  such lookups in a row are its timelines withdrawn.

## The reader

`parse.ts` (rules). A timeline is kept only when the post states the form, the received (or filed)
date, the decision date and the outcome. Nothing is guessed: the kind, premium and office stay
null unless stated, and the post date is never used as a date ("approved today" gives no timeline).
A timeline that is stated but doubtful is stored for review instead of being dropped:

| `review_reasons` | Meaning |
| --- | --- |
| `ambiguous_date` | 03/04/2026 could be March 4 or April 3, nothing in the post shows which, and both give a valid timeline. |
| `short_timeline` | Decided within 14 days without stated premium processing. Kept so a real fast decision survives. |
| `duration_mismatch` | The post says "approved in 8 months" and the dates give something else. |
| `multiple_cases` | Several cases of one form that can't be told apart cleanly. |
| `suspected_duplicate` | See above. |
| `readers_disagree` | Only with the AI reader on: the rules and the AI don't state the same timeline. |

### How good it is

Measured on 100 hand-labelled posts (multi-form posts, denials, RFEs, edited posts, ambiguous dates,
short timelines, and 36 posts that should give nothing). 60 were used to tune the rules; **40 were
never looked at while tuning**, and those are the honest numbers:

| On the 40 held-out posts (39 stated timelines) | Published | Correct | Wrong | Stated timelines missed |
| --- | --- | --- | --- | --- |
| First reader (live before this change) | 29 | 24 | 5 | 15 |
| Rules reader | 24 | 21 | 3 | 12 |
| AI reader alone, after its checks (`gemini-3.8-flash`, low effort) | 31 | 31 | 0 | 8 |
| Rules checked by the AI reader (`combine`) | 24 | 24 | 0 | 5 |
| Rules checked by a fast model (`gemini-3.5-flash-lite`) | 13 | 13 | 0 | 9 |

The sample over-represents hard posts on purpose, so these are not rates for all posts. Still:
roughly 1 published row in 8 from the rules reader alone is wrong (usually a filing date read
where a receipt date was also given, or a date about something else). Re-reading the 681 rows of
the first reader with these rules: 447 confirmed, 40 corrected, 37 held for review, 157 withdrawn.

The labels and the raw posts are kept outside the repo. To re-measure after changing the reader,
label a fresh set: the 60 tuning posts no longer tell you anything.

### The AI reader (off)

`ai.ts` asks a Google model for the same four facts with a quote from the post for each, and then
checks every case before it counts: each quote must be in the post word for word, the received
quote must hold the received date as written, the decision quote must hold the decision date and
say approved or denied, and the same limits as the rules apply. It can find a timeline the rules
miss; it cannot add a date the post doesn't state. `extract.ts` combines the two: both agree →
published; only the rules, or a disagreement → review; only the AI (and it passed the checks) →
added.

The held-out comparison passes the bar (more correct published rows, fewer wrong ones). It runs
only where both of these are true (in production it was on for the first daily run, on 2026-12-02,
which asked it about 54 of 308 posts):

1. The Google API key is on a paid tier whose terms cover sending Reddit content to it. On the
   free tier Google may use what is sent to improve its products, which our Reddit terms don't allow.
2. `GOOGLE_API_KEY` and `COMMUNITY_AI=on` are set in the deployed environment.

**How long it takes.** Measured on 2026-12-02 with made-up posts: one answer takes about 15
seconds when asked alone and about 7 when 16 are asked at once, and the slowest of 98 took 31. So
the sync asks 16 at a time (`CONCURRENCY` in `sync.ts`) across a whole feed, which read 64 posts in
56 seconds with none failed: about one post a second. An answer that has not come after 45 seconds
(`AI_TIMEOUT_MS` in `ai.ts`) counts as failed, like any failed request: the rules' own answer for
that post stands, and `ai_failed` in the run's log line counts it.

Before that the sync read 40 posts at a time and waited for each 40 to finish, so every 40 took as
long as its slowest answer. The first daily run spent its whole 240 seconds on 308 posts (54 of
them worth asking), left 13 of 14 feeds unfinished and never reached the recheck. At one post a
second the same 54 take about a minute. About one post in six of the daily feeds is worth asking.

The fast model does not qualify: with it, fewer correct rows are published than with the rules
alone.

## The daily sync

`vercel.json` calls `/api/community-timelines/sync` every day at 08:00 UTC (`sync.ts`):

1. Start a run; if one is still going, stop (one run at a time; a run with no sign of life for 30
   minutes is closed as failed by the next one).
2. For each subreddit: list `/new` back to its checkpoint minus a 6-hour overlap (3 days on a
   feed's first read), then read the feed's posts, oldest first, 16 at a time. They are saved 40
   at a time, each 40 with the checkpoint in one database transaction, so a run that fails
   continues from there.
3. Read up to 1,000 held posts again by id, least recently checked first, for edits and deletions.
4. Close the run with its counts: `new`, `unchanged`, `corrected`, `removed`, `duplicate`,
   `review`, `rejected` (posts with nothing to keep), `same_version` (not read again), `fetched`,
   `rechecked`, `missing`, `feeds`, `unfinished`.

**When time runs out.** The function may run 300 seconds. After 225 (`BUDGET_MS` in the route) no
new feed and no new post is started. Posts already with the AI reader are waited for, 45 seconds
at most, and everything read is saved: that is the oldest part of the feed, so its checkpoint moves
to the last post saved and the next run goes on from there. The feed counts as `unfinished`, and
so does every feed after it. The recheck is skipped in such a run.

The subreddits are `SUBREDDITS` in `reddit.ts`: USCIS, immigration, f1visa, h1b, greencard,
EB2_NIW and, added on 2026-12-02, DACA, Citizenship, eb_1a, tnvisa and O1VisasEB1Greencards. Each of
the five was checked through the API first: it is public, and a search of it returned timelines for
forms we hold few of (see the backfill below). USCitizenship, k1visa and GreenCardProcess were on the
list until 2026-12-03 and brought nothing: on 2026-12-02 the API showed USCitizenship with 15 members
and no post in three years, k1visa restricted with 16 members, and no subreddit called
GreenCardProcess. Their requests succeeded with no posts, so each run logged "0 posts listed" for
them and still finished "ok". A subreddit that reads nothing for days is worth checking the same way.

It reads Reddit's rate-limit headers on every answer, waits when 10 or fewer requests are left, and
retries a failed request with a growing pause. The page reads the tables on every load and caches
nothing, so a corrected or withdrawn timeline is gone on the next load.

Deployed environment variables: `REDDIT_CLIENT_ID`, `REDDIT_CLIENT_SECRET` (Reddit commercial API,
app-only), `CRON_SECRET`, `SUPABASE_SECRET_KEY`, and optionally `GOOGLE_API_KEY` with
`COMMUNITY_AI=on`. Until the two Reddit variables are set the route answers 503 and nothing runs.

Checking on it:

```sql
select id, started_at, finished_at, status, counts, error from public.community_sync_runs order by id desc limit 7;
select status, count(*) from public.community_timelines group by 1;
```

## The search backfill

The daily job only sees what is posted from now on. For kinds of case we hold few timelines of,
`backfill.ts` also searches the subreddits for the words people use when they share one, and puts
what it finds through the same reader, review and duplicate rules as the daily job
(`readUnlessStored` and `community_apply_batch`; nothing about storage is different).

It is never run by the cron. Someone starts it by hand, one pass at a time:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" "https://<the site>/api/community-timelines/sync?backfill=1"
```

The answer is `{ ok, run, remaining, counts }`. Call it again until `remaining` is 0; after that a
call makes no request to Reddit at all. Not at 08:00 UTC: one run at a time, so a pass that is
still going makes the daily job skip that day (it catches up the next day). With the secret key on
the machine, `scripts/community-timelines.ts backfill` does the same pass from the command line,
and `backfill --plan` lists the searches without contacting anything.

**How a pass works.** The searches are `BACKFILL` in `backfill.ts`: 70 of them, each one
subreddit and one set of words. Each is read newest first, 100 posts a page, back to 12 months ago
(Reddit's own `t=year`, and no further because the charts and the odds only look 12 months back).
Reddit ends a search at about 250 posts, so a search is at most 3 requests.

**The cursor.** When a search has been read to its end, a row for it is written to
`community_sync_state` in the same transaction as its last posts. A search with a row is finished
and is skipped without a request; a pass starts at the first search without one. A search that
fails, or is cut off by the clock, gets no row and is done again by the next pass.

**No post is read twice.** A post found by several searches, or already held from the daily feed,
is recognised by its id and the fingerprint of its text and not read again (`same_version` in the
counts). That covers a search that was cut off halfway too: it is listed again, which costs up to
3 requests, and only the posts not yet saved go to the reader.

**Limits of one pass.** It stops starting searches, and posts, after 250 requests or 225 seconds,
whichever comes first (the function's own limit is 300 seconds; see "When time runs out" above). Reddit's limit is 1,000 requests in a
ten-minute window (its headers showed 1,000 on 2026-12-02), so passes run back to back stay inside
it, and the client still waits when Reddit says few requests are left. In the dry run a search
request took about 1.5 seconds, so the clock, not the request count, is what ends a pass.

**To run it again from the start** (after the reader changes, say), delete the cursors:

```sql
delete from public.community_sync_state where feed like 'reddit:r/%:search:%';
```

Posts whose text has not changed are still not read again; add `?force=1` to the daily route for that.

### What the searches are

| Form | Subreddits | Words (each is one search in each subreddit it is listed for in `BACKFILL`) |
| --- | --- | --- |
| N-400 | USCIS, Citizenship, greencard | N400 timeline, "N-400" timeline, "N-400" approved, naturalization timeline, citizenship timeline, timeline, approved |
| I-131 | USCIS, greencard, immigration, DACA | "I-131" approved, I131 approved, "I-131" timeline, reentry permit, "re-entry permit", travel document approved, advance parole approved |
| I-129 | h1b, USCIS, immigration, f1visa, tnvisa, O1VisasEB1Greencards | H1B approved regular processing, H1B extension approved, H1B transfer approved, H1B amendment approved, H1B change of status approved, "I-129" approved, H1B timeline, USCIS approved, O1 approved |
| I-140 | USCIS, h1b, EB2_NIW, eb_1a | "I-140" approved, I140 approved, "I-140" timeline, I140 regular processing, NIW approved regular processing, EB1A approved, EB2 approved |
| I-821D | DACA, USCIS, immigration | DACA renewal approved, "I-821D" approved, renewal approved timeline |
| I-485 (refugee, asylee) | USCIS | asylee green card approved, asylee "I-485" timeline, refugee "I-485" |
| I-539 | USCIS, h1b | "I-539" approved, H4 extension approved, H4 approved |

A form number is written in quotes or without its hyphen. Reddit's search splits a bare `I-131`
into loose words: 9 of the first 94 results for `I-131 approved` named the form, against 92 of 92
for `"I-131" approved`.

### What a first backfill is expected to read

Measured on 2026-12-02 by running the searches against the API with the rules reader, in memory,
keeping only counts. First 212 candidate searches across 12 subreddits (404 requests, 11,156
different posts); a search was kept when its results held a timeline of a thin kind that no search
before it had already found. Then the 70 that were kept, on their own:

| | |
| --- | --- |
| Requests | 172 |
| Posts listed, with repeats | 12,544 |
| Different posts | 8,007 |
| Posts that state a timeline | 756 (962 timelines: 869 to publish, 93 held for review) |
| Posts that give a received date but no decision yet (kept to be read again) | 1,051 |
| Passes | 2 or 3 with the rules reader. With the AI reader on, about 10 to 17: it reads about one post a second, and how many of the 8,007 are worth asking was not measured (a quarter would make 10 passes, half 17). `remaining` in each answer says how many searches are left |

Approved in the last 12 months, for the thin kinds (some of these are posts we already hold; the
overlap was not measured):

| Kind | Found by the dry run | Held on 2026-12-01 |
| --- | --- | --- |
| I-131 advance parole | 22 | 6 |
| I-131 re-entry permit | 3 | 0 |
| I-821D renewal | 12, and 2 for review; 13 more don't say renewal or first time | 2 |
| I-129 H-1B change of status, regular | 8, and 1 for review | 5 |
| I-129, regular, other kinds | 3, and 7 with no kind stated | 2, and 3 with no kind stated |
| I-129, processing not stated (set aside by the match rule) | 22, and 7 for review | 16 |
| I-140, regular | 0 to publish, 1 for review | 0 |
| I-140, processing not stated (set aside) | 26, and 7 for review | 12 |
| I-539 H-4 | 9, and 1 for review | 8 |
| I-539 H-4 change of status, visitor extension, visitor change of status | 7 | 5 |
| N-400 | 10, and 3 for review, **none with its kind stated** | 2 |
| I-485 refugee or asylee | 0 | 0 |

So the backfill roughly triples advance parole and DACA renewals and gives re-entry permits their
first three, which is enough for "Our prediction" and the recent-decisions list, and none of these
kinds reaches the 30 approved cases a chart needs. Three limits are in the reader and the match
rule, not in how many posts are read:

- **N-400**: people almost never write which rule they applied under (3 or 5 years), and a
  timeline with no kind matches no case. More N-400 posts will not show up on a case page until
  that changes.
- **I-140 and I-129 on regular processing**: most posts don't say regular or premium, and a
  timeline that doesn't say is set aside, never read as regular.
- **Refugee and asylee green cards**: the searches bring posts, and the rules reader finds no
  complete timeline in them.

The same searches also bring kinds that already have charts (in the dry run: 110 I-485
employment, 99 I-485 family, 59 I-130 spouse of a citizen, 52 I-765 c9).

## Review

Admins review from **/admin/timelines** (Admin → Timelines):

- **How it's running**: the daily run's health and next time, what each step does, totals by
  status, the last 14 runs with every counter explained, each community's newest saved post (a
  community quiet for 7 days is flagged), and timelines by form.
- **Review queue**: every row with `status = 'review'`, newest decision first, filterable by
  reason. Each shows the form, kind, both dates, outcome, premium and office, why it was held in
  plain words, and a link to the post. **Publish** sets `status = 'published'`, `cleared = true`;
  **Reject** sets `status = 'rejected'` with an optional private reason; **Move back to waiting**
  undoes either. `reviewed_by`, `reviewed_at` and `review_note` record who decided, and each
  decision goes in `admin_audit` (`target_type = 'timeline'`, the id in `details.timeline_id`).

A published row stays published on later runs. A rejected row stays rejected: the trigger
`community_timelines_keep_decision` stops the sync from queueing or showing it again while its
facts are the same. If the post is edited and the facts change, the decision no longer applies:
the sync sets the new status and the reviewer fields are cleared. Nobody is emailed when rows wait;
the count is on the admin Overview's to-do list.

The same by SQL, if ever needed:

```sql
select id, form_type, filing_category, received_on, decided_on, outcome, premium, review_reasons, source_id
from public.community_timelines where status = 'review' order by decided_on desc;
```

## One-time loads

After the reader changes, or to add history for a new subreddit:

```bash
# A wide read into a file OUTSIDE the repo (rarely needed; the daily job keeps things current).
node --env-file=.env.local scripts/reddit-collect.mjs ~/reddit/posts.json

# What the reader finds, and how stored rows compare.
node --experimental-strip-types scripts/community-timelines.ts read ~/reddit/posts.json
node --experimental-strip-types scripts/community-timelines.ts audit ~/reddit/posts.json stored.json

# Store it (needs SUPABASE_SECRET_KEY in .env.local). Running it twice changes nothing.
node --env-file=.env.local --experimental-strip-types scripts/community-timelines.ts apply ~/reddit/posts.json
```

Without the secret key on the machine, `sql` writes the same batches as SQL files for the Supabase
SQL editor. To make the deployed job read every held post again with a new reader, call the route
with `?force=1`.

## Tests

`npm test` (see `tests/community/README.md`). The sync and backfill tests run against a real
Postgres with these migrations applied. `pace.test.ts` (reading a feed side by side, running out of
time, an AI answer that never comes) and `reddit.test.ts` (no username as a subreddit) need no
database.
