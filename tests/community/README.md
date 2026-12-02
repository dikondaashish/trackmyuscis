# Tests for shared case timelines

Run everything with `npm test` (Node 22.6 or newer; no extra packages).

- `parse.test.ts`: the rules reader, on made-up posts.
- `recent.test.ts`: which decisions the case page lists, their order, median and empty and error states.
- `sync.test.ts`: the daily sync against a real Postgres: the same post twice, a crosspost, two
  cases with the same dates, an edit, a deletion, an interrupted run, two workers at once.
- `backfill.test.ts`: the search backfill against the same Postgres: each search's cursor, a run
  that runs out of requests or of time, a search that fails, and a post found by several searches
  and by the daily feed.
- `pace.test.ts`: how fast a run reads and how it ends, with a store in memory: a feed's slow
  posts are waited for side by side, a feed or search cut off by the clock saves what it read, and
  an AI answer that never comes is given up on.
- `reddit.test.ts`: a crosspost is read as its original, and a profile's name is never kept as the
  subreddit.

`sync.test.ts` and `backfill.test.ts` need a throwaway Postgres with this repo's two community
migrations. They are skipped (not failed) when that database isn't running. Both empty the same
tables, so `npm test` runs the test files one at a time (`--test-concurrency=1`); keep that flag
when running them by hand. To start the database with Docker:

```bash
docker run -d --name tmu-test-pg -e POSTGRES_PASSWORD=test -e POSTGRES_DB=test postgres:17
docker exec -i tmu-test-pg psql -U postgres -d test -c "create role anon; create role authenticated; create role service_role;"
cat supabase/migrations/20261201120000_community_timelines.sql supabase/migrations/20261202120000_community_timelines_sync.sql | docker exec -i tmu-test-pg psql -U postgres -d test -v ON_ERROR_STOP=1 -q
```

The tests empty the community tables of that database before each test. Never point
`TEST_PG_CONTAINER` at a container that holds real data.
