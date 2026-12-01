# Tests for shared case timelines

Run everything with `npm test` (Node 22.6 or newer; no extra packages).

- `parse.test.ts`: the rules reader, on made-up posts.
- `recent.test.ts`: which decisions the case page lists, their order, median and empty and error states.
- `sync.test.ts`: the daily sync against a real Postgres: the same post twice, a crosspost, two
  cases with the same dates, an edit, a deletion, an interrupted run, two workers at once.

`sync.test.ts` needs a throwaway Postgres with this repo's two community migrations. It is skipped
(not failed) when that database isn't running. To start one with Docker:

```bash
docker run -d --name tmu-test-pg -e POSTGRES_PASSWORD=test -e POSTGRES_DB=test postgres:17
docker exec -i tmu-test-pg psql -U postgres -d test -c "create role anon; create role authenticated; create role service_role;"
cat supabase/migrations/20261201120000_community_timelines.sql supabase/migrations/20261202120000_community_timelines_sync.sql | docker exec -i tmu-test-pg psql -U postgres -d test -v ON_ERROR_STOP=1 -q
```

The tests empty the community tables of that database before each test. Never point
`TEST_PG_CONTAINER` at a container that holds real data.
