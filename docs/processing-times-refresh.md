# Refreshing the processing-time pages (monthly)

The pages under `/processing-times/<form>` read `src/lib/processing-times-data/<date>.json`, a snapshot of the official USCIS tool (https://egov.uscis.gov/processing-times/). The tool is behind a bot check, so read it in a normal Chrome window.

1. Open the tool in Chrome (Claude in Chrome) and wait for the form list to load. The built-in browser gets a bot check; don't try to get past it.
2. In the page, wrap `window.fetch` to keep each response to `POST /processing-times` that contains `{"data":{"data":{"processingTime"`. It holds `officeCode`, `formName`, `completionMonth` and `subtypes[]` with `formType`, `range`, `serviceRequestDate` (the case inquiry date), `subtypeNoteEn`/`formNoteEn` (USCIS's notes) and `publicationDate`. **The number the page shows as "80% of cases are completed within" is `range[1]`.** Ignore `range[0]`. **Take the unit from `range[1].unitEn`, not `unit`:** they can differ (on 2026-12-19 H-2A unnamed had `unit: "Weeks"` but the page showed "15 Days"), and `unitEn` can be singular ("Week", "Month"). The response is React Server Components text: long notes come as separate `<id>:T<hex byte length>,<text>` rows and the JSON points at them as `"$<id>"`, so parse those rows and swap the references back in (older reads dropped such notes as `$2`). Check each value against the page text "80% of cases are completed within <value> <unitEn>" before saving it.
3. For every form, category and office: set the three selects (native value setter plus a `change` event), submit with the "Get processing time" button, wait for a response whose `officeCode` matches, and check `range[1]` against the page text. Use a MessageChannel-based sleep and keep the tab in front: Chrome throttles timers in background tabs. Call `performance.setResourceTimingBufferSize(100000)`, because the default buffer fills after 250 requests.
4. Export the entries (the tool output is cut at about 1,000 characters). Quickest: put the whole export in a `<pre>` as the only thing on the page, compute its SHA-256 in the page, press cmd+A and cmd+C in the tab, then `pbpaste > all.raw` and compare `shasum -a 256`. Otherwise read it in slices, entries separated by ` ¶ `:
   `#META <checked>^<USCIS last updated>^<period>`, `#NOTE <n>~<text>`, `#OFF <code>~<name>`, and
   `@<FORM>^<category code>^<category name>|<office>:<value>[W|D|Y]:<inquiry YYYY-MM-DD or ->:<note n or ->` (no unit letter means months).
5. Run `python3 scripts/processing-times-to-json.py src/lib/processing-times-data/<YYYY-MM-DD>.json part1.raw part2.raw …`. Notes are de-duplicated across files, and placeholder notes such as `$2` are dropped.
6. Add the new file at the top of `SNAPSHOTS` in `src/lib/processing-times.ts` (newest first) and keep the older ones. If a new USCIS note says a time covers only part of a category, add it to `PARTIAL` there.
7. Run `npx next build`, open two or three pages, then commit.

Rules: only numbers read from the tool on the day; no estimates or predictions.

## What updates by itself, and what doesn't

- **Reading again before USCIS updates.** USCIS changes its times about once a month ("Last Updated" in each response, `published` in the snapshot). A read between two updates finds the same times; only the case inquiry dates differ, because USCIS moves each one forward a day every day (on 2026-12-08 all 242 were exactly 14 days later than on 2026-11-24). Such a read is still worth saving: it refreshes the inquiry dates the "Check your case" tool uses and the month in the page titles. `officeHistory` counts one point per USCIS update, so a repeat read never shows as "No change" in the trend.
- **Trends appear from the second USCIS update.** Once `SNAPSHOTS` holds reads of two or more USCIS updates, every field office page shows "Up/Down/No change since <date>" in its top card, a "How the time has moved" section with one line per snapshot, and a matching question in the FAQ. With one snapshot none of that is shown. Never delete an older snapshot, and never add one that was not read from the tool on its date.
- The field office pages (`/processing-times/<form>/<office>`), the sitemap, llms.txt, site search and the "How long it takes" block on each form page all read the newest snapshot, so step 6 updates them too. An office that USCIS drops from the tool loses its page (a real 404); add a redirect if that page had traffic.
- The lead categories used in search descriptions and short answers are in `HEADLINE` in `src/lib/processing-times.ts`. If USCIS renames a category code, update it there.
- **Fees, documents and form editions do not come from this tool.** They live in `src/lib/form-facts.ts`. Each month, open the USCIS Fee Schedule (https://www.uscis.gov/g-1055, the PDF's footer shows its edition date) and each form's uscis.gov page ("Edition Date"), and update the rows, `FEE_SCHEDULE_EDITION` and `FORM_FACTS_CHECKED` together. Never estimate a fee.
- Case status pages are in `src/lib/statuses.ts` (`STATUSES_UPDATED`). Recheck them when USCIS changes its mail, biometrics, RFE or appeals guidance.


## Field office facts (address and area served)

Each field office page has an "About the … field office" section: the address, the counties and places the office serves, its district and the number of ZIP codes assigned to it. These come from the CSV that USCIS's own field office locator loads, not from the processing-times tool.

1. Open https://www.uscis.gov/about-us/find-a-uscis-office/field-offices and look at the network requests: the page loads `/sites/default/files/document/data/field_office_by_zip-<MM-DD-YYYY>.csv` (about 6 MB, one row per ZIP code). Download that file. Keep it out of the repo.
2. Run `node scripts/office-facts.mjs <path to the csv> <YYYY-MM-DD from the file name>`. It rewrites `src/lib/office-facts-data.json` for every office that has a page in the newest snapshot.
3. If the script stops with "No locator office for: …", the two USCIS sources name that office differently. Add the pair to `CODE_FOR` in the script and run it again.
4. Run `npx next build` and open two or three office pages.

Recheck when USCIS publishes a newer file (the date in the file name changes) or adds an office to the processing-times tool. County names are shown as USCIS spells them, apart from the few fixes in `FIX` in the script. A county split between two offices is listed under both, which is why the page says "all or part of".

## National medians by fiscal year (form pages)

Each form page has a "Form … by year, nationwide" section. The numbers are in `src/lib/processing-times-history.ts`, copied from USCIS's "Historical National Median Processing Time" page (https://egov.uscis.gov/processing-times/historic-pt, first table). Open it in Chrome like the tool. Recheck after each fiscal year ends on September 30, and when USCIS changes the newest column's footnote: update the rows, `PT_HISTORY_YEARS`, `PT_HISTORY_LATEST_NOTE` and `PT_HISTORY_CHECKED` together. Keep USCIS's own labels. These are medians, not the 80% figure, and the page says so; never mix the two in one table.
