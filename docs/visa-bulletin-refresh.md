# Visa Bulletin checker: monthly refresh

`/visa-bulletin` and its line pages (`/visa-bulletin/eb2-india` and so on) read every cut-off since
January 2023 from `src/lib/visa-bulletin-data.json`. Add each new bulletin the day it is out, together
with that month's blog post.

1. Open the new bulletin on travel.state.gov in Chrome. Automated reads are blocked, and the in-app
   browser stops at the security check. Save it with Save Page As… > Webpage, HTML Only.
2. Run:

   ```bash
   python3 scripts/visa-bulletin-history.py add ~/Downloads/<saved page>.html <YYYY-MM> <YYYY-MM-DD you read it>
   ```

   It refuses a month that isn't the next one, and any chart, row or cell it can't read.
3. Once USCIS posts which chart it accepts for Form I-485 that month, on its
   [filing-charts page](https://www.uscis.gov/green-card/green-card-processes-and-procedures/visa-availability-priority-dates/adjustment-of-status-filing-charts-from-the-visa-bulletin),
   update `USCIS_CHART` in `src/lib/visa-bulletin.ts` (month, family, employment and the date the
   page was updated).
4. Run `npm test`. `tests/visa-bulletin/checker.test.ts` checks that the months have no gaps and that
   December 2026 still matches the hand-checked blog post.
5. Line pages come from the data: a country gets its own page once its dates differ from the rest
   of the world's in any bulletin. Nothing else needs editing.

The page shows official dates only and never says where a date will move next.
