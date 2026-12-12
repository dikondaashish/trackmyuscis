-- "Refresh" on the case page (paid plans): when the person last asked for a fresh USCIS lookup.
-- Set only by the server (src/app/api/cases/[id]/refresh), which allows one refresh per case per
-- minute. People may update only label and field_office on their cases, so the limit can't be
-- reset from the browser.
alter table public.cases add column refreshed_at timestamptz;
