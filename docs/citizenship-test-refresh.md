# Citizenship test practice: keeping it current

`/citizenship-test` reads every question, answer and word from `src/lib/civics-data.json`, built from
USCIS's own lists by `scripts/civics-questions.py`.

## When to check

- **After any election or appointment** that changes the President, Vice President, Speaker of the
  House or Chief Justice, and at least once a month: open
  [Check for test updates](https://www.uscis.gov/citizenship/find-study-materials-and-resources/check-for-test-updates).
  If an answer changed, edit `CURRENT` in the script and rebuild (step 3 below).
- **When USCIS posts a new question list** (a new form number or revision date on the
  [Study for the test](https://www.uscis.gov/citizenship/find-study-materials-and-resources/study-for-the-test)
  page), or changes which test applies to which filing date.

## Rebuilding

1. Download into an empty folder:
   - `2025-Civics-Test-128-Questions-and-Answers.pdf` and `OoC_100_Questions_2008_Civics_Test_V1.pdf`
     (Study for the test page)
   - `reading_vocab.txt` and `writing_vocab.txt` (the text-only resources page)
2. Turn the PDFs into text: `pdftotext -layout <file>.pdf <file>.txt`.
3. From the project folder run:

   ```bash
   python3 -I scripts/civics-questions.py <folder>/q2025.txt <folder>/q2008.txt <folder>/reading_vocab.txt <folder>/writing_vocab.txt <YYYY-MM-DD you read them>
   ```

   It refuses a list that isn't exactly 128 or 100 questions, a 65/20 count other than 20, a
   question with no answer, or a `CURRENT` entry that no longer matches its question.
4. Run `npm test`. `tests/civics/civics.test.ts` checks the counts, a few questions word for word
   and the pass rules.

The pass rules (questions asked, right answers needed, the 65/20 numbers) live in `rulesFor` in
`src/lib/civics.ts`. The page and the practice tool read them from there.
