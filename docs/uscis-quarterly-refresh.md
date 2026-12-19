# Refreshing USCIS's quarterly numbers

The "Across the U.S." section of a case page reads `src/lib/uscis-quarterly-data.json`. It holds USCIS's own counts for the last six quarters: filed, approved, denied and waiting, for every form, plus each I-765 eligibility category.

USCIS posts new files about three to four months after each quarter ends.

1. Open https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data and find the newest quarter of these two files:
   - "Number of Service-wide Forms by Quarter, Form Status, and Processing Time" (`quarterly_all_forms_fy<YYYY>_q<N>…xlsx`)
   - "Form I-765, Application for Employment Authorization … by Eligibility Category and Filing Type" (`i765_application_for_employment_fy<YYYY>_q<N>…xlsx`)
2. Put both files in a folder that already holds the files for the previous quarters. The script keeps the newest six quarters that have both files.
3. Run `python3 -I scripts/uscis-quarterly-to-json.py <folder>`.
4. Check the line it prints: six quarters, about 60 form rows and about 60 I-765 categories. If USCIS renamed a row, its history splits into two keys. Join them in `form_rows` the way the I-131 advance parole row is joined. From FY2026 Q4 USCIS dropped the footnote digit from some I-765 codes (A185 became A18, C086 became C08); the script joins those automatically, keyed by the new code, and `I765_CODES` in `src/lib/uscis-quarterly.ts` uses the new codes.

Older files can sit under `/sites/default/files/document/reports/` instead of `/document/data/` (FY2026 Q1 did), and some have no `_v1` suffix. The data page lists them across `?page=1…12`.
5. Open a case page for an OPT work permit, an I-485 and an I-129 and check the numbers against the files.

Only counts are stored. Our categories map to USCIS's rows in `src/lib/uscis-quarterly.ts`.

## The newest month

Between quarterly files, the "Newest month" panel in the same section reads `src/lib/uscis-monthly-data.json`. It comes from the report USCIS posts every month, a few weeks after the month ends: "FY22 Appropriations Reporting Requirement - Application Processing Data for <Month>, <Year>" (`appropriation_requirement_<month>_<year>….csv`) on the same data page.

1. Download the newest month's CSV.
2. Run `python3 -I scripts/uscis-monthly-to-json.py <file.csv>`. It replaces the previous month.
3. Check the line it prints: the month and about 11 rows (I-130, I-360, I-485 by type, I-751, I-765, N-400).

The monthly report doesn't split I-765 or I-130 by category, so for those the panel says it covers all of them. It is kept apart from the quarterly charts because a month is about a third of a quarter. The mapping is in `src/lib/uscis-monthly.ts`.

## Numbers for one kind of petition

Some forms have their own quarterly file that splits them further than the all-forms file. The case page uses these first, from `src/lib/uscis-detail-data.json`:

- Form I-129 by classification (H-1B, L-1, O, P, R-1, TN, H-2A, H-2B), with how many decisions had a request for evidence (RFE): "Nonimmigrant Worker Petitions by Case Status and Request for Evidence (RFE)" (`i129_quarterly_request_for_evidence_fy<YYYY>_q<N>…xlsx`). It is monthly; the script adds the months up into quarters.
- Form I-140 by preference (EB-1A to EB-3 other workers): "Form I-140 by Fiscal Year, Quarter and Case Status" (`i140_fy<YYYY>_q<N>…xlsx`).
- Form I-821D, initial and renewal: "Deferred Action for Childhood Arrivals (DACA) Quarterly Report" (`daca_performance_data_fy<YYYY>_q<N>…xlsx`).

Each file covers one fiscal year, so to fill six quarters keep the newest file and the previous year's fourth-quarter file of each.

1. Put the six files in one folder.
2. Run `python3 -I scripts/uscis-detail-to-json.py <folder>`.
3. Check the lines it prints: 10 I-129 classifications, 8 I-140 preferences and DACA initial and renewal, each ending with the same quarter as the all-forms file.

The mapping from our categories is in `detailNumbers` in `src/lib/uscis-quarterly.ts`. Re-entry permits and refugee travel documents use the all-forms I-131 travel document row, which USCIS renamed in FY2026; both names are joined there.

## Field office numbers

When someone picks their field office on an N-400, I-485 or I-130 case, the page shows USCIS's newest quarter for that office from `src/lib/uscis-office-data.json`. The same choice also picks that office's posted processing time.

1. Download the newest quarter of these three files from the same data page:
   - "Form N-400, Application for Naturalization, by Category of Naturalization, Case Status, and USCIS Field Office Location" (`n400_performance_data_fy<YYYY>_q<N>…xlsx`)
   - "I-130, Petition for Alien Relative, by Category, Case Status, and USCIS Field Office or Service Center Location" (`i130_performance_data_fy<YYYY>_q<N>…xlsx`)
   - "Application for Adjustment of Status (Form I-485) Quarterly Report" (`i485_performance_data_fy<YYYY>_q<N>…xlsx`)
2. Put them in one folder and run `python3 -I scripts/uscis-offices-to-json.py <folder>`. It stops if the three files are for different quarters.
3. Check the lines it prints: about 90 offices for N-400 and about 96 for I-130 and I-485 (those also list service centers).

USCIS hides very small counts with "D"; they are stored as null and show as a dash. The office list people choose from comes from the processing times snapshot, and the mapping from our categories is in `src/lib/field-office.ts`.

## The green card line (employment-based I-485)

When someone gives the category, country of chargeability and priority date on an employment-based I-485 case, the page shows how many pending applications in that line have an earlier priority date. It reads `src/lib/uscis-eb-inventory-data.json`, from "Pending Applications for Employment-Based Preference Categories as of <date>" (`eb_inventory_<month>_<year>…xlsx`) on the same data page. USCIS posts it about once a month.

1. Download the newest file.
2. Run `python3 -I scripts/uscis-eb-inventory-to-json.py <file.xlsx>`. It replaces the previous one.
3. Check the lines it prints: the "as of" date and about 35 lines (5 countries by EB-1, EB-2, EB-3, EB-3 other workers, EB-4, EB-4 religious workers and EB-5).

India's EB-2 and EB-3 are on their own sheet with older years; the script joins them. Every EB-5 set-aside is added into one EB-5 line. The mapping and the "ahead of you" sums are in `src/lib/eb-inventory.ts`.

## Family preference relatives waiting for a visa

When someone gives their relative's country of birth on a family preference I-130 (F1, F2A, F2B, F3 or F4), the page shows how many approved petitions in that category and country are waiting for a visa number. It reads `src/lib/uscis-i130-awaiting-data.json`, from "Form I-130, (Awaiting Visa Availability)" (`i130_awaiting_a_visa_availability_fy<YYYY>_q<N>…xlsx`) on the same data page, posted each quarter.

1. Download the newest file.
2. Run `python3 -I scripts/uscis-i130-awaiting-to-json.py <file.xlsx>`.
3. Check the line it prints: the "as of" date, the visa bulletin month, six rows (China, India, Mexico, Philippines, all others and the total) and five categories.

The country is saved in `cases.chargeability`, the same column the employment green card line uses. Our categories map to F1–F4 in `src/lib/family-preference.ts`.

## Premium processing

I-129, I-140, student I-765 and F, M or J change-of-status I-539 case pages show how much premium processing is used for the form across the U.S. (I-539 shows counts only, since premium is offered for just that one kind of I-539) from `src/lib/uscis-premium-data.json`. It comes from "Form I-907, Request for Premium Processing Service By Underlying Form Number and Request Type" (`i907_premium_processing_fy<YYYY>_q<N>…xlsx`), one file per quarter. Older files can sit under `/document/reports/` instead of `/document/data/`; search the data page for "I-907" to find them.

1. Put the files for the same six quarters as the all-forms file in one folder.
2. Run `python3 -I scripts/uscis-premium-to-json.py <folder>`.
3. Check the lines it prints: one per quarter, with I-129, I-140, I-539 and I-765.

"About N in 100" divides requests filed with a new petition by the form's new filings that quarter in the all-forms file. USCIS's report doesn't split a form by type. The card shows on I-129 and I-140 cases, and on student I-765 cases (pre-completion OPT, OPT and STEM OPT), where the share is out of those three categories in the I-765 file. The data also covers I-539, which has no card yet.
