# Refreshing USCIS's quarterly numbers

The "Across the U.S." section of a case page reads `src/lib/uscis-quarterly-data.json`. It holds USCIS's own counts for the last six quarters: filed, approved, denied and waiting, for every form, plus each I-765 eligibility category.

USCIS posts new files about three to four months after each quarter ends.

1. Open https://www.uscis.gov/tools/reports-and-studies/immigration-and-citizenship-data and find the newest quarter of these two files:
   - "Number of Service-wide Forms by Quarter, Form Status, and Processing Time" (`quarterly_all_forms_fy<YYYY>_q<N>…xlsx`)
   - "Form I-765, Application for Employment Authorization … by Eligibility Category and Filing Type" (`i765_application_for_employment_fy<YYYY>_q<N>…xlsx`)
2. Put both files in a folder that already holds the files for the previous quarters. The script keeps the newest six quarters that have both files.
3. Run `python3 -I scripts/uscis-quarterly-to-json.py <folder>`.
4. Check the line it prints: six quarters, about 60 form rows and about 60 I-765 categories. If USCIS renamed a row, its history splits into two keys. Join them in `form_rows` the way the I-131 advance parole row is joined.
5. Open a case page for an OPT work permit, an I-485 and an I-129 and check the numbers against the files.

Only counts are stored. Our categories map to USCIS's rows in `src/lib/uscis-quarterly.ts`.
